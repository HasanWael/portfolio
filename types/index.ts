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

export interface CaseStudyLinks {
  live?: string;
  figma?: string;
}

export interface CaseStudy {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  thumbnail: string;
  links: CaseStudyLinks;
}

export interface Section {
  id: string;
  name: string;
}
