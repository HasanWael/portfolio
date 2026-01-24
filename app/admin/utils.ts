/**
 * CMS Utility Functions
 */

// Constants
export const PLACEHOLDER_ID = 'placeholder__';
export const STORAGE_BUCKET = 'uploads';

/**
 * Extracts the storage path from a Supabase storage URL
 */
export function extractStoragePath(url: string): string | null {
    try {
        if (!url) return null;

        // URL pattern: .../storage/v1/object/public/uploads/(path)
        const parts = url.split('/storage/v1/object/public/uploads/');

        if (parts.length === 2 && parts[1]) {
            return decodeURIComponent(parts[1]);
        }

        return null;
    } catch (e) {
        console.error('Error extracting storage path:', e);
        return null;
    }
}

/**
 * Collects file paths from an array of URLs
 */
export function collectFilePaths(urls: (string | null | undefined)[]): string[] {
    return urls
        .map(url => extractStoragePath(url || ''))
        .filter((path): path is string => path !== null);
}

/**
 * Finds files that were removed between old and new arrays
 */
export function findRemovedFiles(
    oldFiles: string[],
    newFiles: string[]
): string[] {
    return oldFiles
        .filter(oldFile => !newFiles.includes(oldFile))
        .map(file => extractStoragePath(file))
        .filter((path): path is string => path !== null);
}

/**
 * Creates a deep copy of an object
 */
export function deepCopy<T>(obj: T): T {
    return JSON.parse(JSON.stringify(obj));
}

/**
 * Generates a unique ID with a prefix
 */
export function generateId(prefix: string): string {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Sanitizes text for use in file paths (kebab-case)
 */
export function slugify(text: string): string {
    return text
        .toString()
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '-')       // Replace special chars with -
        .replace(/\s+/g, '-')           // Replace spaces with -
        .replace(/--+/g, '-')           // Replace multiple - with single -
        .replace(/^-+/, '')             // Trim - from start
        .replace(/-+$/, '');            // Trim - from end
}
