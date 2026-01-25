import { notFound } from "next/navigation";
import { Metadata } from "next";
import ProjectPageClient from "./ProjectPageClient";
import { getProjects, getProjectBySlug } from "@/app/admin/actions";
import { Project } from "@/types";
export const revalidate = 3600; // Increase revalidation time, rely on on-demand revalidation

interface PageProps {
    params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
    const projects = await getProjects();
    return projects.map((project) => ({
        slug: project.slug,
    }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { slug } = await params;
    const project = await getProjectBySlug(slug);

    if (!project) {
        return {
            title: "Project Not Found",
        };
    }

    return {
        title: `${project.title} | Portfolio`,
        description: project.shortDescription,
        openGraph: {
            title: project.title,
            description: project.shortDescription,
            type: "website",
        },
    };
}

export default async function ProjectPage({ params }: PageProps) {
    const { slug } = await params;
    const project = await getProjectBySlug(slug);

    if (!project) {
        notFound();
    }

    return <ProjectPageClient project={project} />;
}
