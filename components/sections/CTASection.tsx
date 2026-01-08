"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Copy, Check, Mail, Github, Linkedin, Twitter } from "lucide-react";

export default function CTASection() {
    const [copied, setCopied] = useState(false);
    const email = "hasan@example.com"; // Replace with actual email if known, using placeholder for now

    const handleCopyEmail = () => {
        navigator.clipboard.writeText(email);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const socialLinks = [
        { name: "GitHub", icon: <Github className="w-5 h-5" />, url: "https://github.com" },
        { name: "LinkedIn", icon: <Linkedin className="w-5 h-5" />, url: "https://linkedin.com" },
        // Add more if needed
    ];

    return (
        <section
            id="contact" // Changed ID to contact to match navbar link usually
            className="section-snap flex items-center justify-center bg-white min-h-[60vh] py-20"
        >
            <div className="container mx-auto px-section-x text-center">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="max-w-3xl mx-auto"
                >
                    <h2
                        className="text-4xl md:text-5xl lg:text-6xl font-bold text-near-black mb-6 leading-tight"
                        style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
                    >
                        Let&apos;s build something <br />
                        <span className="text-accent">amazing together.</span>
                    </h2>

                    <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
                        I&apos;m currently available for freelance projects and open to new opportunities.
                        If you have a project that needs some creative touch, I&apos;d love to hear about it.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        {/* Copy Email Button */}
                        <div className="relative">
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={handleCopyEmail}
                                className="flex items-center gap-3 bg-near-black text-white px-8 py-4 rounded-full font-semibold text-lg hover:bg-accent transition-colors duration-300 shadow-lg hover:shadow-xl"
                            >
                                {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                                {copied ? "Email Copied!" : "Copy Email"}
                            </motion.button>

                            {/* Floating Email Address Helper (Optional, or just tooltip) */}
                            <AnimatePresence>
                                {copied && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 10 }}
                                        className="absolute left-1/2 -translate-x-1/2 -bottom-10 text-sm text-accent font-medium whitespace-nowrap"
                                    >
                                        {email}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Social Icons */}
                        <div className="flex items-center gap-2 mt-4 sm:mt-0 sm:ml-4">
                            {socialLinks.map((link) => (
                                <motion.a
                                    key={link.name}
                                    href={link.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    whileHover={{ scale: 1.1, rotate: 5 }}
                                    whileTap={{ scale: 0.9 }}
                                    className="w-12 h-12 flex items-center justify-center rounded-full bg-gray-100 text-near-black hover:bg-white hover:text-accent hover:shadow-md transition-all duration-300 border border-transparent hover:border-gray-100"
                                    aria-label={link.name}
                                >
                                    {link.icon}
                                </motion.a>
                            ))}
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
