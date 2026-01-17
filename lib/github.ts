import { Project, SkillsData, CaseStudy } from '@/types';

const GITHUB_API_BASE = 'https://api.github.com';

interface GithubFile {
    sha: string;
    content: string;
}

export async function commitToGithub(
    filePath: string,
    content: string | Buffer,
    message: string
): Promise<{ success: boolean; error?: string }> {
    try {
        const token = process.env.GITHUB_TOKEN;
        const repo = process.env.GITHUB_REPO;

        if (!token || !repo) {
            console.error('Missing GitHub configuration');
            return { success: false, error: 'Server misconfigured: Missing GitHub credentials' };
        }

        // 1. Get current file SHA (needed for update)
        const fileUrl = `${GITHUB_API_BASE}/repos/${repo}/contents/${filePath}`;
        const getRes = await fetch(fileUrl, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/vnd.github.v3+json',
            },
            cache: 'no-store'
        });

        if (!getRes.ok && getRes.status !== 404) {
            throw new Error(`Failed to fetch file SHA: ${getRes.statusText}`);
        }

        let sha: string | undefined;
        if (getRes.ok) {
            const fileData = await getRes.json() as GithubFile;
            sha = fileData.sha;
        }

        // 2. Put (Update/Create) file
        const putRes = await fetch(fileUrl, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/vnd.github.v3+json',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message,
                content: Buffer.isBuffer(content) ? content.toString('base64') : Buffer.from(content).toString('base64'),
                sha,
                branch: 'main' // Target main branch directly
            }),
        });

        if (!putRes.ok) {
            const errorText = await putRes.text();
            throw new Error(`GitHub Commit Failed: ${errorText}`);
        }

        return { success: true };

    } catch (error: any) {
        console.error('GitHub Sync Error:', error);
        return { success: false, error: error.message };
    }
}
