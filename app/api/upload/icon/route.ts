'use server';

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

        // Validate file type (only allow images)
        const allowedTypes = ['image/png', 'image/jpeg', 'image/svg+xml', 'image/webp', 'image/gif'];
        if (!allowedTypes.includes(file.type)) {
            return NextResponse.json({ success: false, error: 'Invalid file type. Only PNG, JPG, SVG, WEBP, GIF allowed.' }, { status: 400 });
        }

        // Validate file size (max 500KB for icons)
        const maxSize = 500 * 1024; // 500KB
        if (file.size > maxSize) {
            return NextResponse.json({ success: false, error: 'File too large. Max 500KB for icons.' }, { status: 400 });
        }

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Save to public/icons (dedicated folder for skill icons)
        const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, '');
        const filename = `${Date.now()}-${safeName}`;
        const uploadDir = path.join(process.cwd(), 'public', 'icons');

        // Ensure directory exists
        try {
            await mkdir(uploadDir, { recursive: true });
        } catch (e) {
            console.log("Directory might exist or error creating it:", e);
        }

        const filepath = path.join(uploadDir, filename);
        await writeFile(filepath, buffer);

        // Sync to GitHub
        if (process.env.GITHUB_TOKEN) {
            try {
                const gitPath = `public/icons/${filename}`;
                await commitToGithub(gitPath, buffer, `Upload icon ${filename} via CMS`);
            } catch (error) {
                console.error('Failed to sync uploaded icon to GitHub:', error);
            }
        }

        // The URL is relative to the public directory
        const url = `/icons/${filename}`;

        return NextResponse.json({ success: true, url });
    } catch (error) {
        console.error('Icon upload error:', error);
        return NextResponse.json({ success: false, error: 'Upload failed' }, { status: 500 });
    }
}
