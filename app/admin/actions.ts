'use server';

import { Project, ProjectChallenge, SkillsData, CaseStudy, SkillCategory, Skill } from '@/types';
import { createSupabaseServerClient, createSupabasePublicClient, createSupabaseAdminClient } from '@/lib/supabase';
import { unstable_noStore, revalidatePath } from 'next/cache';
import { cache } from 'react';
import { extractStoragePath, PLACEHOLDER_ID } from './utils';
import {
    deleteStorageFiles,
    revalidateProjectPages,
    revalidateHomePage,
    deleteRecords,
    collectProjectFiles,
    findChangedProjectFiles
} from './helpers';

export interface SaveResult {
    success: boolean;
    error?: string;
}

/**
 * Helper to add a timeout to any promise
 */
async function withTimeout<T>(promise: Promise<T> | T, timeoutMs: number = 10000): Promise<T> {
    let timeoutHandle: NodeJS.Timeout;

    const timeoutPromise = new Promise<never>((_, reject) => {
        timeoutHandle = setTimeout(() => reject(new Error('TIMEOUT_ERR')), timeoutMs);
    });

    try {
        const result = await Promise.race([Promise.resolve(promise), timeoutPromise]);
        clearTimeout(timeoutHandle!);
        return result;
    } catch (error) {
        clearTimeout(timeoutHandle!);
        throw error;
    }
}

// --- Projects Actions ---

interface ProjectRow {
    id: string;
    slug: string;
    title: string;
    short_description?: string;
    tech_stack?: Array<string | { label: string; color: string }>;
    thumbnail?: string;
    app_icon?: string;
    visibility?: boolean;
    overview?: string;
    role?: string;
    responsibilities?: string[];
    challenges?: ProjectChallenge[];
    outcomes?: string[];
    screenshots?: string[];
    github?: string;
    live?: string;
}

/**
 * Mapping function for Project rows to Project objects
 */
function mapProjectRow(p: ProjectRow): Project {
    const techStack = p.tech_stack?.map((t: string | { label: string; color: string }) => {
        if (typeof t === 'object' && t !== null) return t;
        if (typeof t === 'string') {
            const trimmed = t.trim();
            if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
                try {
                    const parsed = JSON.parse(trimmed);
                    if (typeof parsed === 'object' && parsed !== null) return parsed;
                } catch (e) { }
            }
            return { label: trimmed, color: '#3B82F6' };
        }
        return { label: String(t), color: '#3B82F6' };
    }) || [];

    return {
        id: p.id,
        slug: p.slug,
        title: p.title,
        shortDescription: p.short_description || '',
        techStack: techStack,
        thumbnail: p.thumbnail || '',
        appIcon: p.app_icon || '',
        visibility: p.visibility ?? true,
        overview: p.overview || '',
        role: p.role || '',
        responsibilities: p.responsibilities || [],
        challenges: p.challenges || [],
        outcomes: p.outcomes || [],
        screenshots: p.screenshots || [],
        github: p.github || '',
        live: p.live || '',
    };
}

export const getProjects = cache(async (): Promise<Project[]> => {
    try {
        const supabase = createSupabasePublicClient();
        const { data, error } = await withTimeout(supabase
            .from('projects')
            .select('*')
            .order('display_order', { ascending: true }) as any);

        if (error) {
            console.error('Failed to fetch projects:', error);
            return [];
        }

        return (data as ProjectRow[]).map(mapProjectRow);
    } catch (err) {
        console.error('getProjects timed out or failed:', err);
        return [];
    }
});

