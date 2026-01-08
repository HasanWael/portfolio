export interface ProjectChallenge {
  title: string;
  description: string;
  solution: string;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  techStack: string[];
  thumbnail: string;
  featured: boolean;
  overview: string;
  role: string;
  responsibilities: string[];
  challenges: ProjectChallenge[];
  outcomes: string[];
  screenshots: string[];
}

export interface SkillCategory {
  name: string;
  skills: string[];
}

export interface SkillsData {
  categories: SkillCategory[];
}

export interface CaseStudy {
  id: string;
  slug: string;
  title: string;
  summary: string;
  thumbnail: string;
  problem: string;
  process: string[];
  solution: string;
  outcome: string;
  beforeImage: string;
  afterImage: string;
}

export interface Section {
  id: string;
  name: string;
}
