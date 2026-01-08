"use client";

import { motion } from "framer-motion";
import Image from "next/image";

export default function HeroSection() {
    return (
        <section
            id="hero"
            className="section-snap relative flex items-center justify-center bg-white min-h-screen overflow-hidden"
        >
            {/* Background subtle pattern */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#f0f0f0_1px,transparent_1px),linear-gradient(to_bottom,#f0f0f0_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-30" />

            <div className="container mx-auto px-section-x py-section-y relative z-10">
                <div className="flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-20">
                    {/* Left Content */}
                    <motion.div
                        initial={{ opacity: 0, x: -40 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1], delay: 0.4 }}
                        className="flex-1 max-w-xl"
                    >
                        {/* Logo */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.2 }}
                            className="mb-8"
                        >
                            <h2 className="text-3xl font-bold tracking-tight text-near-black" style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}>
                                HSN
                                <span className="text-accent">.</span>
                            </h2>
                        </motion.div>

                        {/* Headline */}
                        <h1 className="text-hero font-bold text-near-black leading-tight mb-6">
                            Hi, my
                            <br />
                            name is{" "}
                            <span className="relative">
                                Hasan
                                <motion.span
                                    initial={{ scaleX: 0 }}
                                    animate={{ scaleX: 1 }}
                                    transition={{ duration: 0.6, delay: 1 }}
                                    className="absolute -bottom-2 left-0 w-full h-3 bg-accent/20 -z-10 origin-left"
                                />
                            </span>
                            .
                        </h1>

                        {/* Role Descriptor */}
                        <p className="text-body text-gray-600 leading-relaxed mb-8">
                            I&apos;m a{" "}
                            <span className="font-semibold text-near-black">
                                Flutter Developer & UI/UX Engineer
                            </span>{" "}
                            who builds beautiful, functional mobile experiences with
                            intentional design thinking.
                        </p>

                        {/* CTA Buttons */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.8 }}
                            className="flex flex-wrap gap-4"
                        >
                            <a
                                href="#projects"
                                className="bg-accent hover:bg-accent-hover text-white px-8 py-4 rounded-lg font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
                            >
                                View My Work
                            </a>
                            <a
                                href="#cta"
                                className="border-2 border-near-black text-near-black hover:bg-near-black hover:text-white px-8 py-4 rounded-lg font-semibold transition-all duration-200"
                            >
                                Get in Touch
                            </a>
                        </motion.div>
                    </motion.div>

                    {/* Right Content - Avatar */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1], delay: 0.6 }}
                        className="flex-1 flex justify-center lg:justify-end lg:pr-48"
                    >
                        <div className="relative">
                            {/* Background accent shape */}
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 0.6, delay: 0.8 }}
                                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-24 bg-accent/10 -z-10"
                            />

                            {/* Avatar Image */}
                            <div className="relative w-72 h-72 md:w-96 md:h-96">
                                <Image
                                    src="/avatar.png"
                                    alt="Hasan - Flutter Developer & UI/UX Engineer"
                                    fill
                                    className="object-contain"
                                    priority
                                    sizes="(max-width: 768px) 288px, 384px"
                                />
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* Scroll Indicator Text */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6, delay: 1.2 }}
                    className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
                >
                    <span className="text-xs text-gray-400 tracking-widest uppercase">
                        Scroll
                    </span>
                    <motion.div
                        animate={{ y: [0, 8, 0] }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                        className="w-px h-8 bg-gray-300"
                    />
                </motion.div>
            </div>
        </section>
    );
}
