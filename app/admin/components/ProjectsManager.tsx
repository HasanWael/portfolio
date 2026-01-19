'use client';

import { useState, useEffect } from 'react';
import { Project, ProjectChallenge } from '@/types';
import { getProjects, saveProjects } from '../actions';
import { Plus, Pencil, Trash2, MoveUp, MoveDown, X, Save, Loader2, ChevronDown, ChevronUp, GripVertical, Globe, Github, LayoutGrid, FileText, Target, ShieldAlert, Layers, UserCircle, Award, Image as ImageIcon } from 'lucide-react';
import ImageUploader from './ImageUploader';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from './ui/Toast';
import ConfirmModal from './ui/ConfirmModal';

export default function ProjectsManager() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const toast = useToast();

    // Form State
    const [formData, setFormData] = useState<Partial<Project>>({});

    useEffect(() => {
        loadProjects();
    }, []);

    async function loadProjects() {
        setIsLoading(true);
        const data = await getProjects();
        setProjects(data);
        setIsLoading(false);
    }

    function handleEdit(project: Project) {
        setFormData(JSON.parse(JSON.stringify(project))); // Deep copy
        setEditingId(project.id);
    }

    function handleCreate() {
        const newProject: Project = {
            id: `project-${Date.now()}`,
            slug: '',
            title: 'New Project',
            shortDescription: '',
            techStack: [],
            thumbnail: '',
            featured: false,
            overview: '',
            role: '',
            responsibilities: [],
            challenges: [],
            outcomes: [],
            screenshots: [],
            github: '',
            live: ''
        };
        setFormData(newProject);
        setEditingId(newProject.id);
    }

    function handleCancel() {
        setEditingId(null);
        setFormData({});
    }

    async function handleSave() {
        if (!formData.id) return;

        setIsSaving(true);

        // Update local state first
        let updatedProjects = [...projects];
        const existingIndex = projects.findIndex(p => p.id === formData.id);

        if (existingIndex >= 0) {
            updatedProjects[existingIndex] = formData as Project;
        } else {
            updatedProjects.push(formData as Project);
        }

        setProjects(updatedProjects);

        // Persist to server
        const result = await saveProjects(updatedProjects);

        setIsSaving(false);

        if (result.success) {
            setEditingId(null);
            setFormData({});

            toast.success('Project saved successfully');
        } else {
            toast.error(result.error || 'Failed to save changes');
        }
    }

    function handleDelete(id: string) {
        setDeleteId(id);
    }

    async function handleConfirmDelete() {
        if (!deleteId) return;

        const updatedProjects = projects.filter(p => p.id !== deleteId);
        setProjects(updatedProjects);

        const result = await saveProjects(updatedProjects);
        if (result.success) {
            toast.success('Project deleted');
        } else {
            toast.error('Failed to delete project');
            // Revert state if needed, but for simplicity we assume success or reload on error
        }

        setDeleteId(null);
    }

    async function moveProject(index: number, direction: 'up' | 'down') {
        if (direction === 'up' && index === 0) return;
        if (direction === 'down' && index === projects.length - 1) return;

        const newIndex = direction === 'up' ? index - 1 : index + 1;
        const updatedProjects = [...projects];
        [updatedProjects[index], updatedProjects[newIndex]] = [updatedProjects[newIndex], updatedProjects[index]];

        setProjects(updatedProjects);
        await saveProjects(updatedProjects);
    }

    if (isLoading) {
        return <div className="flex justify-center p-12 text-gray-400"><Loader2 className="animate-spin" /></div>;
    }

    if (editingId) {
        return (
            <ProjectEditor
                project={formData}
                onChange={setFormData}
                onSave={handleSave}
                onCancel={handleCancel}
                isSaving={isSaving}
                allProjects={projects}
            />
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold dark:text-white">All Projects</h2>
                <button
                    onClick={handleCreate}
                    className="bg-accent hover:bg-accent-hover text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-colors"
                >
                    <Plus size={16} />
                    Add Project
                </button>
            </div>

            <ConfirmModal
                isOpen={!!deleteId}
                onClose={() => setDeleteId(null)}
                onConfirm={handleConfirmDelete}
                title="Delete Project?"
                message="Are you sure you want to delete this project? This action cannot be undone."
                confirmText="Delete Project"
                variant="danger"
            />

            <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-gray-200 dark:border-gray-800 divide-y divide-gray-100 dark:divide-gray-800 overflow-hidden">
                {projects.map((project, index) => (
                    <div key={project.id} className="p-4 flex items-center gap-4 hover:bg-gray-50 dark:hover:bg-[#2A2A2A] transition-colors group">
                        <div className="flex flex-col gap-1 text-gray-400">
                            <button
                                onClick={() => moveProject(index, 'up')}
                                disabled={index === 0}
                                className="hover:text-accent disabled:opacity-30 disabled:hover:text-gray-400"
                            >
                                <ChevronUp size={16} />
                            </button>
                            <button
                                onClick={() => moveProject(index, 'down')}
                                disabled={index === projects.length - 1}
                                className="hover:text-accent disabled:opacity-30 disabled:hover:text-gray-400"
                            >
                                <ChevronDown size={16} />
                            </button>
                        </div>

                        <div className="w-16 h-12 bg-gray-100 dark:bg-black rounded-md overflow-hidden relative border border-gray-200 dark:border-gray-700 flex-shrink-0">
                            {project.thumbnail ? (
                                <img src={project.thumbnail} alt="" className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">No Img</div>
                            )}
                        </div>

                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                                <h3 className="font-medium text-black dark:text-white truncate">{project.title}</h3>
                                {project.featured && (
                                    <span className="px-1.5 py-0.5 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 text-[10px] font-bold uppercase tracking-wider rounded">
                                        Featured
                                    </span>
                                )}
                            </div>
                            <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{project.shortDescription}</p>
                        </div>

                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                                onClick={() => handleEdit(project)}
                                className="p-2 text-gray-500 hover:text-accent hover:bg-blue-50 dark:hover:bg-blue-900/10 rounded-lg transition-colors"
                                title="Edit"
                            >
                                <Pencil size={18} />
                            </button>
                            <button
                                onClick={() => handleDelete(project.id)}
                                className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-lg transition-colors"
                                title="Delete"
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    </div>
                ))}
                {projects.length === 0 && (
                    <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                        No projects found. Create one to get started.
                    </div>
                )}
            </div>
        </div>
    );
}

