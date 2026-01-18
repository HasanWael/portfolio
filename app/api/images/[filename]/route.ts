import { NextRequest, NextResponse } from 'next/server';
import { existsSync } from 'fs';
import path from 'path';

export async function GET(
    request: NextRequest,
    context: { params: Promise<{ filename: string }> }
) {
    const { filename } = await context.params;

    // 1. Check Local (Dev)
    const localPath = path.join(process.cwd(), 'public', 'uploads', filename);
    if (existsSync(localPath)) {
        // Redirect to static file
        return NextResponse.redirect(new URL(`/uploads/${filename}`, request.url));
    }

    // 2. Fetch from GitHub (Prod / Private Repo)
    const repo = process.env.GITHUB_REPO;
    const token = process.env.GITHUB_TOKEN;

    if (repo && token) {
        try {
            const url = `https://api.github.com/repos/${repo}/contents/public/uploads/${filename}`;
            const res = await fetch(url, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/vnd.github.v3.raw'
                }
            });

            if (!res.ok) {
                return NextResponse.json({ error: 'Image not found in repo' }, { status: 404 });
            }

            const blob = await res.blob();
            const ext = path.extname(filename).toLowerCase();
            let contentType = 'application/octet-stream';
            if (ext === '.jpg' || ext === '.jpeg') contentType = 'image/jpeg';
            else if (ext === '.png') contentType = 'image/png';
            else if (ext === '.webp') contentType = 'image/webp';
            else if (ext === '.gif') contentType = 'image/gif';
            else if (ext === '.svg') contentType = 'image/svg+xml';

            return new NextResponse(blob, {
                headers: {
                    'Content-Type': contentType,
                    'Cache-Control': 'public, max-age=3600'
                }
            });
        } catch (error) {
            console.error('Image proxy error:', error);
            return NextResponse.json({ error: 'Proxy error' }, { status: 500 });
        }
    }

    return NextResponse.json({ error: 'Image not found' }, { status: 404 });
}