export const getProjectBySlug = cache(async (slug: string): Promise<Project | null> => {
    try {
        const supabase = createSupabasePublicClient();
        const { data, error } = await withTimeout(supabase
            .from('projects')
            .select('*')
            .eq('slug', slug)
            .single() as any);

        if (error) {
            if (error.code !== 'PGRST116') { // Not found error code for single()
                console.error(`Failed to fetch project with slug ${slug}:`, error);
            }
            return null;
        }

        return mapProjectRow(data as ProjectRow);
    } catch (err) {
        console.error(`getProjectBySlug(${slug}) timed out or failed:`, err);
        return null;
    }
});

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

        // Collect files from deleted projects
        const filesToDelete: string[] = [];
        projectsToDelete.forEach(p => {
            filesToDelete.push(...collectProjectFiles(p));
        });

        // Collect files from updated projects (where images changed)
        projectsToUpdate.forEach(oldP => {
            const newP = projects.find(p => p.id === oldP.id);
            if (!newP) return;
            filesToDelete.push(...findChangedProjectFiles(oldP, newP));
        });

        // Delete files from storage
        await deleteStorageFiles(filesToDelete);

        // Delete projects not in the new list in DB
        await deleteRecords(supabaseAdmin, 'projects', projectIds);

        // 3. Upsert all projects with updated display_order
        const rows = projects.map((p, index) => ({
            id: p.id,
            slug: p.slug,
            title: p.title,
            short_description: p.shortDescription || '',
            // Explicitly stringify tech stack items for TEXT[] column support
            tech_stack: p.techStack?.map(t => typeof t === 'object' ? JSON.stringify(t) : t) || [],
            thumbnail: p.thumbnail || '',
            app_icon: p.appIcon || '',
            visibility: p.visibility,
            overview: p.overview || '',
            role: p.role || '',
            responsibilities: p.responsibilities || [],
            challenges: p.challenges || [],
            outcomes: p.outcomes || [],
            screenshots: p.screenshots || [],
            github: p.github || '',
            live: p.live || '',
            display_order: index,
            updated_at: new Date().toISOString()
        }));

        const { error } = await supabaseAdmin.from('projects').upsert(rows);

        if (error) {
            console.error('Project upsert error:', error);
            throw error;
        }

        // Revalidate project pages
        const currentSlugs = projects.map(p => p.slug).filter(Boolean) as string[];
        const deletedSlugs = projectsToDelete.map(p => p.slug).filter(Boolean) as string[];

        // Also include old slugs that might have changed
        projectsToUpdate.forEach(oldProject => {
            const newProject = projects.find(p => p.id === oldProject.id);
            if (newProject && oldProject.slug && oldProject.slug !== newProject.slug) {
                deletedSlugs.push(oldProject.slug);
            }
        });

        revalidateProjectPages(currentSlugs, deletedSlugs);

        return { success: true };
    } catch (e) {
        const error = e instanceof Error ? e.message : 'Unknown error occurred';
        console.error('Save projects error:', e);
        return { success: false, error };
    }
}

// --- Skills Actions ---

export const getSkills = cache(async (): Promise<SkillsData> => {
    try {
        const supabase = createSupabasePublicClient();

        // Fetch categories with timeout
        const { data: categories, error: catError } = await withTimeout(supabase
            .from('skill_categories')
            .select('*')
            .order('display_order', { ascending: true }) as any);

        if (catError) {
            console.error('Error fetching categories:', catError);
            return { categories: [] };
        }

        // Fetch all skills with timeout
        const { data: skills, error: skillError } = await withTimeout(supabase
            .from('skills')
            .select('*')
            .order('display_order', { ascending: true }) as any);

        if (skillError) {
            console.error('Error fetching skills:', skillError);
            return { categories: [] };
        }

        // Reconstruct nested structure
        const joinedCategories = categories.map((cat: {
            id: string;
            name: string;
        }) => ({
            name: cat.name,
            skills: skills
                .filter((s: { category_id: string }) => s.category_id === cat.id)
                .map((s: { name: string; icon?: string; custom_icon?: string }) => ({
                    name: s.name,
                    icon: s.icon || '',
                    customIcon: s.custom_icon
                }))
        }));

        return { categories: joinedCategories };
    } catch (err) {
        console.error('getSkills timed out or failed:', err);
        return { categories: [] };
    }
});

export async function saveSkills(skillsData: SkillsData): Promise<SaveResult> {
    const supabase = await createSupabaseServerClient();
    const supabaseAdmin = createSupabaseAdminClient();

    try {
        // Strategy: Full Replace with cleanup
        // 1. Fetch existing skills to find removed custom icons
        const { data: existingSkills } = await supabaseAdmin.from('skills').select('custom_icon');
        const existingIcons = (existingSkills as Array<{ custom_icon?: string }>)
            ?.map((s) => s.custom_icon)
            .filter((icon): icon is string => Boolean(icon && typeof icon === 'string')) || [];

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

        // Delete orphaned icons from storage
        await deleteStorageFiles(iconsToDelete);

        // Delete all skills and categories in DB using Admin client
        await supabaseAdmin.from('skills').delete().neq('id', PLACEHOLDER_ID);
        await supabaseAdmin.from('skill_categories').delete().neq('id', PLACEHOLDER_ID);

        // 2. Insert Categories
        for (let i = 0; i < skillsData.categories.length; i++) {
            const cat = skillsData.categories[i];
            const catId = `cat-${Date.now()}-${i}`; // Generate generic ID

            const { error: catError } = await supabaseAdmin.from('skill_categories').insert({
                id: catId,
                name: cat.name,
                display_order: i
            });

            if (catError) {
                console.error('Skill category insert error:', catError);
                throw catError;
            }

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
                const { error: skillError } = await supabaseAdmin.from('skills').insert(skillRows);
                if (skillError) {
                    console.error('Skill insert error:', skillError);
                    throw skillError;
                }
            }
        }

        revalidateHomePage();
        return { success: true };

    } catch (e) {
        const error = e instanceof Error ? e.message : 'Unknown error occurred';
        console.error('Save skills error:', e);
        return { success: false, error };
    }
}

