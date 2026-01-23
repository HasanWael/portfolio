"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Github, ExternalLink } from "lucide-react";
import { Project } from "@/types";

interface ProjectsSectionProps {
    projects: Project[];
}

export default function ProjectsSection({ projects }: ProjectsSectionProps) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const containerRef = useRef<HTMLDivElement>(null);

    const projectsPerView = 3;
    const totalSlides = Math.ceil(projects.length / projectsPerView);
    const canGoNext = currentIndex < totalSlides - 1;
    const canGoPrev = currentIndex > 0;

    const nextSlide = () => {
        if (canGoNext) {
            setCurrentIndex((prev) => prev + 1);
        }
    };

    const prevSlide = () => {
        if (canGoPrev) {
            setCurrentIndex((prev) => prev - 1);
        }
    };

    const visibleProjects = projects.slice(
        currentIndex * projectsPerView,
        (currentIndex + 1) * projectsPerView
    );

    return (
        <section
            id="projects"
            className="section-snap flex items-center bg-surface min-h-screen py-20"
        >
            <div className="container mx-auto px-section-x">
                {/* Section Header */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="mb-16"
                >
                    <h2
                        className="text-section-title font-bold text-foreground text-center mb-4"
                        style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
                    >
                        Featured Projects
                    </h2>
                    <p className="text-body text-text-secondary mt-4 text-center">
                        A selection of my recent work
                    </p>
                </motion.div>

                {/* Projects Carousel */}
                <div ref={containerRef} className="relative">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentIndex}
                            initial={{ opacity: 0, x: 50 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -50 }}
                            transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
                            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
                        >
                            {visibleProjects.map((project, index) => (
                                <ProjectCard
                                    key={project.id}
                                    project={project}
                                    index={index}
                                />
                            ))}
                        </motion.div>
                    </AnimatePresence>

                    {/* Navigation Arrows */}
                    {projects.length > projectsPerView && (
                        <div className="flex justify-end gap-3 mt-12">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={prevSlide}
                                disabled={!canGoPrev}
                                aria-label="Previous projects"
                                className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200 border-2 ${canGoPrev
                                    ? "border-accent text-accent hover:bg-accent hover:text-white"
                                    : "border-border text-border cursor-not-allowed"
                                    }`}
                            >
                                <ChevronLeft className="w-5 h-5" />
                            </motion.button>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={nextSlide}
                                disabled={!canGoNext}
                                aria-label="Next projects"
                                className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200 border-2 ${canGoNext
                                    ? "border-accent text-accent hover:bg-accent hover:text-white"
                                    : "border-border text-border cursor-not-allowed"
                                    }`}
                            >
                                <ChevronRight className="w-5 h-5" />
                            </motion.button>
                        </div>
                    )}

                    {/* Slide Indicators */}
                    {totalSlides > 1 && (
                        <div className="flex justify-center gap-2 mt-6">
                            {Array.from({ length: totalSlides }).map((_, i) => (
                                <button
                                    key={i}
                                    onClick={() => setCurrentIndex(i)}
                                    aria-label={`Go to slide ${i + 1}`}
                                    className={`w-2 h-2 rounded-full transition-all duration-300 ${i === currentIndex
                                        ? "bg-accent w-6"
                                        : "bg-border hover:bg-text-secondary/40"
                                        }`}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}

interface ProjectCardProps {
    project: Project;
    index: number;
}

function ProjectCard({ project, index }: ProjectCardProps) {


    return (
        <motion.article
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="group flex flex-col h-full"
        >
            <div className="bg-surface-elevated rounded-2xl p-6 h-full flex flex-col border border-border transition-all duration-300 hover:border-accent/30 hover:shadow-xl hover:-translate-y-2">
                {/* Project Title */}
                <h3 className="text-xl font-semibold text-foreground mb-3 group-hover:text-accent transition-colors duration-200">
                    {project.title}
                </h3>

                {/* Tech Stack Badges */}
                {project.techStack && project.techStack.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                        {project.techStack.slice(0, 4).map((tech, idx) => {
                            const label = typeof tech === 'string' ? tech : (tech?.label || '');
                            const color = typeof tech === 'string' ? '#3B82F6' : (tech?.color || '#3B82F6');
                            return (
                                <span
                                    key={idx}
                                    className="text-white text-xs font-medium px-3 py-1 rounded-full"
                                    style={{ backgroundColor: color }}
                                >
                                    {label}
                                </span>
                            );
                        })}
                    </div>
                )}

                {/* Thumbnail with Device Frame */}
                <div className="relative flex-1 min-h-[200px] mb-4 rounded-xl overflow-hidden bg-gradient-to-br from-surface to-border">
                    <div className="absolute inset-0 flex items-center justify-center">
                        {/* Device Frame */}
                        <div className="relative w-full h-full p-4">
                            <div className="relative w-full h-full rounded-lg overflow-hidden bg-gray-800 shadow-lg transform group-hover:scale-105 transition-transform duration-500">
                                {/* Screen Content */}
                                <div className="absolute inset-1 rounded-md overflow-hidden bg-gray-900">
                                    <div className="relative w-full h-full">
                                        {project.thumbnail ? (
                                            <Image
                                                src={project.thumbnail}
                                                alt={`${project.title} preview`}
                                                fill
                                                className="object-cover"
                                                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-gray-500">
                                                <span className="text-4xl font-bold opacity-20">
                                                    {project.title.charAt(0)}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Project Links - Updated Style */}
                <div className="flex flex-wrap items-center gap-3 mt-auto pt-4 border-t border-border">
                    <a
                        href={`/projects/${project.slug}`}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-foreground text-background rounded-lg text-sm font-semibold hover:bg-accent hover:text-white transition-colors duration-300 flex-1 justify-center"
                    >
                        <ExternalLink className="w-4 h-4" />
                        View Details
                    </a>
                    <a
                        href={project.github || "#"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300 border bg-background text-foreground border-border hover:border-accent flex-1 justify-center"
                    >
                        <Github className="w-4 h-4" />
                        Github
                    </a>
                </div>
            </div>
        </motion.article>
    );
}
