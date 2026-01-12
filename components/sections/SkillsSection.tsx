"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import skillsData from "@/content/skills.json";

// Image-based icons (with grayscale to color on hover)
const ImageIcons: Record<string, string> = {
    flutter: "/icons/flutter.png",
    dart: "/icons/dart.png",
    firebase: "/icons/firebase.png",
    mysql: "/icons/mysql.png",
};

// Skill icons as SVG components for clean rendering
const SkillIcons: Record<string, React.ReactNode> = {
    git: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8">
            <path d="M23.546 10.93L13.067.452a1.55 1.55 0 0 0-2.188 0L8.708 2.627l2.76 2.76a1.838 1.838 0 0 1 2.327 2.341l2.658 2.66a1.838 1.838 0 0 1 1.9 3.039 1.837 1.837 0 0 1-2.6 0 1.846 1.846 0 0 1-.404-1.996L12.86 8.955v6.525a1.844 1.844 0 0 1 .5.273 1.84 1.84 0 0 1 0 2.6 1.84 1.84 0 0 1-2.6 0 1.84 1.84 0 0 1 0-2.6c.182-.18.387-.316.605-.406V8.835a1.834 1.834 0 0 1-.996-2.41L7.636 3.7.45 10.881a1.55 1.55 0 0 0 0 2.188l10.48 10.477a1.55 1.55 0 0 0 2.186 0l10.43-10.43a1.55 1.55 0 0 0 0-2.187" />
        </svg>
    ),
    github: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8">
            <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
        </svg>
    ),
    java: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8">
            <path d="M8.851 18.56s-.917.534.653.714c1.902.218 2.874.187 4.969-.211 0 0 .552.346 1.321.646-4.699 2.013-10.633-.118-6.943-1.149M8.276 15.933s-1.028.761.542.924c2.032.209 3.636.227 6.413-.308 0 0 .384.389.987.602-5.679 1.661-12.007.13-7.942-1.218M13.116 11.475c1.158 1.333-.304 2.533-.304 2.533s2.939-1.518 1.589-3.418c-1.261-1.772-2.228-2.652 3.007-5.688 0-.001-8.216 2.051-4.292 6.573M19.33 20.504s.679.559-.747.991c-2.712.822-11.288 1.069-13.669.033-.856-.373.75-.89 1.254-.998.527-.114.828-.093.828-.093-.953-.671-6.156 1.317-2.643 1.887 9.58 1.553 17.462-.7 14.977-1.82M9.292 13.21s-4.362 1.036-1.544 1.412c1.189.159 3.561.123 5.77-.062 1.806-.152 3.618-.477 3.618-.477s-.637.272-1.098.587c-4.429 1.165-12.986.623-10.522-.568 2.082-1.006 3.776-.892 3.776-.892M17.116 17.584c4.503-2.34 2.421-4.589.968-4.285-.355.074-.515.138-.515.138s.132-.207.385-.297c2.875-1.011 5.086 2.981-.928 4.562 0-.001.07-.062.09-.118M14.401 0s2.494 2.494-2.365 6.33c-3.896 3.077-.888 4.832-.001 6.836-2.274-2.053-3.943-3.858-2.824-5.539 1.644-2.469 6.197-3.665 5.19-7.627M9.734 23.924c4.322.277 10.959-.154 11.116-2.198 0 0-.302.775-3.572 1.391-3.688.694-8.239.613-10.937.168 0-.001.553.457 3.393.639" />
        </svg>
    ),
    python: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8">
            <path d="M14.25.18l.9.2.73.26.59.3.45.32.34.34.25.34.16.33.1.3.04.26.02.2-.01.13V8.5l-.05.63-.13.55-.21.46-.26.38-.3.31-.33.25-.35.19-.35.14-.33.1-.3.07-.26.04-.21.02H8.77l-.69.05-.59.14-.5.22-.41.27-.33.32-.27.35-.2.36-.15.37-.1.35-.07.32-.04.27-.02.21v3.06H3.17l-.21-.03-.28-.07-.32-.12-.35-.18-.36-.26-.36-.36-.35-.46-.32-.59-.28-.73-.21-.88-.14-1.05-.05-1.23.06-1.22.16-1.04.24-.87.32-.71.36-.57.4-.44.42-.33.42-.24.4-.16.36-.1.32-.05.24-.01h.16l.06.01h8.16v-.83H6.18l-.01-2.75-.02-.37.05-.34.11-.31.17-.28.25-.26.31-.23.38-.2.44-.18.51-.15.58-.12.64-.1.71-.06.77-.04.84-.02 1.27.05zm-6.3 1.98l-.23.33-.08.41.08.41.23.34.33.22.41.09.41-.09.33-.22.23-.34.08-.41-.08-.41-.23-.33-.33-.22-.41-.09-.41.09zm13.09 3.95l.28.06.32.12.35.18.36.27.36.35.35.47.32.59.28.73.21.88.14 1.04.05 1.23-.06 1.23-.16 1.04-.24.86-.32.71-.36.57-.4.45-.42.33-.42.24-.4.16-.36.09-.32.05-.24.02-.16-.01h-8.22v.82h5.84l.01 2.76.02.36-.05.34-.11.31-.17.29-.25.25-.31.24-.38.2-.44.17-.51.15-.58.13-.64.09-.71.07-.77.04-.84.01-1.27-.04-1.07-.14-.9-.2-.73-.25-.59-.3-.45-.33-.34-.34-.25-.34-.16-.33-.1-.3-.04-.25-.02-.2.01-.13v-5.34l.05-.64.13-.54.21-.46.26-.38.3-.32.33-.24.35-.2.35-.14.33-.1.3-.06.26-.04.21-.02.13-.01h5.84l.69-.05.59-.14.5-.21.41-.28.33-.32.27-.35.2-.36.15-.36.1-.35.07-.32.04-.28.02-.21V6.07h2.09l.14.01zm-6.47 14.25l-.23.33-.08.41.08.41.23.33.33.23.41.08.41-.08.33-.23.23-.33.08-.41-.08-.41-.23-.33-.33-.23-.41-.08-.41.08z" />
        </svg>
    ),

    database: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
            <ellipse cx="12" cy="5" rx="9" ry="3" />
            <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
            <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
        </svg>
    ),
    figma: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8">
            <path d="M15.852 8.981h-4.588V0h4.588c2.476 0 4.49 2.014 4.49 4.49s-2.014 4.491-4.49 4.491zM12.735 7.51h3.117c1.665 0 3.019-1.355 3.019-3.019s-1.355-3.019-3.019-3.019h-3.117V7.51zm0 1.471H8.148c-2.476 0-4.49-2.014-4.49-4.49S5.672 0 8.148 0h4.588v8.981zm-4.587-7.51c-1.665 0-3.019 1.355-3.019 3.019s1.354 3.02 3.019 3.02h3.117V1.471H8.148zm4.587 15.019H8.148c-2.476 0-4.49-2.014-4.49-4.49s2.014-4.49 4.49-4.49h4.588v8.98zM8.148 8.981c-1.665 0-3.019 1.355-3.019 3.019s1.355 3.019 3.019 3.019h3.117V8.981H8.148zM8.172 24c-2.489 0-4.515-2.014-4.515-4.49s2.014-4.49 4.49-4.49h4.588v4.441c0 2.503-2.047 4.539-4.563 4.539zm-.024-7.51a3.023 3.023 0 0 0-3.019 3.019c0 1.665 1.365 3.019 3.044 3.019 1.705 0 3.093-1.376 3.093-3.068v-2.97H8.148zm7.704 0h-.098c-2.476 0-4.49-2.014-4.49-4.49s2.014-4.49 4.49-4.49h.098c2.476 0 4.49 2.014 4.49 4.49s-2.014 4.49-4.49 4.49zm-.097-7.509c-1.665 0-3.019 1.355-3.019 3.019s1.355 3.019 3.019 3.019h.098c1.665 0 3.019-1.355 3.019-3.019s-1.355-3.019-3.019-3.019h-.098z" />
        </svg>
    ),
    stitch: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
        </svg>
    ),
    behance: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8">
            <path d="M6.938 4.503c.702 0 1.34.06 1.92.188.577.13 1.07.33 1.485.603.412.27.728.62.95 1.05.22.43.33.94.33 1.54 0 .65-.155 1.19-.46 1.63-.305.44-.765.81-1.37 1.1.822.22 1.43.59 1.83 1.12.397.53.596 1.17.596 1.93 0 .66-.13 1.23-.398 1.71-.266.48-.635.86-1.1 1.14-.465.27-.995.47-1.598.59-.602.12-1.216.18-1.84.18H0v-13H6.938zm-.248 5.37c.55 0 1.002-.123 1.36-.37.355-.248.534-.63.534-1.15 0-.29-.06-.535-.18-.736-.117-.2-.277-.36-.48-.48-.202-.12-.436-.203-.702-.254-.267-.05-.546-.076-.84-.076H2.94v3.066h3.75zm.208 5.584c.32 0 .625-.035.914-.104.288-.07.543-.175.764-.314.22-.14.396-.32.532-.546.136-.227.203-.506.203-.84 0-.672-.2-1.15-.6-1.43-.403-.28-.95-.42-1.64-.42H2.94v3.653h3.998zm8.85-3.42c-.31-.44-.79-.66-1.45-.66-.37 0-.68.063-.93.19-.25.124-.45.287-.6.486-.15.2-.258.43-.323.69-.064.258-.103.522-.117.79h4.86c-.02-.72-.26-1.28-.57-1.72-.31-.44-.79-.66-1.45-.66zm-1.18 4.6c.23.2.58.3 1.07.3.35 0 .66-.08.92-.25.26-.17.43-.34.5-.52h2.08c-.32.92-.8 1.58-1.44 1.96-.64.38-1.42.57-2.34.57-.63 0-1.2-.1-1.71-.28-.51-.19-.95-.46-1.31-.81-.37-.35-.65-.78-.85-1.28-.2-.5-.3-1.07-.3-1.7 0-.6.1-1.15.3-1.66.2-.51.49-.95.85-1.32.36-.37.8-.66 1.3-.87.5-.21 1.05-.32 1.66-.32.68 0 1.27.13 1.77.39.5.26.91.61 1.23 1.05.32.44.55.95.69 1.52.14.57.19 1.17.14 1.8h-6.3c0 .7.27 1.53.8 1.93z" />
        </svg>
    ),
};