// --- Case Studies Actions ---

export const getCaseStudies = cache(async (): Promise<CaseStudy[]> => {
    try {
        const supabase = createSupabasePublicClient();

        const { data, error } = await withTimeout(supabase
            .from('case_studies')
            .select('*')
            .order('display_order', { ascending: true }) as any);

        if (error) {
            console.error('Failed to fetch case studies:', error);
            return [];
        }

        return (data as any[]).map((c: {
            id: string;
            title: string;
            subtitle?: string;
            description?: string;
            thumbnail?: string;
            link_live?: string;
            link_figma?: string;
            visibility?: boolean;
        }) => ({
            id: c.id,
            title: c.title,
            subtitle: c.subtitle || '',
            description: c.description || '',
            thumbnail: c.thumbnail || '',
            links: {
                live: c.link_live,
                figma: c.link_figma
            },
            visibility: c.visibility ?? true
        }));
    } catch (err) {
        console.error('getCaseStudies timed out or failed:', err);
        return [];
    }
});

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
        await deleteStorageFiles(filesToDelete);

        // Delete removed case studies from DB
        await deleteRecords(supabaseAdmin, 'case_studies', ids);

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

        const { error } = await supabaseAdmin.from('case_studies').upsert(rows);
        if (error) {
            console.error('Case study upsert error:', error);
            throw error;
        }

        revalidateHomePage();
        return { success: true };
    } catch (e) {
        const error = e instanceof Error ? e.message : 'Unknown error occurred';
        console.error('Save case studies error:', e);
        return { success: false, error };
    }
}

export async function saveProject(project: Project): Promise<SaveResult> {
    const supabase = await createSupabaseServerClient();
    const supabaseAdmin = createSupabaseAdminClient();

    try {
        // 1. Fetch existing project to check for deletions/updates
        const { data: existingProject } = await supabaseAdmin
            .from('projects')
            .select('*')
            .eq('id', project.id)
            .single();

        let filesToDelete: string[] = [];

        // 2. Collect files from updated project (where images changed)
        if (existingProject) {
            const oldP = mapProjectRow(existingProject as ProjectRow);
            filesToDelete.push(...findChangedProjectFiles(oldP, project));
        }

        // 3. Delete files from storage
        if (filesToDelete.length > 0) {
            await deleteStorageFiles(filesToDelete);
        }

        // 4. Upsert the single project
        const row = {
            id: project.id,
            slug: project.slug,
            title: project.title,
            short_description: project.shortDescription || '',
            tech_stack: project.techStack?.map(t => typeof t === 'object' ? JSON.stringify(t) : t) || [],
            thumbnail: project.thumbnail || '',
            app_icon: project.appIcon || '',
            visibility: project.visibility,
            overview: project.overview || '',
            role: project.role || '',
            responsibilities: project.responsibilities || [],
            challenges: project.challenges || [],
            outcomes: project.outcomes || [],
            screenshots: project.screenshots || [],
            github: project.github || '',
            live: project.live || '',
            display_order: existingProject?.display_order ?? 0,
            updated_at: new Date().toISOString()
        };

        if (!existingProject) {
            const { data: maxOrderData } = await supabaseAdmin
                .from('projects')
                .select('display_order')
                .order('display_order', { ascending: false })
                .limit(1)
                .single();

            row.display_order = (maxOrderData?.display_order ?? -1) + 1;
        }

        const { error } = await supabaseAdmin.from('projects').upsert(row);

        if (error) {
            console.error('Project upsert error:', error);
            throw error;
        }

        // 5. Revalidate project pages
        // Revalidate homepage
        revalidateHomePage();

        // Custom revalidation logic for project pages
        const slugsToRevalidate = [];
        if (project.slug) slugsToRevalidate.push(project.slug);
        if (existingProject?.slug && existingProject.slug !== project.slug) {
            slugsToRevalidate.push(existingProject.slug);
        }

        if (slugsToRevalidate.length > 0) {
            revalidateProjectPages(slugsToRevalidate, []);
        }

        return { success: true };
    } catch (e) {
        const error = e instanceof Error ? e.message : 'Unknown error occurred';
        console.error('Save project error:', e);
        return { success: false, error };
    }
}
