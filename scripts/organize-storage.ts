
import { createSupabaseAdminClient } from '@/lib/supabase';
import { extractStoragePath } from '@/app/admin/utils';

// Helper to update progress in console
function log(msg: string) {
    console.log(`[STORAGE-MIGRATE] ${msg}`);
}

async function migrate() {
    log('Starting migration...');
    const supabase = createSupabaseAdminClient();
    const STORAGE_BUCKET = 'uploads';

    // 1. Migrate Projects
    // Path: projects/<slug>/thumbnails OR icons OR screenshots
    log('Migrating Projects...');
    const { data: projects, error: pError } = await supabase.from('projects').select('*');
    if (pError) throw pError;

    for (const p of projects) {
        if (!p.slug) continue;
        const slug = p.slug;

        // Helper to move file if needed
        const moveFile = async (url: string | null, type: 'thumbnails' | 'icons' | 'screenshots') => {
            if (!url) return null;
            const oldPath = extractStoragePath(url);
            if (!oldPath) return url;

            // Check if already in correct place
            const targetFolder = `projects/${slug}/${type}`;
            if (oldPath.startsWith(targetFolder)) return url; // Already migrated

            const filename = oldPath.split('/').pop();
            const newPath = `${targetFolder}/${filename}`;

            try {
                // Move file
                const { error: moveError } = await supabase.storage
                    .from(STORAGE_BUCKET)
                    .move(oldPath, newPath);

                if (moveError) {
                    // Ignore if file doesn't exist (maybe ghost link)
                    if (moveError.message.includes('Object not found')) return url;
                    console.error(`Failed to move ${oldPath}:`, moveError);
                    return url;
                }

                // Get New URL
                const { data: { publicUrl } } = supabase.storage
                    .from(STORAGE_BUCKET)
                    .getPublicUrl(newPath);

                log(`Moved project file to ${newPath}`);
                return publicUrl;
            } catch (e) {
                console.error(`Error migrating ${oldPath}`, e);
                return url;
            }
        };

        // Migrate Fields
        const newThumbnail = await moveFile(p.thumbnail, 'thumbnails');
        const newIcon = await moveFile(p.app_icon, 'icons');

        const newScreenshots: string[] = [];
        if (p.screenshots && Array.isArray(p.screenshots)) {
            for (const s of p.screenshots) {
                const newUrl = await moveFile(s, 'screenshots');
                if (newUrl) newScreenshots.push(newUrl);
            }
        }

        // Update DB Record
        if (newThumbnail !== p.thumbnail || newIcon !== p.app_icon || JSON.stringify(newScreenshots) !== JSON.stringify(p.screenshots)) {
            await supabase.from('projects').update({
                thumbnail: newThumbnail,
                app_icon: newIcon,
                screenshots: newScreenshots
            }).eq('id', p.id);
            log(`Updated project DB: ${p.title}`);
        }
    }


    // 2. Migrate Skills
    // Path: skills/<category>/<filename>
    log('Migrating Skills...');
    const { data: categories } = await supabase.from('skill_categories').select('*');
    const { data: skills } = await supabase.from('skills').select('*');

    if (categories && skills) {
        for (const s of skills) {
            if (!s.custom_icon) continue;

            const cat = categories.find(c => c.id === s.category_id);
            const catName = cat ? cat.name.toLowerCase().replace(/[^a-z0-9]/g, '-') : 'misc';

            const oldPath = extractStoragePath(s.custom_icon);
            if (!oldPath) continue;

            const targetFolder = `skills/${catName}`;
            if (oldPath.startsWith(targetFolder)) continue;

            const filename = oldPath.split('/').pop();
            const newPath = `${targetFolder}/${filename}`;

            try {
                const { error: moveError } = await supabase.storage
                    .from(STORAGE_BUCKET)
                    .move(oldPath, newPath);

                if (moveError && !moveError.message.includes('Object not found')) {
                    console.error(`Failed to move skill icon ${oldPath}`, moveError);
                    continue;
                }

                const { data: { publicUrl } } = supabase.storage
                    .from(STORAGE_BUCKET)
                    .getPublicUrl(newPath);

                await supabase.from('skills').update({ custom_icon: publicUrl }).eq('id', s.id);
                log(`Moved skill icon: ${s.name}`);

            } catch (e) { console.error(e); }
        }
    }

    // 3. Migrate Case Studies
    // Path: designs/<id>/thumbnail.webp
    log('Migrating Designs...');
    const { data: designs } = await supabase.from('case_studies').select('*');

    if (designs) {
        for (const d of designs) {
            if (!d.thumbnail) continue;

            const oldPath = extractStoragePath(d.thumbnail);
            if (!oldPath) continue;

            const targetFolder = `designs/${d.id}`;
            if (oldPath.startsWith('designs/')) continue; // Assume strict prefix check enough for now

            const filename = oldPath.split('/').pop();
            const newPath = `${targetFolder}/${filename}`;

            try {
                const { error: moveError } = await supabase.storage
                    .from(STORAGE_BUCKET)
                    .move(oldPath, newPath);

                if (moveError && !moveError.message.includes('Object not found')) continue;

                const { data: { publicUrl } } = supabase.storage
                    .from(STORAGE_BUCKET)
                    .getPublicUrl(newPath);

                await supabase.from('case_studies').update({ thumbnail: publicUrl }).eq('id', d.id);
                log(`Moved design thumbnail: ${d.title}`);

            } catch (e) { console.error(e); }
        }
    }

    log('Migration Complete.');
}

migrate().catch(console.error);
