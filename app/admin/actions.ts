'use server';

import { Project, SkillsData, CaseStudy, SkillCategory, Skill } from '@/types';
import { createSupabaseServerClient, createSupabasePublicClient } from '@/lib/supabase';
import { revalidatePath } from 'next/cache';

export interface SaveResult {
    success: boolean;
    localSaved: boolean; // Retained for compatibility
    gitSaved: boolean;   // Retained for compatibility
    error?: string;
    gitError?: string;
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
            // outcomes, screenshots, challenges are same name
        };
    });
}

export async function saveProjects(projects: Project[]): Promise<SaveResult> {
    const supabase = await createSupabaseServerClient();

    try {
        // 1. Get IDs of projects to keep
        const projectIds = projects.map(p => p.id);

        // 2. Delete projects not in the new list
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
            featured: p.featured,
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

        return { success: true, localSaved: true, gitSaved: true };
    } catch (e: any) {
        console.error('Save projects error:', e);
        return { success: false, localSaved: false, gitSaved: false, error: e.message };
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

    try {
        // This is tricky because the UI sends a nested structure without IDs for categories/skills sometimes?
        // Actually, the `SkillsData` interface in `types/index.ts` DOES NOT have IDs.
        // It relies on Names?
        // interface SkillCategory { name: string; skills: Skill[]; }
        // interface Skill { name: string; ... }

        // Strategy: Full Replace
        // Since we don't have IDs in the type, we delete everything and recreate.
        // Transactions would be ideal but Supabase HTTP client doesn't support them easily.
        // We'll delete all and insert all. Minimal risk for this scale.

        // 1. Delete all skills and categories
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
        return { success: true, localSaved: true, gitSaved: true };

    } catch (e: any) {
        console.error('Save skills error:', e);
        return { success: false, localSaved: false, gitSaved: false, error: e.message };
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
        }
    }));
}

export async function saveCaseStudies(caseStudies: CaseStudy[]): Promise<SaveResult> {
    const supabase = await createSupabaseServerClient();

    try {
        const ids = caseStudies.map(c => c.id);

        // Delete removed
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
            display_order: index,
            updated_at: new Date().toISOString()
        }));

        const { error } = await supabase.from('case_studies').upsert(rows);
        if (error) throw error;

        revalidatePath('/');
        return { success: true, localSaved: true, gitSaved: true };
    } catch (e: any) {
        console.error('Save case studies error:', e);
        return { success: false, localSaved: false, gitSaved: false, error: e.message };
    }
}
