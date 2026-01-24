'use client';

import { useState, useEffect, useRef } from 'react';
import { Project, ProjectChallenge } from '@/types';
import { getProjects, saveProjects } from '../actions';
import { Plus, X, Save, Loader2, ChevronDown, FileText, Target, ShieldAlert, UserCircle, Award, Upload, Pencil, Trash2, Github, Globe } from 'lucide-react';
import ImageUploader from './ImageUploader';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from './ui/Toast';
import ConfirmModal from './ui/ConfirmModal';
import ProjectCard from './projects/ProjectCard';
import { useUnsavedChanges } from './UnsavedChangesProvider';
import FormInput from './shared/FormInput';
import FormTextarea from './shared/FormTextarea';
import FormButton from './shared/FormButton';
import TechStackInput from './projects/TechStackInput';
import { deepCopy, generateId, slugify } from '../utils';

export default function ProjectsManager() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [initialData, setInitialData] = useState<Partial<Project>>({});
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const toast = useToast();
    const { setHasUnsavedChanges } = useUnsavedChanges();
    const [formData, setFormData] = useState<Partial<Project>>({});

    // Sync with global unsaved changes state
    useEffect(() => {
        const hasActualChanges = !!editingId && JSON.stringify(formData) !== JSON.stringify(initialData);
        setHasUnsavedChanges(hasActualChanges);
        return () => setHasUnsavedChanges(false);
    }, [editingId, formData, initialData, setHasUnsavedChanges]);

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
        const copy = JSON.parse(JSON.stringify(project));
        setFormData(copy);
        setInitialData(copy);
        setEditingId(project.id);
    }

    function handleCreate() {
        const newProject: Project = {
            id: generateId('project'),
            slug: '',
            title: 'New Project',
            shortDescription: '',
            techStack: [],
            thumbnail: '',
            appIcon: '',
            visibility: true,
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
        setInitialData(newProject);
        setEditingId(newProject.id);
    }

    function handleCancel() {
        setEditingId(null);
        setFormData({});
    }

    async function handleSave() {
        if (!formData.id) {
            toast.error('Project ID is required');
            return;
        }

        setIsSaving(true);
        const originalProjects = [...projects];

        try {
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

            if (result.success) {
                setEditingId(null);
                setFormData({});
                toast.success('Project saved successfully');
            } else {
                // Revert local state on error
                setProjects(originalProjects);
                toast.error(result.error || 'Failed to save changes');
            }
        } catch (error) {
            console.error('Save error:', error);
            setProjects(originalProjects); // Revert on error
            toast.error('An unexpected error occurred while saving');
        } finally {
            setIsSaving(false);
        }
    }

    function handleDelete(id: string) {
        setDeleteId(id);
    }

    async function handleConfirmDelete() {
        if (!deleteId) return;
        const idToDelete = deleteId;
        setDeleteId(null);

        const originalProjects = [...projects];
        const updatedProjects = projects.filter(p => p.id !== idToDelete);
        setProjects(updatedProjects);

        try {
            const result = await saveProjects(updatedProjects);
            if (result.success) {
                toast.success('Project deleted');
            } else {
                setProjects(originalProjects); // Revert on error
                toast.error(result.error || 'Failed to delete project');
            }
        } catch (error) {
            console.error('Delete error:', error);
            setProjects(originalProjects); // Revert on error
            toast.error('An unexpected error occurred while deleting');
        }
    }

    async function moveProject(index: number, direction: 'up' | 'down') {
        if (direction === 'up' && index === 0) return;
        if (direction === 'down' && index === projects.length - 1) return;

        const originalProjects = [...projects];
        const newIndex = direction === 'up' ? index - 1 : index + 1;
        const updatedProjects = [...projects];
        [updatedProjects[index], updatedProjects[newIndex]] = [updatedProjects[newIndex], updatedProjects[index]];

        setProjects(updatedProjects);

        try {
            const result = await saveProjects(updatedProjects);
            if (!result.success) {
                setProjects(originalProjects); // Revert on error
                toast.error(result.error || 'Failed to reorder projects');
            }
        } catch (error) {
            console.error('Move error:', error);
            setProjects(originalProjects); // Revert on error
            toast.error('An unexpected error occurred while reordering');
        }
    }

    async function toggleVisibility(id: string) {
        const originalProjects = [...projects];
        const updatedProjects = projects.map(p =>
            p.id === id ? { ...p, visibility: !p.visibility } : p
        );
        setProjects(updatedProjects);

        try {
            const result = await saveProjects(updatedProjects);
            if (result.success) {
                const project = updatedProjects.find(p => p.id === id);
                toast.success(project?.visibility ? 'Project is now visible' : 'Project is now hidden');
            } else {
                setProjects(originalProjects); // Revert on error
                toast.error(result.error || 'Failed to update visibility');
            }
        } catch (error) {
            console.error('Toggle visibility error:', error);
            setProjects(originalProjects); // Revert on error
            toast.error('An unexpected error occurred while updating visibility');
        }
    }

    if (isLoading) {
        return <div className="flex justify-center p-12 text-gray-400"><Loader2 className="animate-spin" /></div>;
    }

    const hasChanges = !!editingId && JSON.stringify(formData) !== JSON.stringify(initialData);

    if (editingId) {
        return (
            <ProjectEditor
                project={formData}
                onChange={setFormData}
                onSave={handleSave}
                onCancel={handleCancel}
                isSaving={isSaving}
                allProjects={projects}
                hasChanges={hasChanges}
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
                    <ProjectCard
                        key={project.id}
                        project={project}
                        index={index}
                        totalProjects={projects.length}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                        onMove={moveProject}
                        onToggleVisibility={toggleVisibility}
                    />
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
    allProjects,
    hasChanges
}: {
    project: Partial<Project>,
    onChange: (p: Partial<Project>) => void,
    onSave: () => void,
    onCancel: () => void,
    isSaving: boolean,
    allProjects: Project[],
    hasChanges?: boolean
}) {
    const [activeTab, setActiveTab] = useState<'overview' | 'role' | 'challenges' | 'outcomes'>('overview');
    const multipleFileInputRef = useRef<HTMLInputElement>(null);
    const [isBulkUploading, setIsBulkUploading] = useState(false);
    const [shouldCompressScreenshots, setShouldCompressScreenshots] = useState(false);
    const toast = useToast();

    const handleBulkUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        setIsBulkUploading(true);
        const newUrls: string[] = [];
        const errors: string[] = [];

        // Upload in parallel
        const uploadPromises = Array.from(files).map(async (file) => {
            const formData = new FormData();
            formData.append('file', file);
            formData.append('folder', 'projects');
            formData.append('subfolder', `${slugify(project.slug || 'new')}/screenshots`);
            formData.append('compress', shouldCompressScreenshots.toString());

            try {
                const res = await fetch('/api/upload', { method: 'POST', body: formData });
                const data = await res.json();
                if (data.success) {
                    return data.url;
                } else {
                    errors.push(file.name);
                    return null;
                }
            } catch (e) {
                errors.push(file.name);
                return null;
            }
        });

        const results = await Promise.all(uploadPromises);
        const successUrls = results.filter((url): url is string => url !== null);

        if (successUrls.length > 0) {
            // Need to directly call onChange here since updateField is defined later in closureScope which is fine, 
            // but updateField uses project from props which is also fine.
            // Wait, updateField is defined below this block now.
            // I should move this handler BELOW updateField or use onChange directly.
            // Using onChange directly:
            const currentScreenshots = project.screenshots || [];
            onChange({ ...project, screenshots: [...currentScreenshots, ...successUrls] });
            toast.success(`Uploaded ${successUrls.length} screenshots`);
        }

        if (errors.length > 0) {
            toast.error(`Failed to upload ${errors.length} files`);
        }

        setIsBulkUploading(false);
        if (multipleFileInputRef.current) multipleFileInputRef.current.value = '';
    };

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
                    <h2 className="text-2xl font-bold text-black dark:text-white tracking-tight flex items-center gap-3">
                        {project.id?.includes('new') ? 'Create New Project' : 'Edit Project Details'}
                        {hasChanges && <span className="text-xs text-amber-500 font-medium animate-pulse">• Unsaved changes</span>}
                    </h2>
                </div>
                <div className="flex gap-3 w-full sm:w-auto">
                    <FormButton
                        onClick={onCancel}
                        variant="secondary"
                        className="flex-1 sm:flex-none"
                    >
                        Cancel
                    </FormButton>
                    <FormButton
                        onClick={onSave}
                        disabled={isSaving}
                        loading={isSaving}
                        variant="primary"
                        className="flex-1 sm:flex-none"
                    >
                        <Save size={18} />
                        Save Changes
                    </FormButton>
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

                        {/* App Icon */}
                        <div className="mb-6">
                            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">App Icon</label>
                            <ScreenshotRow
                                value={project.appIcon || ''}
                                onChange={v => updateField('appIcon', v)}
                                onRemove={() => updateField('appIcon', '')}
                                folder="projects"
                                subfolder={`${slugify(project.slug || 'new')}/icons`}
                            />
                        </div>

                        <div className="space-y-6">
                            <FormInput label="Project Title" value={project.title || ''} onChange={v => updateField('title', v)} placeholder="e.g. NeoBank Mobile App" />

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormInput label="URL Slug" value={project.slug || ''} onChange={v => updateField('slug', v)} placeholder="/projects/neobank-app" />
                            </div>

                            <FormTextarea
                                label="Short Description"
                                value={project.shortDescription || ''}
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
                                    <FormTextarea
                                        label="Project Overview"
                                        value={project.overview || ''}
                                        onChange={v => updateField('overview', v)}
                                        rows={12}
                                        placeholder="Detailed breakdown of the project..."
                                    />
                                </div>
                            )}

                            {activeTab === 'role' && (
                                <div className="space-y-6 animate-in fade-in duration-300">
                                    <FormInput label="Your Role" value={project.role || ''} onChange={v => updateField('role', v)} placeholder="e.g. Lead Designer" />
                                    <FormTextarea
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
                                                    <FormInput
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
                                                        <FormTextarea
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
                                                        <FormTextarea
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
                                    <FormTextarea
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
                                folder="projects"
                                subfolder={`${slugify(project.slug || 'new')}/thumbnails`}
                            />
                        </div>
                        <p className="text-xs text-center text-gray-400 mt-2">Recommended: 1920x1080px, Max 5MB</p>
                    </div>

                    {/* Screenshots Card */}
                    <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-gray-200 dark:border-gray-800 p-6 shadow-sm">
                        <div className="flex justify-between items-center mb-4">
                            <h4 className="text-sm font-bold text-black dark:text-white uppercase tracking-wider">Screenshots</h4>
                            <button
                                onClick={() => multipleFileInputRef.current?.click()}
                                disabled={isBulkUploading}
                                className="text-xs text-accent hover:text-accent-hover font-medium flex items-center gap-1 transition-colors disabled:opacity-50"
                            >
                                {isBulkUploading ? <Loader2 size={12} className="animate-spin" /> : <Plus size={12} />}
                                {isBulkUploading ? 'Uploading...' : 'Add Screenshots'}
                            </button>
                            <input
                                ref={multipleFileInputRef}
                                type="file"
                                multiple
                                accept="image/*"
                                onChange={handleBulkUpload}
                                className="hidden"
                            />
                        </div>

                        <div className="flex items-center gap-2 mb-4 px-1">
                            <input
                                type="checkbox"
                                id="compress-screenshots"
                                checked={shouldCompressScreenshots}
                                onChange={(e) => setShouldCompressScreenshots(e.target.checked)}
                                className="w-3.5 h-3.5 rounded border-gray-300 text-accent focus:ring-accent accent-accent"
                            />
                            <label
                                htmlFor="compress-screenshots"
                                className="text-[11px] font-medium text-gray-500 dark:text-gray-400 cursor-pointer select-none"
                            >
                                Compress screenshots (WebP, optimized)
                            </label>
                        </div>

                        <div className="space-y-4 max-h-[600px] overflow-y-auto pr-1">
                            {project.screenshots?.map((url, idx) => (
                                <ScreenshotRow
                                    key={idx}
                                    index={idx}
                                    value={url}
                                    folder="projects"
                                    subfolder={`${slugify(project.slug || 'new')}/screenshots`}
                                    compress={shouldCompressScreenshots}
                                    onChange={v => {
                                        const newScreenshots = [...(project.screenshots || [])];
                                        newScreenshots[idx] = v;
                                        updateField('screenshots', newScreenshots);
                                    }}
                                    onRemove={() => {
                                        const newScreenshots = [...(project.screenshots || [])];
                                        newScreenshots.splice(idx, 1);
                                        updateField('screenshots', newScreenshots);
                                    }}
                                />
                            ))}
                            {(!project.screenshots || project.screenshots.length === 0) && (
                                <div className="text-center py-8 text-sm text-gray-400 bg-gray-50 dark:bg-[#2A2A2A]/50 rounded-xl border border-dashed border-gray-200 dark:border-gray-800">
                                    No screenshots added yet.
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
                            <TechStackInput
                                tags={project.techStack || []}
                                onChange={v => updateTags('techStack', v)}
                                allProjects={allProjects}
                            />
                        </div>
                    </div >
                </div >
            </div >
        </div >
    );
}

// Compact Screenshot Row Component
function ScreenshotRow({
    value,
    onChange,
    onRemove,
    index,
    folder,
    subfolder,
    compress
}: {
    value: string;
    onChange: (v: string) => void;
    onRemove: () => void;
    index?: number;
    folder?: string;
    subfolder?: string;
    compress?: boolean;
}) {
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const toast = useToast();
    const [fileInfo, setFileInfo] = useState<{ name: string; size: string | null } | null>(null);

    function formatBytes(bytes: number, decimals = 1) {
        if (!+bytes) return '0 B';
        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
    }

    useEffect(() => {
        if (!value) {
            setFileInfo(null);
            return;
        }
        let name = value.split('/').pop() || 'Unknown';
        try { name = decodeURIComponent(name).replace(/^\d+-/, ''); } catch (e) { }

        setFileInfo({ name, size: null });

        fetch(value, { method: 'HEAD' })
            .then(res => {
                const size = res.headers.get('content-length');
                if (size) setFileInfo(prev => prev ? { ...prev, size: formatBytes(parseInt(size)) } : null);
            })
            .catch(() => { });
    }, [value]);

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploading(true);
        try {
            const formData = new FormData();
            formData.append('file', file);
            if (folder) formData.append('folder', folder);
            if (subfolder) formData.append('subfolder', subfolder);
            if (value) formData.append('oldUrl', value);
            if (typeof compress === 'boolean') formData.append('compress', compress.toString());

            const res = await fetch('/api/upload', { method: 'POST', body: formData });
            const data = await res.json();
            if (data.success) {
                onChange(data.url);
                setFileInfo({ name: file.name, size: formatBytes(file.size) });
            } else {
                toast.error(data.error || 'Upload failed');
            }
        } catch (error) {
            toast.error('Upload error');
        } finally {
            setIsUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    return (
        <div className="flex items-center gap-3 p-2 bg-gray-50 dark:bg-[#121212] border border-gray-200 dark:border-gray-800 rounded-lg group hover:border-accent/30 transition-all">
            {/* Index */}
            {typeof index === 'number' && (
                <div className="text-[10px] font-mono text-gray-400 w-4 flex-shrink-0 text-center">
                    {index + 1}
                </div>
            )}

            {/* Preview / Upload Trigger */}
            <div
                className="w-16 h-10 bg-gray-200 dark:bg-[#2A2A2A] rounded overflow-hidden flex-shrink-0 cursor-pointer relative border border-gray-100 dark:border-gray-700 hover:border-accent transition-colors"
                onClick={() => fileInputRef.current?.click()}
                title={value ? "Click to change image" : "Click to upload image"}
            >
                {value ? (
                    <img src={value} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400 hover:text-accent">
                        {isUploading ? <Loader2 size={12} className="animate-spin" /> : <Upload size={12} />}
                    </div>
                )}
            </div>

            {/* Filename / URL */}
            <div className="flex-1 min-w-0 flex flex-col justify-center">
                {value && fileInfo ? (
                    <div className="flex flex-col justify-center h-full">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-medium text-gray-700 dark:text-gray-300 truncate" title={fileInfo.name}>{fileInfo.name}</span>
                            {fileInfo.size && (
                                <span className="text-[10px] text-gray-400 font-mono flex-shrink-0 bg-gray-100 dark:bg-gray-800 px-1 rounded">{fileInfo.size}</span>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col justify-center h-full">
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="text-left text-xs text-gray-500 dark:text-gray-400 hover:text-accent transition-colors focus:outline-none"
                        >
                            {isUploading ? 'Uploading...' : 'No image uploaded. Click to upload.'}
                        </button>
                    </div>
                )}
            </div>

            {/* Actions */}
            <div className={`flex items-center gap-1 transition-opacity ${value ? 'opacity-0 group-hover:opacity-100' : 'opacity-100'}`}>
                {value ? (
                    <>
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="p-1.5 text-gray-400 hover:text-accent hover:bg-white dark:hover:bg-[#2A2A2A] rounded-md transition-colors"
                            title="Change Image"
                        >
                            <Pencil size={12} />
                        </button>
                        <button
                            type="button"
                            onClick={onRemove}
                            className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-white dark:hover:bg-[#2A2A2A] rounded-md transition-colors"
                            title="Remove"
                        >
                            <Trash2 size={12} />
                        </button>
                    </>
                ) : (
                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="p-1.5 text-accent hover:bg-accent/10 rounded-md transition-colors flex items-center gap-1.5 px-2.5 py-1"
                        title="Upload Image"
                    >
                        {isUploading ? (
                            <Loader2 size={12} className="animate-spin" />
                        ) : (
                            <>
                                <Upload size={12} />
                                <span className="text-[10px] font-bold uppercase tracking-wider">Upload</span>
                            </>
                        )}
                    </button>
                )}
            </div>

            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleUpload}
                className="hidden"
            />
        </div>
    );
}
