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