// Skill colors for hover states
const skillColors: Record<string, string> = {
    flutter: "#02569B",
    dart: "#0175C2",
    firebase: "#FFCA28",
    git: "#F05032",
    github: "#181717",
    java: "#ED8B00",
    python: "#3776AB",
    mysql: "#4479A1",
    database: "#336791",
    figma: "#F24E1E",
    stitch: "#6366F1",
    behance: "#1769FF",
};

interface Skill {
    name: string;
    icon: string;
}

interface SkillCategory {
    name: string;
    skills: Skill[];
}

export default function SkillsSection() {
    const categories: SkillCategory[] = skillsData.categories;

    return (
        <section
            id="skills"
            className="section-snap flex items-center bg-background min-h-screen py-20"
        >
            <div className="container mx-auto px-section-x">
                {/* Section Header */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="mb-16 text-center"
                >
                    <h2
                        className="text-section-title font-bold text-foreground text-center mb-4"
                        style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
                    >
                        Skills & Tools
                    </h2>
                    <p className="text-body text-text-secondary mt-4 text-center max-w-2xl mx-auto">
                        Technologies and tools I use to bring ideas to life
                    </p>
                </motion.div>

                {/* Skills Categories */}
                <div className="space-y-16">
                    {categories.map((category, categoryIndex) => (
                        <motion.div
                            key={category.name}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: categoryIndex * 0.1 }}
                        >
                            {/* Category Title */}
                            <h3 className="text-xl font-semibold text-foreground mb-8 flex items-center gap-3">
                                <span className="w-8 h-1 bg-accent rounded-full" />
                                {category.name}
                            </h3>

                            {/* Skills Grid */}
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                {category.skills.map((skill, skillIndex) => (
                                    <SkillCard
                                        key={skill.name}
                                        skill={skill}
                                        index={skillIndex}
                                    />
                                ))}
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}

interface SkillCardProps {
    skill: Skill;
    index: number;
}

function SkillCard({ skill, index }: SkillCardProps) {
    const imageIcon = ImageIcons[skill.icon];
    const svgIcon = SkillIcons[skill.icon] || SkillIcons.database;
    const hoverColor = skillColors[skill.icon] || "#0066FF";
    const isImageIcon = Boolean(imageIcon);

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            whileHover={{
                scale: 1.05,
                y: -5,
            }}
            className="group relative"
        >
            <div
                className="bg-surface hover:bg-surface-elevated rounded-2xl p-6 flex flex-col items-center justify-center gap-3 transition-all duration-300 border border-border hover:border-accent/50 hover:shadow-lg cursor-pointer min-h-[140px]"
                style={{
                    ["--hover-color" as string]: hoverColor,
                }}
            >
                {/* Icon */}
                <motion.div
                    whileHover={{ rotate: [0, -10, 10, 0] }}
                    transition={{ duration: 0.4 }}
                    className={isImageIcon ? "" : "text-text-secondary group-hover:text-[var(--hover-color)] transition-colors duration-300"}
                >
                    {isImageIcon ? (
                        <Image
                            src={imageIcon}
                            alt={skill.name}
                            width={32}
                            height={32}
                            className="w-8 h-8 object-contain grayscale group-hover:grayscale-0 transition-all duration-300"
                        />
                    ) : (
                        svgIcon
                    )}
                </motion.div>

                {/* Skill Name */}
                <span className="text-sm font-medium text-text-secondary group-hover:text-foreground transition-colors duration-300 text-center">
                    {skill.name}
                </span>

                {/* Hover Glow Effect */}
                <motion.div
                    className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                    style={{
                        background: `radial-gradient(circle at center, ${hoverColor}10 0%, transparent 70%)`,
                    }}
                />
            </div>
        </motion.div>
    );
}
