'use server';

import { promises as fs } from 'fs';
import path from 'path';
import { Project, SkillsData, CaseStudy } from '@/types';
import { commitToGithub } from '@/lib/github';

// Paths to content files
const CONTENT_DIR = path.join(process.cwd(), 'content');
const PROJECTS_FILE = path.join(CONTENT_DIR, 'projects.json');
const SKILLS_FILE = path.join(CONTENT_DIR, 'skills.json');
const CASE_STUDIES_FILE = path.join(CONTENT_DIR, 'case-studies.json');

// --- Helper Functions ---

export interface SaveResult {
    success: boolean;
    localSaved: boolean;
    gitSaved: boolean;
    error?: string;
    gitError?: string;
}

async function readJsonFile<T>(filePath: string): Promise<T> {
    const fileContents = await fs.readFile(filePath, 'utf8');
    return JSON.parse(fileContents);
}

async function saveContent<T>(filePath: string, relativePath: string, data: T, commitMessage: string): Promise<SaveResult> {
    const jsonString = JSON.stringify(data, null, 4);
    let localSaveWorked = false;
    let gitSaveWorked = false;
    let gitErrorMsg: string | undefined;

    // 1. Try Local Save (Fast dev loop, might fail in Vercel Prod due to Read-only FS)
    try {
        await fs.writeFile(filePath, jsonString, 'utf8');
        localSaveWorked = true;
    } catch (e) {
        // Ignore local write errors in production (EROFS)
        if (process.env.NODE_ENV === 'development') {
            console.error('Local write failed:', e);
        }
    }

    // 2. Commit to GitHub (Source of truth for Prod)
    if (process.env.GITHUB_TOKEN && process.env.GITHUB_REPO) {
        const gitResult = await commitToGithub(relativePath, jsonString, commitMessage);
        if (gitResult.success) {
            gitSaveWorked = true;
        } else {
            gitErrorMsg = gitResult.error;
            console.error(`GitHub Sync Failed: ${gitResult.error}`);
        }
    } else if (!localSaveWorked) {
        // If we failed locally (Prod) and don't have GitHub config, we are stuck.
        return {
            success: false,
            localSaved: false,
            gitSaved: false,
            error: 'Server Misconfigured: GITHUB_TOKEN or GITHUB_REPO is missing in Vercel.'
        };
    }

    return {
        success: localSaveWorked || gitSaveWorked,
        localSaved: localSaveWorked,
        gitSaved: gitSaveWorked,
        error: !localSaveWorked && !gitSaveWorked ? (gitErrorMsg || 'Failed to save to both local and GitHub') : undefined,
        gitError: gitErrorMsg
    };
}

// --- Projects Actions ---

export async function getProjects(): Promise<Project[]> {
    try {
        return await readJsonFile<Project[]>(PROJECTS_FILE);
    } catch (error) {
        console.error('Failed to read projects:', error);
        return [];
    }
}

export async function saveProjects(projects: Project[]): Promise<SaveResult> {
    return await saveContent(PROJECTS_FILE, 'content/projects.json', projects, 'Update projects via CMS');
}

// --- Skills Actions ---

export async function getSkills(): Promise<SkillsData> {
    try {
        return await readJsonFile<SkillsData>(SKILLS_FILE);
    } catch (error) {
        console.error('Failed to read skills:', error);
        return { categories: [] };
    }
}

export async function saveSkills(skills: SkillsData): Promise<SaveResult> {
    return await saveContent(SKILLS_FILE, 'content/skills.json', skills, 'Update skills via CMS');
}

// --- Case Studies Actions ---

export async function getCaseStudies(): Promise<CaseStudy[]> {
    try {
        return await readJsonFile<CaseStudy[]>(CASE_STUDIES_FILE);
    } catch (error) {
        console.error('Failed to read case studies:', error);
        return [];
    }
}

export async function saveCaseStudies(caseStudies: CaseStudy[]): Promise<SaveResult> {
    return await saveContent(CASE_STUDIES_FILE, 'content/case-studies.json', caseStudies, 'Update case studies via CMS');
}
