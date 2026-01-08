"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";

import ResumeButton from "./ResumeButton";

/* Navigation Items */
const navItems = [
    { name: "home", href: "#hero" }, // or "/"
    { name: "projects", href: "#projects" },
    { name: "skills", href: "#skills" },
    { name: "case studies", href: "#case-studies" },
    { name: "contact", href: "#contact" },
];

export default function Navbar() {
    const scrollToSection = (
        e: React.MouseEvent<HTMLAnchorElement>,
        href: string
    ) => {
        e.preventDefault();
        const element = document.querySelector(href);
        if (element) {
            element.scrollIntoView({ behavior: "smooth" });
        }
    };

    return (
        <motion.nav
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1], delay: 0.2 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 hidden md:flex items-stretch gap-4"
        >
            <div className="flex items-center gap-8 bg-white/90 backdrop-blur-md border border-gray-200 rounded-full px-6 py-3 shadow-md whitespace-nowrap min-w-max">
                {/* Logo & Avatar Section */}
                <Link
                    href="#hero"
                    onClick={(e) => scrollToSection(e, "#hero")}
                    className="flex items-center gap-3 group"
                >
                    <div className="relative w-8 h-8 rounded-full overflow-hidden border border-gray-200">
                        <Image
                            src="/avatar.png"
                            alt="Hasan avatar"
                            fill
                            className="object-cover"
                            sizes="32px"
                        />
                    </div>
                    <span className="text-sm text-gray-600 group-hover:text-near-black transition-colors">
                        Glad you&apos;re here
                    </span>
                </Link>

                {/* Divider */}
                <div className="h-6 w-px bg-gray-200" />

                {/* Navigation Links */}
                <ul className="flex items-center gap-6">
                    {navItems.map((link) => (
                        <li key={link.name}>
                            <Link
                                href={link.href}
                                onClick={(e) => scrollToSection(e, link.href)}
                                className="text-sm text-gray-600 hover:text-accent transition-colors duration-200 relative group"
                            >
                                {link.name}
                                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-accent transition-all duration-200 group-hover:w-full" />
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>

            {/* Split Resume Button */}
            <ResumeButton />
        </motion.nav>
    );
}
