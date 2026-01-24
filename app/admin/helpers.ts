/**
 * CMS Helper Functions for Common Patterns
 */

import { revalidatePath } from 'next/cache';
import { createSupabaseAdminClient } from '@/lib/supabase';
import { extractStoragePath, collectFilePaths, findRemovedFiles, PLACEHOLDER_ID, STORAGE_BUCKET } from './utils';

/**
 * Deletes files from Supabase storage
 */
export async function deleteStorageFiles(filePaths: string[]): Promise<void> {
    if (filePaths.length === 0) return;

    const supabaseAdmin = createSupabaseAdminClient();
    const { data, error } = await supabaseAdmin.storage.from(STORAGE_BUCKET).remove(filePaths);

    if (error) {
        console.error('Error deleting files from storage:', error);
    } else {
        console.log(`Successfully deleted ${filePaths.length} files from storage`);
    }
}

/**
 * Revalidates project-related pages
 */
export function revalidateProjectPages(projectSlugs: string[], deletedSlugs: string[] = []): void {
    // Revalidate home page
    revalidatePath('/', 'layout');
    revalidatePath('/', 'page');

    // Revalidate all current project pages
    projectSlugs.forEach(slug => {
        if (slug) {
            revalidatePath(`/projects/${slug}`, 'page');
        }
    });

    // Revalidate deleted project pages
    deletedSlugs.forEach(slug => {
        if (slug) {
            revalidatePath(`/projects/${slug}`, 'page');
        }
    });

    // Revalidate projects route segment
    revalidatePath('/projects', 'page');
}

/**
 * Revalidates home page
 */
export function revalidateHomePage(): void {
    revalidatePath('/', 'layout');
    revalidatePath('/', 'page');
}

/**
 * Deletes records from a table, handling empty array case
 */
export async function deleteRecords(
    supabase: any,
    tableName: string,
    idsToKeep: string[]
): Promise<void> {
    try {
        if (idsToKeep.length > 0) {
            // Delete records not in the keep list
            // Use .filter with 'not.in' for robust PostgREST support
            // For standard string IDs, we don't need double quotes unless they contain commas.
            const inList = `(${idsToKeep.join(',')})`;

            const { error } = await supabase
                .from(tableName)
                .delete()
                .filter('id', 'not.in', inList);

            if (error) {
                console.error(`Error deleting records from ${tableName}:`, error);
                throw error; // Throw so the caller knows it failed
            }
        } else {
            // If no IDs to keep, delete all (using placeholder to avoid syntax error)
            const { error } = await supabase
                .from(tableName)
                .delete()
                .neq('id', PLACEHOLDER_ID);

            if (error) {
                console.error(`Error clearing table ${tableName}:`, error);
                throw error;
            }
        }
    } catch (e) {
        console.error(`Exception in deleteRecords for ${tableName}:`, e);
        throw e;
    }
}

/**
 * Collects file paths from project data
 */
export function collectProjectFiles(project: {
    thumbnail?: string | null;
    app_icon?: string | null;
    screenshots?: string[];
}): string[] {
    const files: string[] = [];

    if (project.thumbnail) {
        const path = extractStoragePath(project.thumbnail);
        if (path) files.push(path);
    }

    if (project.app_icon) {
        const path = extractStoragePath(project.app_icon);
        if (path) files.push(path);
    }

    if (project.screenshots && Array.isArray(project.screenshots)) {
        project.screenshots.forEach(screenshot => {
            const path = extractStoragePath(screenshot);
            if (path) files.push(path);
        });
    }

    return files;
}

/**
 * Finds files that changed between old and new project data
 */
export function findChangedProjectFiles(
    oldProject: { thumbnail?: string; app_icon?: string; screenshots?: string[] },
    newProject: { thumbnail?: string; appIcon?: string; screenshots?: string[] }
): string[] {
    const filesToDelete: string[] = [];

    // Check thumbnail change
    if (oldProject.thumbnail && oldProject.thumbnail !== newProject.thumbnail) {
        const path = extractStoragePath(oldProject.thumbnail);
        if (path) filesToDelete.push(path);
    }

    // Check app icon change
    if (oldProject.app_icon && oldProject.app_icon !== newProject.appIcon) {
        const path = extractStoragePath(oldProject.app_icon);
        if (path) filesToDelete.push(path);
    }

    // Check screenshots changes
    if (oldProject.screenshots && Array.isArray(oldProject.screenshots)) {
        const oldScreenshots = oldProject.screenshots;
        const newScreenshots = newProject.screenshots || [];
        const removed = findRemovedFiles(oldScreenshots, newScreenshots);
        filesToDelete.push(...removed);
    }

    return filesToDelete;
}
