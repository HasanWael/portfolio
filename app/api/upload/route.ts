import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { commitToGithub } from '@/lib/github';

export async function POST(request: NextRequest) {
    try {
        const data = await request.formData();
        const file: File | null = data.get('file') as unknown as File;

        if (!file) {
            return NextResponse.json({ success: false, error: 'No file uploaded' }, { status: 400 });
        }

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Save to public/uploads
        // Ensure filename is safe and unique-ish
        const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, '');
        const filename = `${Date.now()}-${safeName}`;
        const uploadDir = path.join(process.cwd(), 'public', 'uploads');
        const filepath = path.join(uploadDir, filename);

        // Try to save locally (will fail in Vercel Production)
        let localSaved = false;
        try {
            await mkdir(uploadDir, { recursive: true });
            await writeFile(filepath, buffer);
            localSaved = true;
        } catch (e) {
            console.log('Local write skipped (Read-only FS or error):', e);
        }

        let gitUrl: string | undefined;

        // Sync to GitHub
        if (process.env.GITHUB_TOKEN && process.env.GITHUB_REPO) {
            try {
                const gitPath = `public/uploads/${filename}`;
                await commitToGithub(gitPath, buffer, `Upload image ${filename} via CMS`);
                gitUrl = `https://raw.githubusercontent.com/${process.env.GITHUB_REPO}/main/public/uploads/${filename}`;
            } catch (error) {
                console.error('Failed to sync uploaded image to GitHub:', error);
            }
        }

        if (!localSaved && !gitUrl) {
            return NextResponse.json({ success: false, error: 'Storage failed: Cannot save locally (Read-only) and GitHub sync failed.' }, { status: 500 });
        }

        // Prefer local URL if saved (dev mode), otherwise fallback to Proxy URL (which fetches from GitHub)
        const url = localSaved ? `/uploads/${filename}` : `/api/images/${filename}`;

        return NextResponse.json({ success: true, url });
    } catch (error) {
        console.error('Upload error:', error);
        return NextResponse.json({ success: false, error: 'Upload failed' }, { status: 500 });
    }
}
