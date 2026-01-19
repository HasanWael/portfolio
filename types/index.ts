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
  techStack: { label: string; color: string }[];
  thumbnail: string;
  appIcon?: string;
  visibility: boolean;
  overview: string;
  role: string;
  responsibilities: string[];
  challenges: ProjectChallenge[];
  outcomes: string[];
  screenshots: string[];
  github?: string;
  live?: string;
}

export interface Skill {
  name: string;
  icon: string;
  customIcon?: string; // Optional path to uploaded custom icon
}

export interface SkillCategory {
  name: string;
  skills: Skill[];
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
  visibility: boolean;
}

export interface Section {
  id: string;
  name: string;
}
