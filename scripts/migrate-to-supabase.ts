
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

// Load environment variables
dotenv.config({ path: path.join(process.cwd(), '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceRoleKey) {
    console.error('Missing env vars: NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

async function migrateProjects() {
    console.log('Migrating Projects...');
    try {
        const filePath = path.join(process.cwd(), 'content', 'projects.json');
        if (!fs.existsSync(filePath)) {
            console.log('No projects.json found.');
            return;
        }
        const existingData = JSON.parse(fs.readFileSync(filePath, 'utf-8'));

        // Transform to DB schema
        const rows = existingData.map((p: any, index: number) => ({
            id: p.id,
            slug: p.slug,
            title: p.title,
            short_description: p.shortDescription,
            tech_stack: p.techStack,
            thumbnail: p.thumbnail,
            visibility: p.visibility ?? p.featured ?? true,
            overview: p.overview,
            role: p.role,
            responsibilities: p.responsibilities,
            challenges: p.challenges, // JSONB
            outcomes: p.outcomes,
            screenshots: p.screenshots,
            github: p.github,
            live: p.live,
            display_order: index,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        }));

        const { error } = await supabase.from('projects').upsert(rows);
        if (error) throw error;
        console.log(`Migrated ${rows.length} projects.`);
    } catch (e) {
        console.error('Failed to migrate projects:', e);
    }
}

async function migrateSkills() {
    console.log('Migrating Skills...');
    try {
        const filePath = path.join(process.cwd(), 'content', 'skills.json');
        if (!fs.existsSync(filePath)) {
            console.log('No skills.json found.');
            return;
        }
        const existingData = JSON.parse(fs.readFileSync(filePath, 'utf-8'));

        // existingData is { categories: [...] }
        const categories = existingData.categories || [];

        for (let i = 0; i < categories.length; i++) {
            const cat = categories[i];
            const catId = `migrated-cat-${i}`; // Use text ID

            await supabase.from('skill_categories').upsert({
                id: catId,
                name: cat.name,
                display_order: i
            });

            if (cat.skills) {
                const skillRows = cat.skills.map((s: any, sIdx: number) => ({
                    id: `migrated-skill-${i}-${sIdx}`,
                    category_id: catId,
                    name: s.name,
                    icon: s.icon,
                    custom_icon: s.customIcon,
                    display_order: sIdx
                }));
                const { error } = await supabase.from('skills').upsert(skillRows);
                if (error) console.error(`Error inserting skills for cat ${cat.name}:`, error);
            }
        }
        console.log(`Migrated ${categories.length} skill categories.`);

    } catch (e) {
        console.error('Failed to migrate skills:', e);
    }
}

async function migrateCaseStudies() {
    console.log('Migrating Case Studies...');
    try {
        const filePath = path.join(process.cwd(), 'content', 'case-studies.json');
        if (!fs.existsSync(filePath)) {
            console.log('No case-studies.json found.');
            return;
        }
        const existingData = JSON.parse(fs.readFileSync(filePath, 'utf-8'));

        const rows = existingData.map((c: any, index: number) => ({
            id: c.id,
            title: c.title,
            subtitle: c.subtitle,
            description: c.description,
            thumbnail: c.thumbnail,
            link_live: c.links?.live || '',
            link_figma: c.links?.figma || '',
            display_order: index,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        }));

        const { error } = await supabase.from('case_studies').upsert(rows);
        if (error) throw error;
        console.log(`Migrated ${rows.length} case studies.`);

    } catch (e) {
        console.error('Failed to migrate case studies:', e);
    }
}

async function run() {
    console.log('Starting migration...');
    await migrateProjects();
    await migrateSkills();
    await migrateCaseStudies();
    console.log('Migration complete.');
}

run();
