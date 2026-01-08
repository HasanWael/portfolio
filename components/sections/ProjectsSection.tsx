"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Github, ExternalLink } from "lucide-react";
import projectsData from "@/content/projects.json";
import { Project } from "@/types";

const projects: Project[] = projectsData;

export default function ProjectsSection() {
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
            className="section-snap flex items-center bg-off-white min-h-screen py-20"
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
                    <h2 className="text-section-title font-semibold text-near-black text-center">
                        Featured Projects
                    </h2>
                    <p className="text-body text-gray-600 mt-4 text-center">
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
                                    : "border-gray-300 text-gray-300 cursor-not-allowed"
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
                                className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200 ${canGoNext
                                    ? "bg-accent text-white hover:bg-accent-hover"
                                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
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
                                        : "bg-gray-300 hover:bg-gray-400"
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
    const techColors: Record<string, string> = {
        flutter: "bg-blue-500",
        dart: "bg-blue-400",
        firebase: "bg-orange-500",
        react: "bg-cyan-500",
        typescript: "bg-blue-600",
        "node.js": "bg-green-600",
        riverpod: "bg-purple-500",
        bloc: "bg-purple-600",
        "rest api": "bg-gray-600",
        next: "bg-black",
        tailwind: "bg-teal-500",
    };

    const getTechColor = (tech: string): string => {
        const key = tech.toLowerCase();
        return techColors[key] || "bg-accent";
    };

    return (
        <motion.article
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="group"
        >
            <div className="bg-white rounded-2xl p-6 h-full flex flex-col border border-gray-100 transition-all duration-300 hover:border-accent/30 hover:shadow-xl hover:-translate-y-2">
                {/* Project Title */}
                <h3 className="text-xl font-semibold text-near-black mb-3 group-hover:text-accent transition-colors duration-200">
                    {project.title}
                </h3>

                {/* Tech Stack Badges */}
                <div className="flex flex-wrap gap-2 mb-4">
                    {project.techStack.slice(0, 4).map((tech) => (
                        <span
                            key={tech}
                            className={`${getTechColor(tech)} text-white text-xs font-medium px-3 py-1 rounded-full`}
                        >
                            {tech}
                        </span>
                    ))}
                </div>

                {/* Thumbnail with Device Frame */}
                <div className="relative flex-1 min-h-[200px] mb-4 rounded-xl overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200">
                    <div className="absolute inset-0 flex items-center justify-center">
                        {/* Device Frame */}
                        <div className="relative w-full h-full p-4">
                            <div className="relative w-full h-full rounded-lg overflow-hidden bg-gray-800 shadow-lg transform group-hover:scale-105 transition-transform duration-500">
                                {/* Screen Content */}
                                <div className="absolute inset-1 rounded-md overflow-hidden bg-gray-900">
                                    {project.thumbnail ? (
                                        <Image
                                            src={project.thumbnail}
                                            alt={`${project.title} preview`}
                                            fill
                                            className="object-cover"
                                            sizes="(max-width: 768px) 100vw, 33vw"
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

                {/* Project Links */}
                <div className="flex items-center gap-4 pt-2 border-t border-gray-100">
                    <a
                        href="#"
                        className="flex items-center gap-2 text-sm text-gray-600 hover:text-accent transition-colors duration-200 group/link"
                    >
                        <Github className="w-4 h-4" />
                        <span>Github</span>
                        <motion.span
                            initial={{ x: 0 }}
                            whileHover={{ x: 2 }}
                            className="opacity-0 group-hover/link:opacity-100 transition-opacity"
                        >
                            →
                        </motion.span>
                    </a>
                    <a
                        href={`/projects/${project.slug}`}
                        className="flex items-center gap-2 text-sm text-gray-600 hover:text-accent transition-colors duration-200 group/link"
                    >
                        <ExternalLink className="w-4 h-4" />
                        <span>View</span>
                        <motion.span
                            initial={{ x: 0 }}
                            className="opacity-0 group-hover/link:opacity-100 transition-opacity"
                        >
                            →
                        </motion.span>
                    </a>
                </div>
            </div>
        </motion.article>
    );
}
