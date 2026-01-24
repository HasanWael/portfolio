"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import {
    ArrowLeft,
    ChevronLeft,
    ChevronRight,
    ExternalLink,
    Github,
    Share2,
    Lightbulb,
    Target,
    CheckCircle2,
    X,
} from "lucide-react";
import { Project } from "@/types";


interface ProjectPageClientProps {
    project: Project;
}

export default function ProjectPageClient({ project }: ProjectPageClientProps) {
    const [activeDot, setActiveDot] = useState(0);
    const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);
    const [showShareToast, setShowShareToast] = useState(false);
    const scrollContainerRef = useRef<HTMLDivElement>(null);

    const screenshots = project.screenshots.length > 0
        ? project.screenshots
        : ["/placeholder-screenshot.png", "/placeholder-screenshot.png", "/placeholder-screenshot.png"];

    const handleScroll = () => {
        if (scrollContainerRef.current) {
            const { scrollLeft, clientWidth } = scrollContainerRef.current;
            const index = Math.round(scrollLeft / (clientWidth * 0.8));
            setActiveDot(index);
        }
    };

    const scroll = (direction: 'left' | 'right') => {
        if (scrollContainerRef.current) {
            const { scrollLeft, clientWidth } = scrollContainerRef.current;
            const scrollAmount = clientWidth * 0.8;
            const scrollTo = direction === 'left' ? scrollLeft - scrollAmount : scrollLeft + scrollAmount;
            scrollContainerRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
        }
    };

    const nextImage = () => {
        setSelectedImageIndex((prev) => (prev !== null ? (prev + 1) % screenshots.length : null));
    };

    const prevImage = () => {
        setSelectedImageIndex((prev) => (prev !== null ? (prev - 1 + screenshots.length) % screenshots.length : null));
    };

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (selectedImageIndex === null) return;
            if (e.key === "Escape") setSelectedImageIndex(null);
            if (e.key === "ArrowRight") nextImage();
            if (e.key === "ArrowLeft") prevImage();
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [selectedImageIndex]);

    const handleShare = async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            setShowShareToast(true);
            setTimeout(() => setShowShareToast(false), 2000);
        } catch {
            console.error("Failed to copy URL");
        }
    };

    // Tech colors are now managed via CMS
    // Legacy support handled in render

    return (
        <div className="min-h-screen bg-background transition-colors duration-300">
            {/* Share Toast */}
            <AnimatePresence>
                {showShareToast && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-foreground text-background px-4 py-2 rounded-lg shadow-lg text-sm"
                    >
                        Link copied to clipboard!
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Back Button */}
            <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="fixed top-6 left-6 z-50"
            >
                <Link
                    href="/#projects"
                    className="flex items-center gap-2 bg-surface/80 backdrop-blur-md border border-border rounded-full px-4 py-2 text-sm text-text-secondary hover:text-foreground hover:border-accent transition-all shadow-md"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Projects
                </Link>
            </motion.div>

            <div className="container mx-auto px-section-x pt-24 pb-16">
                {/* Header Section - Play Store Style */}
                <motion.header
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-8 mb-12"
                >
                    {/* Left: Icon + Title + Tech Stack */}
                    <div className="flex items-start gap-6">
                        {/* App Icon */}
                        <div className="w-20 h-20 lg:w-24 lg:h-24 rounded-2xl overflow-hidden flex-shrink-0">
                            {project.appIcon ? (
                                <img
                                    src={project.appIcon}
                                    alt={`${project.title} icon`}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full bg-gradient-to-br from-accent to-accent-light flex items-center justify-center">
                                    <span className="text-white text-3xl lg:text-4xl font-bold">
                                        {project.title.charAt(0)}
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* Title & Meta */}
                        <div>
                            <h1
                                className="text-3xl lg:text-4xl font-bold text-foreground mb-2"
                                style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
                            >
                                {project.title}
                            </h1>
                            <p className="text-text-secondary mb-3">{project.shortDescription}</p>

                            {/* Tech Stack Badges */}
                            <div className="flex flex-wrap gap-2">
                                {project.techStack.map((tech, idx) => {
                                    const label = typeof tech === 'string' ? tech : tech.label;
                                    const color = typeof tech === 'string' ? '#3B82F6' : tech.color;
                                    return (
                                        <span
                                            key={idx}
                                            className="text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md shadow-sm"
                                            style={{ backgroundColor: color }}
                                        >
                                            {label}
                                        </span>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Right: CTA Buttons - Play Store Style */}
                    <div className="flex items-center gap-3 flex-shrink-0">
                        {/* Primary CTA */}
                        <motion.a
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            href={project.live || "#"}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-accent hover:bg-accent-hover text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2 shadow-md shadow-accent/20"
                        >
                            <ExternalLink className="w-4 h-4" />
                            View Demo
                        </motion.a>

                        {/* GitHub Button */}
                        <motion.a
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            href={project.github || "#"}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-foreground text-background hover:opacity-90 px-6 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2 shadow-sm"
                        >
                            <Github className="w-4 h-4" />
                            GitHub
                        </motion.a>

                        {/* Share Button */}
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleShare}
                            className="w-12 h-12 rounded-lg border border-border hover:border-accent text-text-secondary hover:text-accent flex items-center justify-center transition-colors bg-surface/50"
                            aria-label="Share project"
                        >
                            <Share2 className="w-5 h-5" />
                        </motion.button>
                    </div>
                </motion.header>

                {/* Screenshot Gallery - Play Store Style */}
                <motion.section
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                    className="mb-16 relative"
                >
                    <div className="flex items-center gap-4">
                        {/* Navigation Buttons - Outside */}
                        <button
                            onClick={() => scroll('left')}
                            className="flex-shrink-0 w-12 h-12 rounded-full bg-background shadow-lg items-center justify-center text-text-secondary hover:text-accent border border-border transition-all hidden md:flex"
                            aria-label="Scroll left"
                        >
                            <ChevronLeft className="w-6 h-6" />
                        </button>

                        {/* Scroll Container */}
                        <div
                            ref={scrollContainerRef}
                            onScroll={handleScroll}
                            className="flex-grow flex gap-4 overflow-x-auto pb-6 no-scrollbar snap-x snap-mandatory scroll-smooth"
                        >
                            {screenshots.map((shot, index) => (
                                <button
                                    key={index}
                                    onClick={() => setSelectedImageIndex(index)}
                                    className="flex-shrink-0 w-48 md:w-56 aspect-[9/16] relative rounded-2xl overflow-hidden bg-surface-elevated snap-start border border-border/50 shadow-sm group/shot cursor-zoom-in transition-transform duration-300 hover:border-accent/40"
                                >
                                    {shot !== "/placeholder-screenshot.png" ? (
                                        <div className="w-full h-full bg-black/5 flex items-center justify-center">
                                            <Image
                                                src={shot}
                                                alt={`${project.title} screenshot ${index + 1}`}
                                                fill
                                                className="object-contain p-1"
                                                sizes="(max-width: 768px) 192px, 224px"
                                                priority={index < 4}
                                            />
                                        </div>
                                    ) : (
                                        <div className="w-full h-full flex flex-col items-center justify-center">
                                            <span className="text-4xl mb-4">📱</span>
                                            <span className="text-text-secondary text-sm">Screen {index + 1}</span>
                                        </div>
                                    )}
                                </button>
                            ))}
                        </div>

                        <button
                            onClick={() => scroll('right')}
                            className="flex-shrink-0 w-12 h-12 rounded-full bg-background shadow-lg items-center justify-center text-text-secondary hover:text-accent border border-border transition-all hidden md:flex"
                            aria-label="Scroll right"
                        >
                            <ChevronRight className="w-6 h-6" />
                        </button>
                    </div>

                    {/* Mobile Hint - Indicators */}
                    <div className="md:hidden flex justify-center mt-2">
                        <div className="flex gap-2">
                            {screenshots.map((_, i) => (
                                <div
                                    key={i}
                                    className={`h-1.5 rounded-full transition-all duration-300 ${i === activeDot ? "w-6 bg-accent" : "w-1.5 bg-border"
                                        }`}
                                />
                            ))}
                        </div>
                    </div>
                </motion.section>

                {/* Lightbox Modal */}
                <AnimatePresence>
                    {selectedImageIndex !== null && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-xl flex items-center justify-center p-4 md:p-8"
                            onClick={() => setSelectedImageIndex(null)}
                        >
                            {/* Close Button */}
                            <motion.button
                                initial={{ opacity: 0, y: -20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="absolute top-6 right-6 z-[110] w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center backdrop-blur-md transition-colors"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedImageIndex(null);
                                }}
                            >
                                <X className="w-6 h-6" />
                            </motion.button>

                            {/* Navigation Arrows */}
                            <motion.button
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 z-[110] w-14 h-14 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center backdrop-blur-md transition-colors group"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    prevImage();
                                }}
                            >
                                <ChevronLeft className="w-8 h-8 group-hover:-translate-x-0.5 transition-transform" />
                            </motion.button>

                            <motion.button
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 z-[110] w-14 h-14 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center backdrop-blur-md transition-colors group"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    nextImage();
                                }}
                            >
                                <ChevronRight className="w-8 h-8 group-hover:translate-x-0.5 transition-transform" />
                            </motion.button>

                            {/* Image Container */}
                            <motion.div
                                initial={{ scale: 0.9, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.9, opacity: 0 }}
                                transition={{ type: "spring", damping: 25, stiffness: 300 }}
                                className="relative w-full h-full max-w-5xl flex items-center justify-center"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <div className="relative w-full h-full">
                                    <Image
                                        src={screenshots[selectedImageIndex]}
                                        alt={`Full view ${selectedImageIndex + 1}`}
                                        fill
                                        className="object-contain"
                                        priority
                                        quality={100}
                                    />
                                </div>
                            </motion.div>

                            {/* Info Overlay */}
                            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/60 text-sm font-medium">
                                {selectedImageIndex + 1} / {screenshots.length}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Content Grid: About + Challenges */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16"
                >
                    {/* About Section */}
                    <div className="bg-surface border border-border/50 rounded-2xl p-8">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                                <Lightbulb className="w-5 h-5 text-accent" />
                            </div>
                            <h2 className="text-xl font-semibold text-foreground">About</h2>
                        </div>

                        <p className="text-text-secondary leading-relaxed mb-6">
                            {project.overview}
                        </p>

                        {/* Role & Responsibilities */}
                        <div className="mb-6">
                            <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wide mb-3">
                                My Role
                            </h3>
                            <p className="text-foreground font-medium mb-3">{project.role}</p>
                            <ul className="space-y-2">
                                {project.responsibilities.map((responsibility, index) => (
                                    <li key={index} className="flex items-start gap-2 text-text-secondary">
                                        <CheckCircle2 className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                                        <span>{responsibility}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    {/* Challenges & Outcomes Section */}
                    <div className="space-y-6">
                        {/* Challenges */}
                        {project.challenges.length > 0 && (
                            <div className="bg-surface border border-border/50 rounded-2xl p-8">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-10 h-10 rounded-full bg-orange-100/10 flex items-center justify-center">
                                        <Target className="w-5 h-5 text-orange-500" />
                                    </div>
                                    <h2 className="text-xl font-semibold text-foreground">
                                        Challenges & Solutions
                                    </h2>
                                </div>

                                <div className="space-y-4">
                                    {project.challenges.map((challenge, index) => (
                                        <div
                                            key={index}
                                            className="bg-surface-elevated rounded-xl p-4 border border-border shadow-sm"
                                        >
                                            <h3 className="font-semibold text-foreground mb-2">
                                                {challenge.title}
                                            </h3>
                                            <p className="text-sm text-text-secondary mb-2">
                                                {challenge.description}
                                            </p>
                                            <div className="flex items-start gap-2 text-sm">
                                                <span className="text-accent font-medium">Solution:</span>
                                                <span className="text-text-secondary">{challenge.solution}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Outcomes */}
                        <div className="bg-gradient-to-br from-accent to-accent-light rounded-2xl p-8 text-white">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                                    <CheckCircle2 className="w-5 h-5 text-white" />
                                </div>
                                <h2 className="text-xl font-semibold">Outcomes</h2>
                            </div>

                            <ul className="space-y-3">
                                {project.outcomes.map((outcome, index) => (
                                    <li key={index} className="flex items-center gap-3">
                                        <span className="w-2 h-2 rounded-full bg-white flex-shrink-0" />
                                        <span className="text-white/90">{outcome}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </motion.div>

                {/* Back to Projects CTA */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                    className="text-center"
                >
                    <Link
                        href="/#projects"
                        className="inline-flex items-center gap-2 text-accent hover:text-accent-hover font-medium transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        View All Projects
                    </Link>
                </motion.div>
            </div>
        </div>
    );
}
