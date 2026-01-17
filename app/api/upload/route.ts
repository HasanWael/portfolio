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

        // Ensure directory exists
        try {
            await mkdir(uploadDir, { recursive: true });
        } catch (e) {
            // Ignore error if it already exists, or let it fail if it's a real permission issue
            console.log("Directory might exist or error creating it:", e);
        }

        const filepath = path.join(uploadDir, filename);
        await writeFile(filepath, buffer);

        // Sync to GitHub
        if (process.env.GITHUB_TOKEN) {
            try {
                const gitPath = `public/uploads/${filename}`;
                await commitToGithub(gitPath, buffer, `Upload image ${filename} via CMS`);
            } catch (error) {
                console.error('Failed to sync uploaded image to GitHub:', error);
            }
        }

        // The URL is relative to the public directory
        const url = `/uploads/${filename}`;

        return NextResponse.json({ success: true, url });
    } catch (error) {
        console.error('Upload error:', error);
        return NextResponse.json({ success: false, error: 'Upload failed' }, { status: 500 });
    }
}
