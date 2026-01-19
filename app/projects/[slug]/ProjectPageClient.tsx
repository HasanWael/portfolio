"use client";

import { useState } from "react";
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
} from "lucide-react";
import { Project } from "@/types";

interface ProjectPageClientProps {
    project: Project;
}

export default function ProjectPageClient({ project }: ProjectPageClientProps) {
    const [currentScreenshot, setCurrentScreenshot] = useState(0);
    const [showShareToast, setShowShareToast] = useState(false);

    const screenshots = project.screenshots.length > 0
        ? project.screenshots
        : ["/placeholder-screenshot.png", "/placeholder-screenshot.png", "/placeholder-screenshot.png"];

    const nextScreenshot = () => {
        setCurrentScreenshot((prev) => (prev + 1) % screenshots.length);
    };

    const prevScreenshot = () => {
        setCurrentScreenshot((prev) => (prev - 1 + screenshots.length) % screenshots.length);
    };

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
        <div className="min-h-screen bg-white">
            {/* Share Toast */}
            <AnimatePresence>
                {showShareToast && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-near-black text-white px-4 py-2 rounded-lg shadow-lg text-sm"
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
                    className="flex items-center gap-2 bg-white/90 backdrop-blur-md border border-gray-200 rounded-full px-4 py-2 text-sm text-gray-600 hover:text-near-black hover:border-gray-300 transition-all shadow-md"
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
                        <div className="w-20 h-20 lg:w-24 lg:h-24 rounded-2xl overflow-hidden shadow-lg flex-shrink-0">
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
                                className="text-3xl lg:text-4xl font-bold text-near-black mb-2"
                                style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
                            >
                                {project.title}
                            </h1>
                            <p className="text-gray-600 mb-3">{project.shortDescription}</p>

                            {/* Tech Stack Badges */}
                            <div className="flex flex-wrap gap-2">
                                {project.techStack.map((tech, idx) => {
                                    const label = typeof tech === 'string' ? tech : tech.label;
                                    const color = typeof tech === 'string' ? '#3B82F6' : tech.color;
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
                        </div>
                    </div>

                    {/* Right: CTA Buttons - Play Store Style */}
                    <div className="flex items-center gap-3 flex-shrink-0">
                        {/* Primary CTA */}
                        <motion.a
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            href="#"
                            className="bg-accent hover:bg-accent-hover text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2"
                        >
                            <ExternalLink className="w-4 h-4" />
                            View Demo
                        </motion.a>

                        {/* GitHub Button */}
                        <motion.a
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            href="#"
                            className="bg-near-black hover:bg-black text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2"
                        >
                            <Github className="w-4 h-4" />
                            GitHub
                        </motion.a>

                        {/* Share Button */}
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleShare}
                            className="w-12 h-12 rounded-lg border-2 border-gray-200 hover:border-accent text-gray-600 hover:text-accent flex items-center justify-center transition-colors"
                            aria-label="Share project"
                        >
                            <Share2 className="w-5 h-5" />
                        </motion.button>
                    </div>
                </motion.header>

                {/* Screenshot Gallery - Chrome Store Style */}
                <motion.section
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                    className="mb-16"
                >
                    {/* Main Screenshot Carousel */}
                    <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-accent/10 to-accent-light/10 mb-4">
                        <div className="flex items-center justify-center p-8 min-h-[400px] lg:min-h-[500px]">
                            {/* Navigation Arrows */}
                            <button
                                onClick={prevScreenshot}
                                className="absolute left-4 z-10 w-10 h-10 rounded-full bg-white/90 shadow-lg flex items-center justify-center text-gray-600 hover:text-near-black transition-colors"
                                aria-label="Previous screenshot"
                            >
                                <ChevronLeft className="w-5 h-5" />
                            </button>

                            {/* Screenshot Display */}
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={currentScreenshot}
                                    initial={{ opacity: 0, x: 50 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -50 }}
                                    transition={{ duration: 0.3 }}
                                    className="relative w-full max-w-4xl aspect-video rounded-xl overflow-hidden bg-gray-800 shadow-2xl"
                                >
                                    {/* Device Frame Effect */}
                                    <div className="absolute inset-0 bg-gradient-to-b from-gray-700 to-gray-900 p-1 rounded-xl">
                                        <div className="w-full h-full bg-gray-100 rounded-lg flex items-center justify-center">
                                            {screenshots[currentScreenshot] !== "/placeholder-screenshot.png" ? (
                                                <Image
                                                    src={screenshots[currentScreenshot]}
                                                    alt={`${project.title} screenshot ${currentScreenshot + 1}`}
                                                    fill
                                                    className="object-cover rounded-lg"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-gray-50 to-gray-200 rounded-lg">
                                                    <span className="text-6xl mb-4">📱</span>
                                                    <span className="text-gray-500 text-lg font-medium">
                                                        {project.title}
                                                    </span>
                                                    <span className="text-gray-400 text-sm mt-1">
                                                        Screenshot {currentScreenshot + 1}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </motion.div>
                            </AnimatePresence>

                            <button
                                onClick={nextScreenshot}
                                className="absolute right-4 z-10 w-10 h-10 rounded-full bg-white/90 shadow-lg flex items-center justify-center text-gray-600 hover:text-near-black transition-colors"
                                aria-label="Next screenshot"
                            >
                                <ChevronRight className="w-5 h-5" />
                            </button>
                        </div>
                    </div>

                    {/* Thumbnail Strip */}
                    <div className="flex justify-center gap-3">
                        {screenshots.map((_, index) => (
                            <button
                                key={index}
                                onClick={() => setCurrentScreenshot(index)}
                                className={`w-20 h-14 rounded-lg overflow-hidden border-2 transition-all ${index === currentScreenshot
                                    ? "border-accent shadow-md scale-105"
                                    : "border-gray-200 hover:border-gray-300 opacity-60 hover:opacity-100"
                                    }`}
                            >
                                <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                                    <span className="text-xs text-gray-500">{index + 1}</span>
                                </div>
                            </button>
                        ))}
                    </div>
                </motion.section>

                {/* Content Grid: About + Challenges */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16"
                >
                    {/* About Section */}
                    <div className="bg-off-white rounded-2xl p-8">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                                <Lightbulb className="w-5 h-5 text-accent" />
                            </div>
                            <h2 className="text-xl font-semibold text-near-black">About</h2>
                        </div>

                        <p className="text-gray-600 leading-relaxed mb-6">
                            {project.overview}
                        </p>

                        {/* Role & Responsibilities */}
                        <div className="mb-6">
                            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
                                My Role
                            </h3>
                            <p className="text-near-black font-medium mb-3">{project.role}</p>
                            <ul className="space-y-2">
                                {project.responsibilities.map((responsibility, index) => (
                                    <li key={index} className="flex items-start gap-2 text-gray-600">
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
                            <div className="bg-off-white rounded-2xl p-8">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                                        <Target className="w-5 h-5 text-orange-600" />
                                    </div>
                                    <h2 className="text-xl font-semibold text-near-black">
                                        Challenges & Solutions
                                    </h2>
                                </div>

                                <div className="space-y-4">
                                    {project.challenges.map((challenge, index) => (
                                        <div
                                            key={index}
                                            className="bg-white rounded-xl p-4 border border-gray-100"
                                        >
                                            <h3 className="font-semibold text-near-black mb-2">
                                                {challenge.title}
                                            </h3>
                                            <p className="text-sm text-gray-500 mb-2">
                                                {challenge.description}
                                            </p>
                                            <div className="flex items-start gap-2 text-sm">
                                                <span className="text-accent font-medium">Solution:</span>
                                                <span className="text-gray-600">{challenge.solution}</span>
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