// --- Sub-Component: Project Editor Form ---

// --- Sub-Component: Project Editor Form ---

function ProjectEditor({
    project,
    onChange,
    onSave,
    onCancel,
    isSaving,
    allProjects
}: {
    project: Partial<Project>,
    onChange: (p: Partial<Project>) => void,
    onSave: () => void,
    onCancel: () => void,
    isSaving: boolean,
    allProjects: Project[]
}) {
    const [activeTab, setActiveTab] = useState<'overview' | 'role' | 'challenges' | 'outcomes'>('overview');

    const updateField = (field: keyof Project, value: any) => {
        onChange({ ...project, [field]: value });
    };

    const updateTags = (field: keyof Project, tags: { label: string, color: string }[]) => {
        updateField(field, tags);
    };

    const updateArrayFromText = (field: keyof Project, text: string) => {
        const arr = text.split('\n').filter(line => line.trim() !== '');
        updateField(field, arr);
    };

    const tabs = [
        { id: 'overview', label: 'Overview', icon: FileText },
        { id: 'role', label: 'Role & Resp.', icon: UserCircle },
        { id: 'challenges', label: 'Challenges', icon: ShieldAlert },
        { id: 'outcomes', label: 'Outcomes', icon: Target },
    ] as const;

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header / Actions */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-[#1E1E1E] p-4 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
                <div>
                    <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-1">
                        <span onClick={onCancel} className="cursor-pointer hover:text-black dark:hover:text-white">Projects</span>
                        <ChevronDown size={14} className="-rotate-90" />
                        <span className="text-black dark:text-white font-medium">{project.title || 'New Project'}</span>
                    </div>
                    <h2 className="text-2xl font-bold text-black dark:text-white tracking-tight">
                        {project.id?.includes('new') ? 'Create New Project' : 'Edit Project Details'}
                    </h2>
                </div>
                <div className="flex gap-3 w-full sm:w-auto">
                    <button
                        onClick={onCancel}
                        className="flex-1 sm:flex-none px-5 py-2.5 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white bg-gray-100 dark:bg-[#2A2A2A] hover:bg-gray-200 dark:hover:bg-[#333] rounded-lg transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onSave}
                        disabled={isSaving}
                        className="flex-1 sm:flex-none bg-accent hover:bg-accent-hover text-white px-6 py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-all hover:shadow-lg disabled:opacity-70 disabled:hover:shadow-none"
                    >
                        {isSaving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                        Save Changes
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column (Main Content) */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Project Information Card */}
                    <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-gray-200 dark:border-gray-800 p-6 shadow-sm">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-lg">
                                <Pencil size={20} />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-black dark:text-white">Project Information</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Core details and metadata for the project.</p>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <Input label="Project Title" value={project.title} onChange={v => updateField('title', v)} placeholder="e.g. NeoBank Mobile App" />

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <Input label="URL Slug" value={project.slug} onChange={v => updateField('slug', v)} placeholder="/projects/neobank-app" />
                                {/* Could add Date picker here if we had a date field, using simple text for now if needed or omit */}
                            </div>

                            <TextArea
                                label="Short Description"
                                value={project.shortDescription}
                                onChange={v => updateField('shortDescription', v)}
                                rows={3}
                                placeholder="Brief elevator pitch of the project displayed on the card..."
                            />
                        </div>
                    </div>

                    {/* Narrative Content Tabs */}
                    <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
                        <div className="border-b border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-[#121212]/50 p-2">
                            <div className="flex gap-1 overflow-x-auto no-scrollbar">
                                {tabs.map(tab => (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id as any)}
                                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${activeTab === tab.id
                                            ? 'bg-white dark:bg-[#2A2A2A] text-accent shadow-sm'
                                            : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#2A2A2A]/50'
                                            }`}
                                    >
                                        <tab.icon size={16} />
                                        {tab.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="p-6 min-h-[400px]">
                            {activeTab === 'overview' && (
                                <div className="space-y-4 animate-in fade-in duration-300">
                                    <h4 className="font-semibold text-black dark:text-white mb-2">Detailed Overview</h4>
                                    <TextArea
                                        label="Project Overview"
                                        value={project.overview}
                                        onChange={v => updateField('overview', v)}
                                        rows={12}
                                        placeholder="Detailed breakdown of the project..."
                                    />
                                </div>
                            )}

                            {activeTab === 'role' && (
                                <div className="space-y-6 animate-in fade-in duration-300">
                                    <Input label="Your Role" value={project.role} onChange={v => updateField('role', v)} placeholder="e.g. Lead Designer" />
                                    <TextArea
                                        label="Key Responsibilities (One per line)"
                                        value={project.responsibilities?.join('\n') || ''}
                                        onChange={v => updateArrayFromText('responsibilities', v)}
                                        rows={10}
                                        placeholder="- Conducted user research\n- Designed UI components..."
                                    />
                                </div>
                            )}

                            {activeTab === 'challenges' && (
                                <div className="space-y-6 animate-in fade-in duration-300">
                                    <div className="flex justify-between items-center bg-blue-50 dark:bg-blue-900/10 p-4 rounded-lg border border-blue-100 dark:border-blue-900/20">
                                        <div>
                                            <h4 className="font-bold text-blue-800 dark:text-blue-300">Case Study Challenges</h4>
                                            <p className="text-sm text-blue-600 dark:text-blue-400">Describe specific problems and your solutions.</p>
                                        </div>
                                        <button
                                            onClick={() => {
                                                const newChallenge = { title: 'New Challenge', description: '', solution: '' };
                                                updateField('challenges', [...(project.challenges || []), newChallenge]);
                                            }}
                                            className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-1 transition-colors"
                                        >
                                            <Plus size={14} /> Add Challenge
                                        </button>
                                    </div>

                                    <div className="space-y-4">
                                        {project.challenges?.map((challenge, idx) => (
                                            <div key={idx} className="p-5 bg-gray-50 dark:bg-[#2A2A2A] rounded-xl border border-gray-100 dark:border-gray-800 relative group transition-all hover:shadow-md">
                                                <button
                                                    onClick={() => {
                                                        const newChallenges = [...(project.challenges || [])];
                                                        newChallenges.splice(idx, 1);
                                                        updateField('challenges', newChallenges);
                                                    }}
                                                    className="absolute top-3 right-3 p-1.5 text-gray-400 hover:text-red-500 hover:bg-white dark:hover:bg-[#1E1E1E] rounded-full transition-all"
                                                >
                                                    <X size={16} />
                                                </button>

                                                <div className="space-y-4">
                                                    <Input
                                                        label={`Challenge #${idx + 1} Title`}
                                                        value={challenge.title}
                                                        onChange={v => {
                                                            const newChallenges = [...(project.challenges || [])];
                                                            newChallenges[idx] = { ...challenge, title: v };
                                                            updateField('challenges', newChallenges);
                                                        }}
                                                        placeholder="e.g. Performance Issues"
                                                    />
                                                    <div className="grid md:grid-cols-2 gap-4">
                                                        <TextArea
                                                            label="Problem Description"
                                                            value={challenge.description}
                                                            onChange={v => {
                                                                const newChallenges = [...(project.challenges || [])];
                                                                newChallenges[idx] = { ...challenge, description: v };
                                                                updateField('challenges', newChallenges);
                                                            }}
                                                            rows={3}
                                                            placeholder="What was the problem?"
                                                        />
                                                        <TextArea
                                                            label="Solution Implemented"
                                                            value={challenge.solution}
                                                            onChange={v => {
                                                                const newChallenges = [...(project.challenges || [])];
                                                                newChallenges[idx] = { ...challenge, solution: v };
                                                                updateField('challenges', newChallenges);
                                                            }}
                                                            rows={3}
                                                            placeholder="How did you solve it?"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                        {(!project.challenges || project.challenges.length === 0) && (
                                            <div className="text-center py-12 text-gray-400 bg-gray-50 dark:bg-[#2A2A2A]/50 rounded-xl border border-dashed border-gray-200 dark:border-gray-800">
                                                No challenges added yet.
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {activeTab === 'outcomes' && (
                                <div className="space-y-4 animate-in fade-in duration-300">
                                    <div className="p-4 bg-purple-50 dark:bg-purple-900/10 rounded-lg border border-purple-100 dark:border-purple-900/20 text-purple-800 dark:text-purple-300 text-sm mb-4">
                                        <Award size={18} className="inline mr-2" />
                                        List the key results, metrics, and achievements of this project.
                                    </div>
                                    <TextArea
                                        label="Project Outcomes (One per line)"
                                        value={project.outcomes?.join('\n') || ''}
                                        onChange={v => updateArrayFromText('outcomes', v)}
                                        rows={12}
                                        placeholder="- Increased conversion by 20%\n- Reduced load time by 50%..."
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Column (Sidebar) */}
                <div className="space-y-6">
                    {/* Thumbnail Card */}
                    <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-gray-200 dark:border-gray-800 p-6 shadow-sm">
                        <h4 className="text-sm font-bold text-black dark:text-white uppercase tracking-wider mb-4 flex justify-between items-center">
                            Project Thumbnail
                            <span className="text-[10px] bg-gray-100 dark:bg-[#2A2A2A] px-2 py-0.5 rounded text-gray-500">16:9</span>
                        </h4>
                        <div className="mb-2">
                            <ImageUploader
                                label=""
                                value={project.thumbnail}
                                onChange={v => updateField('thumbnail', v)}
                            />
                        </div>
                        <p className="text-xs text-center text-gray-400 mt-2">Recommended: 1920x1080px, Max 5MB</p>
                    </div>

                    {/* Screenshots Card */}
                    <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-gray-200 dark:border-gray-800 p-6 shadow-sm">
                        <div className="flex justify-between items-center mb-4">
                            <h4 className="text-sm font-bold text-black dark:text-white uppercase tracking-wider">Screenshots</h4>
                            <button
                                onClick={() => updateField('screenshots', [...(project.screenshots || []), ''])}
                                className="text-xs text-accent hover:text-accent-hover font-medium flex items-center gap-1 transition-colors"
                            >
                                <Plus size={12} /> Add New
                            </button>
                        </div>

                        <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
                            {project.screenshots?.map((url, idx) => (
                                <div key={idx} className="relative group bg-gray-50 dark:bg-[#2A2A2A] p-2 rounded-lg border border-gray-100 dark:border-gray-800 flex items-center gap-3">
                                    <div className="w-12 h-12 bg-gray-200 dark:bg-black rounded overflow-hidden flex-shrink-0">
                                        {url ? (
                                            <img src={url} alt={`Screenshot ${idx}`} className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-gray-400">
                                                <ImageIcon size={16} />
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <input
                                            type="text"
                                            value={url}
                                            onChange={e => {
                                                const newScreenshots = [...(project.screenshots || [])];
                                                newScreenshots[idx] = e.target.value;
                                                updateField('screenshots', newScreenshots);
                                            }}
                                            className="w-full bg-transparent text-xs text-black dark:text-white border-b border-gray-200 dark:border-gray-700 focus:border-accent outline-none py-1 truncate"
                                            placeholder="/path/to/image.png"
                                        />
                                        <p className="text-[10px] text-gray-400 truncate">{url ? 'Image linked' : 'No image URL'}</p>
                                    </div>
                                    <button
                                        onClick={() => {
                                            const newScreenshots = [...(project.screenshots || [])];
                                            newScreenshots.splice(idx, 1);
                                            updateField('screenshots', newScreenshots);
                                        }}
                                        className="text-gray-400 hover:text-red-500 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            ))}
                            {(!project.screenshots || project.screenshots.length === 0) && (
                                <div className="text-center py-4 text-sm text-gray-400">
                                    No screenshots added.
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Metadata Card */}
                    <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-gray-200 dark:border-gray-800 p-6 shadow-sm space-y-5">
                        <div>
                            <h4 className="text-sm font-bold text-black dark:text-white uppercase tracking-wider mb-4">Metadata</h4>

                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <label className="flex items-center gap-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        <Github size={14} /> GitHub Repository
                                    </label>
                                    <input
                                        type="text"
                                        value={project.github || ''}
                                        onChange={e => updateField('github', e.target.value)}
                                        className="w-full px-3 py-2 bg-gray-50 dark:bg-[#2A2A2A] border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:ring-2 focus:ring-accent/20 focus:border-accent outline-none"
                                        placeholder="https://github.com/..."
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="flex items-center gap-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        <Globe size={14} /> Live URL
                                    </label>
                                    <input
                                        type="text"
                                        value={project.live || ''}
                                        onChange={e => updateField('live', e.target.value)}
                                        className="w-full px-3 py-2 bg-gray-50 dark:bg-[#2A2A2A] border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:ring-2 focus:ring-accent/20 focus:border-accent outline-none"
                                        placeholder="https://..."
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
                            <label className="flex items-center justify-between cursor-pointer group">
                                <span className="text-sm font-medium text-black dark:text-white flex items-center gap-2">
                                    <span className={`w-2 h-2 rounded-full ${project.featured ? 'bg-yellow-400' : 'bg-gray-300'}`}></span>
                                    Featured Project
                                </span>
                                <div className={`w-11 h-6 flex items-center bg-gray-200 dark:bg-[#333] rounded-full p-1 duration-300 ease-in-out ${project.featured ? 'bg-accent' : ''}`}>
                                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform duration-300 ease-in-out ${project.featured ? 'translate-x-5' : ''}`}></div>
                                </div>
                                <input
                                    type="checkbox"
                                    checked={project.featured}
                                    onChange={e => updateField('featured', e.target.checked)}
                                    className="hidden"
                                />
                            </label>
                            <p className="text-xs text-gray-400 mt-2">Featured projects are displayed on the home page.</p>
                        </div>

                        <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
                            <TagInput
                                label="Tech Stack"
                                tags={project.techStack || []}
                                onChange={v => updateTags('techStack', v)}
                                allProjects={allProjects}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

// --- UI Helpers ---

function Input({ label, value, onChange, placeholder }: { label: string, value: any, onChange: (val: string) => void, placeholder?: string }) {
    return (
        <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{label}</label>
            <input
                type="text"
                value={value || ''}
                onChange={e => onChange(e.target.value)}
                placeholder={placeholder}
                className="w-full px-3 py-2 bg-white dark:bg-[#121212] border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-black dark:text-white focus:ring-2 focus:ring-accent/20 focus:border-accent outline-none transition-all"
            />
        </div>
    );
}


function TextArea({ label, value, onChange, placeholder, rows = 3 }: { label: string, value: any, onChange: (val: string) => void, placeholder?: string, rows?: number }) {
    return (
        <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{label}</label>
            <textarea
                value={value || ''}
                onChange={e => onChange(e.target.value)}
                placeholder={placeholder}
                rows={rows}
                className="w-full px-3 py-2 bg-white dark:bg-[#121212] border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-black dark:text-white focus:ring-2 focus:ring-accent/20 focus:border-accent outline-none transition-all resize-y"
            />
        </div>
    );
}

const PRESET_COLORS = [
    '#3B82F6', // Blue
    '#EF4444', // Red
    '#10B981', // Emerald
    '#F59E0B', // Amber
    '#8B5CF6', // Violet
    '#EC4899', // Pink
    '#06B6D4', // Cyan
    '#F97316', // Orange
    '#6366F1', // Indigo
    '#14B8A6', // Teal
    '#84CC16', // Lime
    '#000000', // Black
];

function TagInput({
    label,
    tags,
    onChange,
    allProjects
}: {
    label: string,
    tags: { label: string, color: string }[],
    onChange: (tags: { label: string, color: string }[]) => void,
    allProjects?: Project[]
}) {
    const [inputValue, setInputValue] = useState('');
    const [selectedColor, setSelectedColor] = useState(PRESET_COLORS[0]);
    // State for editing an existing tag
    const [editingIndex, setEditingIndex] = useState<number | null>(null);
    const [editLabel, setEditLabel] = useState('');
    const [editColor, setEditColor] = useState(PRESET_COLORS[0]);

    const handleAdd = () => {
        if (!inputValue.trim()) return;
        onChange([...tags, { label: inputValue.trim(), color: selectedColor }]);
        setInputValue('');
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleAdd();
        }
    };

    const removeTag = (index: number) => {
        const newTags = [...tags];
        newTags.splice(index, 1);
        onChange(newTags);
    };

    const startEdit = (index: number) => {
        setEditingIndex(index);
        setEditLabel(tags[index].label);
        setEditColor(tags[index].color);
    };

    const cancelEdit = () => {
        setEditingIndex(null);
        setEditLabel('');
        setEditColor(PRESET_COLORS[0]);
    };

    const saveEdit = () => {
        if (editingIndex === null) return;
        const newTags = [...tags];
        newTags[editingIndex] = { label: editLabel.trim() || tags[editingIndex].label, color: editColor };
        onChange(newTags);
        cancelEdit();
    };

    // Drag and drop state
    const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
    const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

    const handleDragStart = (e: React.DragEvent, index: number) => {
        setDraggedIndex(index);
        e.dataTransfer.effectAllowed = 'move';
    };

    const handleDragOver = (e: React.DragEvent, index: number) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        setDragOverIndex(index);
    };

    const handleDragLeave = () => {
        setDragOverIndex(null);
    };

    const handleDrop = (e: React.DragEvent, dropIndex: number) => {
        e.preventDefault();
        if (draggedIndex === null || draggedIndex === dropIndex) {
            setDraggedIndex(null);
            setDragOverIndex(null);
            return;
        }

        const newTags = [...tags];
        const [draggedTag] = newTags.splice(draggedIndex, 1);
        newTags.splice(dropIndex, 0, draggedTag);

        onChange(newTags);
        setDraggedIndex(null);
        setDragOverIndex(null);
    };

    const handleDragEnd = () => {
        setDraggedIndex(null);
        setDragOverIndex(null);
    };

    // Extract all unique tags from all projects
    const getAllUsedTags = (): { label: string, color: string }[] => {
        if (!allProjects) return [];

        const tagMap = new Map<string, { label: string, color: string }>();

        allProjects.forEach(project => {
            if (project.techStack) {
                project.techStack.forEach(tag => {
                    // Use lowercase label as key to avoid duplicates with different cases
                    const key = tag.label.toLowerCase();
                    if (!tagMap.has(key)) {
                        tagMap.set(key, tag);
                    }
                });
            }
        });

        // Convert to array and filter out tags already in current selection
        const currentTagLabels = tags.map(t => t.label.toLowerCase());
        return Array.from(tagMap.values())
            .filter(tag => !currentTagLabels.includes(tag.label.toLowerCase()))
            .sort((a, b) => a.label.localeCompare(b.label));
    };

    const frequentlyUsedTags = getAllUsedTags();

    const addFrequentTag = (tag: { label: string, color: string }) => {
        onChange([...tags, tag]);
    };

    return (
        <div className="space-y-3">
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                {label}
                <span className="ml-2 text-[10px] font-normal text-gray-400 dark:text-gray-500">
                    (Drag to reorder)
                </span>
            </label>

            <div className="flex gap-2">
                <div className="relative flex-1">
                    <input
                        type="text"
                        value={inputValue}
                        onChange={e => setInputValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Add technology..."
                        className="w-full pl-3 pr-10 py-2 bg-white dark:bg-[#121212] border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-black dark:text-white focus:ring-2 focus:ring-accent/20 focus:border-accent outline-none transition-all"
                    />
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                        <div className="w-4 h-4 rounded-full border border-gray-200" style={{ backgroundColor: selectedColor }} />
                    </div>
                </div>

                <button
                    onClick={handleAdd}
                    disabled={!inputValue.trim()}
                    className="bg-accent hover:bg-accent-hover text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                >
                    Add
                </button>
            </div>

            {/* Color Selection */}
            <div className="flex flex-wrap gap-2">
                {PRESET_COLORS.map(color => (
                    <button
                        key={color}
                        onClick={() => setSelectedColor(color)}
                        className={`w-6 h-6 rounded-full border-2 transition-transform hover:scale-110 ${selectedColor === color ? 'border-gray-400 dark:border-white scale-110' : 'border-transparent'}`}
                        style={{ backgroundColor: color }}
                        title={color}
                    />
                ))}
            </div>

            {/* Frequently Used Tags */}
            {frequentlyUsedTags.length > 0 && (
                <div className="space-y-2">
                    <label className="block text-[10px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                        Frequently Used (Click to add)
                    </label>
                    <div className="flex flex-wrap gap-2 p-3 bg-white dark:bg-[#121212] border border-gray-200 dark:border-gray-700 rounded-lg">
                        {frequentlyUsedTags.map((tag, idx) => (
                            <button
                                key={idx}
                                onClick={() => addFrequentTag(tag)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium text-white shadow-sm hover:scale-105 transition-transform cursor-pointer"
                                style={{ backgroundColor: tag.color }}
                                title={`Click to add ${tag.label}`}
                            >
                                <Plus size={10} />
                                {tag.label}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Tags List */}
            <div className="flex flex-wrap gap-2 min-h-[40px] p-4 bg-gray-50 dark:bg-[#121212]/50 border border-gray-100 dark:border-gray-800 rounded-lg">
                {tags.length === 0 && (
                    <span className="text-sm text-gray-400 italic">No tags added yet.</span>
                )}
                {tags.map((tag, idx) => (
                    <span
                        key={idx}
                        draggable={editingIndex !== idx}
                        onDragStart={(e) => handleDragStart(e, idx)}
                        onDragOver={(e) => handleDragOver(e, idx)}
                        onDragLeave={handleDragLeave}
                        onDrop={(e) => handleDrop(e, idx)}
                        onDragEnd={handleDragEnd}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium text-white shadow-sm transition-all ${editingIndex !== idx ? 'cursor-move' : ''
                            } ${draggedIndex === idx ? 'opacity-50 scale-95' : ''
                            } ${dragOverIndex === idx && draggedIndex !== idx ? 'scale-110 ring-2 ring-white/50' : ''
                            }`}
                        style={{ backgroundColor: tag.color }}
                    >
                        {editingIndex === idx ? (
                            <div className="flex items-center gap-1">
                                <input
                                    type="text"
                                    value={editLabel}
                                    onChange={e => setEditLabel(e.target.value)}
                                    className="bg-white dark:bg-[#121212] text-black dark:text-white rounded px-1 py-0.5 text-xs"
                                />
                                <div className="flex gap-1">
                                    {PRESET_COLORS.map(color => (
                                        <button
                                            key={color}
                                            onClick={() => setEditColor(color)}
                                            className={`w-4 h-4 rounded-full border-2 ${editColor === color ? 'border-white' : 'border-transparent'}`}
                                            style={{ backgroundColor: color }}
                                        />
                                    ))}
                                </div>
                                <button onClick={saveEdit} className="ml-1 text-green-300 hover:text-green-200">
                                    Save
                                </button>
                                <button onClick={cancelEdit} className="ml-1 text-red-300 hover:text-red-200">
                                    Cancel
                                </button>
                            </div>
                        ) : (
                            <>
                                <GripVertical size={12} className="opacity-50" />
                                {tag.label}
                                <button
                                    onClick={() => startEdit(idx)}
                                    className="ml-1 hover:scale-110 transition-transform opacity-80 hover:opacity-100 cursor-pointer"
                                >
                                    ✎
                                </button>
                                <button
                                    onClick={() => removeTag(idx)}
                                    className="hover:scale-110 transition-transform opacity-80 hover:opacity-100"
                                >
                                    <X size={12} />
                                </button>
                            </>
                        )}
                    </span>
                ))}
            </div>
        </div>
    );
}
