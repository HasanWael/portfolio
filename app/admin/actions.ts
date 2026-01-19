'use server';

import { Project, SkillsData, CaseStudy, SkillCategory, Skill } from '@/types';
import { createSupabaseServerClient, createSupabasePublicClient, createSupabaseAdminClient } from '@/lib/supabase';
import { revalidatePath } from 'next/cache';
import { extractStoragePath } from './utils';

export interface SaveResult {
    success: boolean;
    error?: string;
}

// --- Projects Actions ---

export async function getProjects(): Promise<Project[]> {
    const supabase = createSupabasePublicClient();

    const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('display_order', { ascending: true });

    if (error) {
        console.error('Failed to fetch projects:', error);
        return [];
    }

    // Map database snake_case columns back to camelCase properties if needed
    // However, Supabase JS client handles JSONB and standard columns well.
    // We need to ensure the DB columns match the Type or we map them manually.
    // My SQL schema used snake_case for some fields (short_description, tech_stack) but 
    // Types use camelCase. I need to map them.

    return data.map((p: any) => {
        // Parse tech_stack if elements are JSON strings (due to Postgres text[] column)
        const techStack = p.tech_stack?.map((t: any) => {
            if (typeof t === 'string') {
                if (t.startsWith('{') && t.includes('"label"')) {
                    try {
                        return JSON.parse(t);
                    } catch (e) {
                        return { label: t, color: '#3B82F6' };
                    }
                }
                return { label: t, color: '#3B82F6' };
            }
            return t;
        }) || [];

        return {
            ...p,
            shortDescription: p.short_description,
            techStack: techStack,
            appIcon: p.app_icon,
            // outcomes, screenshots, challenges are same name
        };
    });
}

export async function saveProjects(projects: Project[]): Promise<SaveResult> {
    const supabase = await createSupabaseServerClient();
    const supabaseAdmin = createSupabaseAdminClient();

    try {
        // 1. Get IDs of projects to keep
        const projectIds = projects.map(p => p.id);

        // Fetch existing projects to check for deletions/updates
        const { data: existingProjects } = await supabaseAdmin.from('projects').select('*');
        const projectsToDelete = existingProjects?.filter(p => !projectIds.includes(p.id)) || [];
        const projectsToUpdate = existingProjects?.filter(p => projectIds.includes(p.id)) || [];

        const filesToDelete: string[] = [];

        // Collect files from deleted projects
        projectsToDelete.forEach(p => {
            if (p.thumbnail) {
                const path = extractStoragePath(p.thumbnail);
                if (path) filesToDelete.push(path);
            }
            if (p.app_icon) {
                const path = extractStoragePath(p.app_icon);
                if (path) filesToDelete.push(path);
            }
            if (p.screenshots && Array.isArray(p.screenshots)) {
                p.screenshots.forEach((s: string) => {
                    const path = extractStoragePath(s);
                    if (path) filesToDelete.push(path);
                });
            }
        });

        // Collect files from updated projects (where images changed)
        projectsToUpdate.forEach(oldP => {
            const newP = projects.find(p => p.id === oldP.id);
            if (!newP) return;

            // Check thumbnail change
            if (oldP.thumbnail && oldP.thumbnail !== newP.thumbnail) {
                const path = extractStoragePath(oldP.thumbnail);
                if (path) filesToDelete.push(path);
            }

            // Check app icon change
            if (oldP.app_icon && oldP.app_icon !== newP.appIcon) {
                const path = extractStoragePath(oldP.app_icon);
                if (path) filesToDelete.push(path);
            }

            // Check screenshots changes
            if (oldP.screenshots && Array.isArray(oldP.screenshots)) {
                // Find screenshots in old but not in new
                const oldScreenshots: string[] = oldP.screenshots;
                const newScreenshots: string[] = newP.screenshots || [];

                oldScreenshots.forEach(s => {
                    if (!newScreenshots.includes(s)) {
                        const path = extractStoragePath(s);
                        if (path) filesToDelete.push(path);
                    }
                });
            }
        });

        // Delete files from storage
        let deleteResult = null;
        if (filesToDelete.length > 0) {
            deleteResult = await supabaseAdmin.storage.from('uploads').remove(filesToDelete);
        }

        // 2. Delete projects not in the new list in DB
        if (projectIds.length > 0) {
            await supabase.from('projects').delete().not('id', 'in', `(${projectIds.map(id => `"${id}"`).join(',')})`);
        } else {
            // If list is empty, delete all? Be careful.
            // If projectIds is empty, it means we deleted everything.
            // But .not('id', 'in', '()') is invalid syntax usually.
            // If empty, simple delete all:
            await supabase.from('projects').delete().neq('id', 'placeholder__');
        }

        // 3. Upsert all projects with updated display_order
        const rows = projects.map((p, index) => ({
            id: p.id,
            slug: p.slug,
            title: p.title,
            short_description: p.shortDescription,
            tech_stack: p.techStack,
            thumbnail: p.thumbnail,
            app_icon: p.appIcon,
            visibility: p.visibility,
            overview: p.overview,
            role: p.role,
            responsibilities: p.responsibilities,
            challenges: p.challenges,
            outcomes: p.outcomes,
            screenshots: p.screenshots,
            github: p.github,
            live: p.live,
            display_order: index,
            updated_at: new Date().toISOString()
        }));

        const { error } = await supabase.from('projects').upsert(rows);

        if (error) throw error;

        revalidatePath('/'); // Revalidate public page

        revalidatePath('/'); // Revalidate public page

        return { success: true };
    } catch (e: any) {
        console.error('Save projects error:', e);
        return { success: false, error: e.message };
    }
}

