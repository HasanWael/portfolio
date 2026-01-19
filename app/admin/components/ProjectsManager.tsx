'use client';

import { useState, useEffect } from 'react';
import { Project, ProjectChallenge } from '@/types';
import { getProjects, saveProjects } from '../actions';
import { Plus, Pencil, Trash2, MoveUp, MoveDown, X, Save, Loader2, ChevronDown, ChevronUp } from 'lucide-react';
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

            if (result.localSaved && result.gitSaved) {
                toast.success('Saved locally and pushed to GitHub');
            } else if (result.localSaved && !result.gitSaved) {
                toast.warning('Saved locally, but GitHub sync failed');
            } else {
                toast.success('Project saved successfully');
            }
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
            if (result.localSaved && result.gitSaved) {
                toast.success('Deleted locally and synced to GitHub');
            } else if (result.localSaved && !result.gitSaved) {
                toast.warning('Deleted locally, but GitHub sync failed');
            } else {
                toast.success('Project deleted');
            }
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

function ProjectEditor({
    project,
    onChange,
    onSave,
    onCancel,
    isSaving
}: {
    project: Partial<Project>,
    onChange: (p: Partial<Project>) => void,
    onSave: () => void,
    onCancel: () => void,
    isSaving: boolean
}) {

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

    return (
        <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-gray-200 dark:border-gray-800 p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold dark:text-white">{project.id?.includes('new') ? 'Create Project' : 'Edit Project'}</h3>
                <div className="flex gap-3">
                    <button
                        onClick={onCancel}
                        className="px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onSave}
                        disabled={isSaving}
                        className="bg-accent hover:bg-accent-hover text-white px-6 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors disabled:opacity-70"
                    >
                        {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                        Save Project
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                    <Input label="Title" value={project.title} onChange={v => updateField('title', v)} />
                    <Input label="Slug (URL)" value={project.slug} onChange={v => updateField('slug', v)} />
                    <Input label="Short Description" value={project.shortDescription} onChange={v => updateField('shortDescription', v)} />
                    <ImageUploader label="Thumbnail" value={project.thumbnail} onChange={v => updateField('thumbnail', v)} />

                    <div className="flex gap-4">
                        <Input label="GitHub URL" value={project.github} onChange={v => updateField('github', v)} />
                        <Input label="Live URL" value={project.live} onChange={v => updateField('live', v)} />
                    </div>

                    <div className="space-y-2">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={project.featured}
                                onChange={e => updateField('featured', e.target.checked)}
                                className="w-4 h-4 rounded border-gray-300 text-accent focus:ring-accent"
                            />
                            <span className="text-sm font-medium dark:text-gray-300">Featured Project</span>
                        </label>
                    </div>
                </div>

                <div className="space-y-4">
                    <TextArea
                        label="Overview"
                        value={project.overview}
                        onChange={v => updateField('overview', v)}
                        rows={4}
                    />
                    <Input label="Role" value={project.role} onChange={v => updateField('role', v)} />

                    <TagInput
                        label="Tech Stack & Colors"
                        tags={project.techStack || []}
                        onChange={v => updateTags('techStack', v)}
                    />
                </div>

                <div className="md:col-span-2 space-y-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                    <h4 className="font-semibold text-black dark:text-white">Details</h4>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <TextArea
                            label="Responsibilities (one per line)"
                            value={project.responsibilities?.join('\n') || ''}
                            onChange={v => updateArrayFromText('responsibilities', v)}
                            rows={5}
                        />
                        <TextArea
                            label="Outcomes (one per line)"
                            value={project.outcomes?.join('\n') || ''}
                            onChange={v => updateArrayFromText('outcomes', v)}
                            rows={5}
                        />
                    </div>
                </div>

                {/* Challenges Editor (Simple helper) */}
                <div className="md:col-span-2 space-y-4">
                    <div className="flex justify-between items-center">
                        <h4 className="font-semibold text-black dark:text-white">Challenges</h4>
                        <button
                            onClick={() => {
                                const newChallenge = { title: 'New Challenge', description: '', solution: '' };
                                updateField('challenges', [...(project.challenges || []), newChallenge]);
                            }}
                            className="text-xs text-accent hover:underline flex items-center gap-1"
                        >
                            <Plus size={12} /> Add Challenge
                        </button>
                    </div>

                    <div className="space-y-4">
                        {project.challenges?.map((challenge, idx) => (
                            <div key={idx} className="p-4 bg-gray-50 dark:bg-[#2A2A2A] rounded-lg relative group">
                                <button
                                    onClick={() => {
                                        const newChallenges = [...(project.challenges || [])];
                                        newChallenges.splice(idx, 1);
                                        updateField('challenges', newChallenges);
                                    }}
                                    className="absolute top-2 right-2 p-1 text-gray-400 hover:text-red-500"
                                >
                                    <X size={14} />
                                </button>
                                <div className="grid md:grid-cols-3 gap-4">
                                    <Input
                                        label="Title"
                                        value={challenge.title}
                                        onChange={v => {
                                            const newChallenges = [...(project.challenges || [])];
                                            newChallenges[idx] = { ...challenge, title: v };
                                            updateField('challenges', newChallenges);
                                        }}
                                    />
                                    <div className="md:col-span-2">
                                        <TextArea
                                            label="Description"
                                            value={challenge.description}
                                            onChange={v => {
                                                const newChallenges = [...(project.challenges || [])];
                                                newChallenges[idx] = { ...challenge, description: v };
                                                updateField('challenges', newChallenges);
                                            }}
                                            rows={2}
                                        />
                                    </div>
                                    <div className="md:col-span-3">
                                        <TextArea
                                            label="Solution"
                                            value={challenge.solution}
                                            onChange={v => {
                                                const newChallenges = [...(project.challenges || [])];
                                                newChallenges[idx] = { ...challenge, solution: v };
                                                updateField('challenges', newChallenges);
                                            }}
                                            rows={2}
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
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
    onChange
}: {
    label: string,
    tags: { label: string, color: string }[],
    onChange: (tags: { label: string, color: string }[]) => void
}) {
    const [inputValue, setInputValue] = useState('');
    const [selectedColor, setSelectedColor] = useState(PRESET_COLORS[0]);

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

    return (
        <div className="space-y-3">
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{label}</label>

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

            {/* Tags List */}
            <div className="flex flex-wrap gap-2 min-h-[40px] p-4 bg-gray-50 dark:bg-[#121212]/50 border border-gray-100 dark:border-gray-800 rounded-lg">
                {tags.length === 0 && (
                    <span className="text-sm text-gray-400 italic">No tags added yet.</span>
                )}
                {tags.map((tag, idx) => (
                    <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium text-white shadow-sm"
                        style={{ backgroundColor: tag.color }}
                    >
                        {tag.label}
                        <button
                            onClick={() => removeTag(idx)}
                            className="hover:scale-110 transition-transform opacity-80 hover:opacity-100"
                        >
                            <X size={12} />
                        </button>
                    </span>
                ))}
            </div>
        </div>
    );
}
