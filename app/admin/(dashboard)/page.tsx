'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TabletSmartphone, Sparkles, Brush, FileText } from 'lucide-react';
import ProjectsManager from '../components/ProjectsManager';
import SkillsManager from '../components/SkillsManager';
import CaseStudiesManager from '../components/CaseStudiesManager';
import ResumeManager from '../components/ResumeManager';
import { useUnsavedChanges } from '../components/UnsavedChangesProvider';

// Tabs configuration
const TABS = [
    { id: 'projects', label: 'Projects', icon: TabletSmartphone },
    { id: 'skills', label: 'Skills', icon: Sparkles },
    { id: 'case-studies', label: 'Designs', icon: Brush },
    { id: 'resume', label: 'Resume', icon: FileText },
] as const;

type TabId = typeof TABS[number]['id'];

export default function AdminDashboard() {
    const [activeTab, setActiveTab] = useState<TabId>('projects');
    const { warnIfUnsaved } = useUnsavedChanges();

    const handleTabChange = (tabId: TabId) => {
        if (activeTab === tabId) return;
        warnIfUnsaved(() => setActiveTab(tabId));
    };

    return (
        <div className="space-y-8">
            {/* Page Title */}
            <div>
                <h1 className="text-3xl font-bold text-black dark:text-white mb-2">Content Manager</h1>
                <p className="text-gray-500 dark:text-gray-400">Manage your portfolio content from here.</p>
            </div>

            {/* Tabs Navigation */}
            <div className="border-b border-gray-200 dark:border-gray-800">
                <nav className="flex space-x-8" aria-label="Tabs">
                    {TABS.map((tab) => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.id;

                        return (
                            <button
                                key={tab.id}
                                onClick={() => handleTabChange(tab.id)}
                                className={`
                  relative flex items-center gap-2 py-4 px-1 text-sm font-medium transition-colors
                  ${isActive
                                        ? 'text-accent'
                                        : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'}
                `}
                            >
                                <Icon size={18} />
                                <span>{tab.label}</span>

                                {isActive && (
                                    <motion.div
                                        layoutId="activeTab"
                                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent"
                                        initial={false}
                                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                                    />
                                )}
                            </button>
                        );
                    })}
                </nav>
            </div>

            {/* Tab Content */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="min-h-[400px]"
                >
                    {activeTab === 'projects' && (
                        <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                            <ProjectsManager />
                        </div>
                    )}

                    {activeTab === 'skills' && (
                        <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                            <SkillsManager />
                        </div>
                    )}

                    {activeTab === 'case-studies' && (
                        <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                            <CaseStudiesManager />
                        </div>
                    )}

                    {activeTab === 'resume' && (
                        <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                            <ResumeManager />
                        </div>
                    )}
                </motion.div>
            </AnimatePresence>
        </div>
    );
}