// --- Skills Actions ---

export async function getSkills(): Promise<SkillsData> {
    const supabase = createSupabasePublicClient();

    // Fetch categories
    const { data: categories, error: catError } = await supabase
        .from('skill_categories')
        .select('*')
        .order('display_order', { ascending: true });

    if (catError) {
        console.error('Error fetching categories:', catError);
        return { categories: [] };
    }

    // Fetch all skills
    const { data: skills, error: skillError } = await supabase
        .from('skills')
        .select('*')
        .order('display_order', { ascending: true });

    if (skillError) {
        console.error('Error fetching skills:', skillError);
        return { categories: [] };
    }

    // Reconstruct nested structure
    const joinedCategories = categories.map((cat: any) => ({
        name: cat.name,
        skills: skills
            .filter((s: any) => s.category_id === cat.id)
            .map((s: any) => ({
                name: s.name,
                icon: s.icon,
                customIcon: s.custom_icon
            }))
    }));

    return { categories: joinedCategories };
}

export async function saveSkills(skillsData: SkillsData): Promise<SaveResult> {
    const supabase = await createSupabaseServerClient();
    const supabaseAdmin = createSupabaseAdminClient();

    try {
        // This is tricky because the UI sends a nested structure without IDs for categories/skills sometimes?
        // Actually, the `SkillsData` interface in `types/index.ts` DOES NOT have IDs.
        // It relies on Names?
        // interface SkillCategory { name: string; skills: Skill[]; }
        // interface Skill { name: string; ... }

        // Strategy: Full Replace with cleanup
        // 1. Fetch existing skills to find removed custom icons
        const { data: existingSkills } = await supabaseAdmin.from('skills').select('custom_icon');
        const existingIcons = existingSkills
            ?.map((s: any) => s.custom_icon)
            .filter((icon: any) => icon && typeof icon === 'string') || [];

        // 2. Collect all new icons from payload
        const newIcons: string[] = [];
        skillsData.categories.forEach(cat => {
            cat.skills.forEach(s => {
                if (s.customIcon) newIcons.push(s.customIcon);
            });
        });

        // 3. Find orphaned icons
        const iconsToDelete = existingIcons
            .filter((icon: string) => !newIcons.includes(icon))
            .map((url: string) => extractStoragePath(url))
            .filter((path: string | null): path is string => path !== null);

        // 4. Delete orphaned icons from storage
        if (iconsToDelete.length > 0) {
            await supabaseAdmin.storage.from('uploads').remove(iconsToDelete);
        }

        // 5. Delete all skills and categories in DB
        await supabase.from('skills').delete().neq('id', 'placeholder__');
        await supabase.from('skill_categories').delete().neq('id', 'placeholder__');

        // 2. Insert Categories
        for (let i = 0; i < skillsData.categories.length; i++) {
            const cat = skillsData.categories[i];
            const catId = `cat-${Date.now()}-${i}`; // Generate generic ID

            await supabase.from('skill_categories').insert({
                id: catId,
                name: cat.name,
                display_order: i
            });

            // 3. Insert Skills for this category
            if (cat.skills && cat.skills.length > 0) {
                const skillRows = cat.skills.map((s, sIdx) => ({
                    id: `skill-${Date.now()}-${i}-${sIdx}`,
                    category_id: catId,
                    name: s.name,
                    icon: s.icon,
                    custom_icon: s.customIcon,
                    display_order: sIdx
                }));
                await supabase.from('skills').insert(skillRows);
            }
        }

        revalidatePath('/');
        revalidatePath('/');
        return { success: true };

    } catch (e: any) {
        console.error('Save skills error:', e);
        return { success: false, error: e.message };
    }
}

// --- Case Studies Actions ---

export async function getCaseStudies(): Promise<CaseStudy[]> {
    const supabase = createSupabasePublicClient();

    const { data, error } = await supabase
        .from('case_studies')
        .select('*')
        .order('display_order', { ascending: true });

    if (error) {
        console.error('Failed to fetch case studies:', error);
        return [];
    }

    return data.map((c: any) => ({
        id: c.id,
        title: c.title,
        subtitle: c.subtitle,
        description: c.description,
        thumbnail: c.thumbnail,
        links: {
            live: c.link_live,
            figma: c.link_figma
        },
        visibility: c.visibility
    }));
}

export async function saveCaseStudies(caseStudies: CaseStudy[]): Promise<SaveResult> {
    const supabase = await createSupabaseServerClient();
    const supabaseAdmin = createSupabaseAdminClient();

    try {
        const ids = caseStudies.map(c => c.id);

        // Fetch existing to handle file cleanup
        const { data: existingCaseStudies } = await supabaseAdmin.from('case_studies').select('*');
        const caseStudiesToDelete = existingCaseStudies?.filter(c => !ids.includes(c.id)) || [];
        const caseStudiesToUpdate = existingCaseStudies?.filter(c => ids.includes(c.id)) || [];

        const filesToDelete: string[] = [];

        // Deleted Case Studies
        caseStudiesToDelete.forEach(c => {
            if (c.thumbnail) {
                const path = extractStoragePath(c.thumbnail);
                if (path) filesToDelete.push(path);
            }
        });

        // Updated Case Studies (Thumbnail change)
        caseStudiesToUpdate.forEach(oldC => {
            const newC = caseStudies.find(c => c.id === oldC.id);
            if (!newC) return;

            if (oldC.thumbnail && oldC.thumbnail !== newC.thumbnail) {
                const path = extractStoragePath(oldC.thumbnail);
                if (path) filesToDelete.push(path);
            }
        });

        // Execute Storage Delete
        if (filesToDelete.length > 0) {
            await supabaseAdmin.storage.from('uploads').remove(filesToDelete);
        }

        // DB: Delete removed
        if (ids.length > 0) {
            await supabase.from('case_studies').delete().not('id', 'in', `(${ids.map(id => `"${id}"`).join(',')})`);
        } else {
            await supabase.from('case_studies').delete().neq('id', 'placeholder__');
        }

        // Upsert
        const rows = caseStudies.map((c, index) => ({
            id: c.id,
            title: c.title,
            subtitle: c.subtitle,
            description: c.description,
            thumbnail: c.thumbnail,
            link_live: c.links.live,
            link_figma: c.links.figma,
            visibility: c.visibility,
            display_order: index,
            updated_at: new Date().toISOString()
        }));

        const { error } = await supabase.from('case_studies').upsert(rows);
        if (error) throw error;

        revalidatePath('/');
        revalidatePath('/');
        return { success: true };
    } catch (e: any) {
        console.error('Save case studies error:', e);
        return { success: false, error: e.message };
    }
}
