'use client';

import { useState, useEffect } from 'react';
import { CaseStudy } from '@/types';
import { getCaseStudies, saveCaseStudies } from '../actions';
import { Plus, Pencil, Trash2, ChevronDown, ChevronUp, Save, Loader2, Link as LinkIcon, ExternalLink, Eye, EyeOff } from 'lucide-react';
import ImageUploader from './ImageUploader';
import { motion } from 'framer-motion';
import { useToast } from './ui/Toast';
import ConfirmModal from './ui/ConfirmModal';
import { useUnsavedChanges } from './UnsavedChangesProvider';
import { slugify } from '../utils';

export default function CaseStudiesManager() {
    const [caseStudies, setCaseStudies] = useState<CaseStudy[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [initialData, setInitialData] = useState<Partial<CaseStudy>>({});
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const toast = useToast();
    const { setHasUnsavedChanges } = useUnsavedChanges();
    const [formData, setFormData] = useState<Partial<CaseStudy>>({});

    // Sync with global unsaved changes state
    useEffect(() => {
        const hasActualChanges = !!editingId && JSON.stringify(formData) !== JSON.stringify(initialData);
        setHasUnsavedChanges(hasActualChanges);
        return () => setHasUnsavedChanges(false);
    }, [editingId, formData, initialData, setHasUnsavedChanges]);

    useEffect(() => {
        loadCaseStudies();
    }, []);

    async function loadCaseStudies() {
        setIsLoading(true);
        const data = await getCaseStudies();
        setCaseStudies(data);
        setIsLoading(false);
    }

    function handleEdit(item: CaseStudy) {
        const copy = JSON.parse(JSON.stringify(item));
        setFormData(copy);
        setInitialData(copy);
        setEditingId(item.id);
    }

    function handleCreate() {
        const newCaseStudy: CaseStudy = {
            id: `case-${Date.now()}`,
            title: 'New Case Study',
            subtitle: '',
            description: '',
            thumbnail: '',
            links: {
                live: '',
                figma: ''
            },
            visibility: true
        };
        setFormData(newCaseStudy);
        setInitialData(newCaseStudy);
        setEditingId(newCaseStudy.id);
    }

    function handleCancel() {
        setEditingId(null);
        setFormData({});
    }

    async function handleSave() {
        if (!formData.id) return;

        setIsSaving(true);

        // Update local state first
        let updatedList = [...caseStudies];
        const existingIndex = caseStudies.findIndex(p => p.id === formData.id);

        if (existingIndex >= 0) {
            updatedList[existingIndex] = formData as CaseStudy;
        } else {
            updatedList.push(formData as CaseStudy);
        }

        setCaseStudies(updatedList);

        // Persist to server
        const result = await saveCaseStudies(updatedList);

        setIsSaving(false);

        if (result.success) {
            setEditingId(null);
            setFormData({});

            toast.success('Design saved successfully');
        } else {
            toast.error(result.error || 'Failed to save changes');
        }
    }

    function handleDelete(id: string) {
        setDeleteId(id);
    }

    async function handleConfirmDelete() {
        if (!deleteId) return;
        const idToDelete = deleteId;
        setDeleteId(null);

        const updatedList = caseStudies.filter(p => p.id !== idToDelete);
        setCaseStudies(updatedList);

        const result = await saveCaseStudies(updatedList);
        if (result.success) {
            toast.success('Design deleted');
        } else {
            toast.error('Failed to delete design');
            // Revert on error
            loadCaseStudies();
        }
    }

    async function moveItem(index: number, direction: 'up' | 'down') {
        if (direction === 'up' && index === 0) return;
        if (direction === 'down' && index === caseStudies.length - 1) return;

        const newIndex = direction === 'up' ? index - 1 : index + 1;
        const updatedList = [...caseStudies];
        [updatedList[index], updatedList[newIndex]] = [updatedList[newIndex], updatedList[index]];

        setCaseStudies(updatedList);
        await saveCaseStudies(updatedList);
    }

    async function toggleVisibility(id: string) {
        const updatedList = caseStudies.map(p =>
            p.id === id ? { ...p, visibility: !p.visibility } : p
        );
        setCaseStudies(updatedList);
        const result = await saveCaseStudies(updatedList);

        if (result.success) {
            const item = updatedList.find(p => p.id === id);
            toast.success(item?.visibility ? 'Design is now visible' : 'Design is now hidden');
        } else {
            toast.error('Failed to update visibility');
        }
    }

    if (isLoading) {
        return <div className="flex justify-center p-12 text-gray-400"><Loader2 className="animate-spin" /></div>;
    }

    const hasChanges = !!editingId && JSON.stringify(formData) !== JSON.stringify(initialData);

    if (editingId) {
        return (
            <CaseStudyEditor
                caseStudy={formData}
                onChange={setFormData}
                onSave={handleSave}
                onCancel={handleCancel}
                isSaving={isSaving}
                hasChanges={hasChanges}
            />
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold dark:text-white">All Designs</h2>
                <button
                    onClick={handleCreate}
                    className="bg-accent hover:bg-accent-hover text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-colors"
                >
                    <Plus size={16} />
                    Add Design
                </button>
            </div>

            <ConfirmModal
                isOpen={!!deleteId}
                onClose={() => setDeleteId(null)}
                onConfirm={handleConfirmDelete}
                title="Delete Design?"
                message="Are you sure you want to delete this design case study? This action cannot be undone."
                confirmText="Delete Design"
                variant="danger"
            />

            <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-gray-200 dark:border-gray-800 divide-y divide-gray-100 dark:divide-gray-800 overflow-hidden">
                {caseStudies.map((item, index) => (
                    <div key={item.id} className="p-4 flex items-center gap-4 hover:bg-gray-50 dark:hover:bg-[#2A2A2A] transition-colors group">
                        <div className="flex flex-col gap-1 text-gray-400">
                            <button
                                onClick={() => moveItem(index, 'up')}
                                disabled={index === 0}
                                className="hover:text-accent disabled:opacity-30 disabled:hover:text-gray-400"
                            >
                                <ChevronUp size={16} />
                            </button>
                            <button
                                onClick={() => moveItem(index, 'down')}
                                disabled={index === caseStudies.length - 1}
                                className="hover:text-accent disabled:opacity-30 disabled:hover:text-gray-400"
                            >
                                <ChevronDown size={16} />
                            </button>
                        </div>

                        <div className="w-16 h-12 bg-gray-100 dark:bg-black rounded-md overflow-hidden relative border border-gray-200 dark:border-gray-700 flex-shrink-0">
                            {item.thumbnail ? (
                                <img src={item.thumbnail} alt="" className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">No Img</div>
                            )}
                        </div>

                        <div className="flex-1 min-w-0">
                            <h3 className="font-medium text-black dark:text-white truncate">{item.title}</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{item.subtitle}</p>
                            <p className="text-[10px] text-gray-400 font-mono mt-0.5 truncate select-all">{item.id}</p>
                        </div>

                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                                onClick={() => toggleVisibility(item.id)}
                                className={`p-2 rounded-lg transition-colors ${item.visibility
                                    ? 'text-gray-500 hover:text-accent hover:bg-blue-50 dark:hover:bg-blue-900/10'
                                    : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800'
                                    }`}
                                title={item.visibility ? 'Hide from portfolio' : 'Show in portfolio'}
                            >
                                {item.visibility ? <Eye size={18} /> : <EyeOff size={18} />}
                            </button>
                            <button
                                onClick={() => handleEdit(item)}
                                className="p-2 text-gray-500 hover:text-accent hover:bg-blue-50 dark:hover:bg-blue-900/10 rounded-lg transition-colors"
                                title="Edit"
                            >
                                <Pencil size={18} />
                            </button>
                            <button
                                onClick={() => handleDelete(item.id)}
                                className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-lg transition-colors"
                                title="Delete"
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    </div>
                ))}
                {caseStudies.length === 0 && (
                    <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                        No designs found. Create one to get started.
                    </div>
                )}
            </div>
        </div>
    );
}

// --- Sub-Component: Editor Form ---

function CaseStudyEditor({
    caseStudy,
    onChange,
    onSave,
    onCancel,
    isSaving,
    hasChanges
}: {
    caseStudy: Partial<CaseStudy>,
    onChange: (p: Partial<CaseStudy>) => void,
    onSave: () => void,
    onCancel: () => void,
    isSaving: boolean,
    hasChanges?: boolean
}) {

    const updateField = (field: keyof CaseStudy, value: any) => {
        onChange({ ...caseStudy, [field]: value });
    };

    const updateLinks = (key: 'live' | 'figma', value: string) => {
        onChange({
            ...caseStudy,
            links: { ...caseStudy.links, [key]: value }
        });
    };

    return (
        <div className="space-y-6">
            {/* Header / Actions */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-[#1E1E1E] p-4 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
                <div>
                    <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-1">
                        <span onClick={onCancel} className="cursor-pointer hover:text-black dark:hover:text-white">Designs</span>
                        <ChevronDown size={14} className="-rotate-90" />
                        <span className="text-black dark:text-white font-medium">{caseStudy.title || 'New Design'}</span>
                    </div>
                    <h2 className="text-2xl font-bold text-black dark:text-white tracking-tight flex items-center gap-3">
                        Edit Design Details
                        {hasChanges && <span className="text-xs text-amber-500 font-medium animate-pulse">• Unsaved changes</span>}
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
                {/* Main Content */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-gray-200 dark:border-gray-800 p-6 shadow-sm">
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 gap-6">
                                <Input label="Title" value={caseStudy.title} onChange={v => updateField('title', v)} />
                                <Input label="Subtitle" value={caseStudy.subtitle} onChange={v => updateField('subtitle', v)} />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <Input
                                    label="Live Link"
                                    value={caseStudy.links?.live}
                                    onChange={v => updateLinks('live', v)}
                                    placeholder="https://..."
                                />
                                <Input
                                    label="Figma Link"
                                    value={caseStudy.links?.figma}
                                    onChange={v => updateLinks('figma', v)}
                                    placeholder="https://..."
                                />
                            </div>

                            <TextArea
                                label="Description"
                                value={caseStudy.description}
                                onChange={v => updateField('description', v)}
                                rows={8}
                            />
                        </div>
                    </div>
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                    <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-gray-200 dark:border-gray-800 p-6 shadow-sm">
                        <h4 className="text-sm font-bold text-black dark:text-white uppercase tracking-wider mb-4 flex justify-between items-center">
                            Thumbnail
                            <span className="text-[10px] bg-gray-100 dark:bg-[#2A2A2A] px-2 py-0.5 rounded text-gray-500">16:9</span>
                        </h4>
                        <div className="mb-2">
                            <ImageUploader
                                label=""
                                value={caseStudy.thumbnail}
                                onChange={v => updateField('thumbnail', v)}
                                folder="designs"
                                subfolder={slugify(caseStudy.id || 'new')}
                            />
                        </div>
                        <p className="text-xs text-center text-gray-400 mt-2">Recommended: 1920x1080px, Max 5MB</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

// --- UI Helpers ---

function Input({ label, value, onChange, placeholder, id, name }: { label: string, value: any, onChange: (val: string) => void, placeholder?: string, id?: string, name?: string }) {
    const inputId = id || label.toLowerCase().replace(/\s+/g, '-');
    const inputName = name || inputId;
    return (
        <div className="space-y-1.5">
            <label htmlFor={inputId} className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{label}</label>
            <input
                id={inputId}
                name={inputName}
                type="text"
                value={value || ''}
                onChange={e => onChange(e.target.value)}
                placeholder={placeholder}
                className="w-full px-3 py-2 bg-white dark:bg-[#121212] border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-black dark:text-white focus:ring-2 focus:ring-accent/20 focus:border-accent outline-none transition-all"
            />
        </div>
    );
}

function TextArea({ label, value, onChange, placeholder, rows = 3, id, name }: { label: string, value: any, onChange: (val: string) => void, placeholder?: string, rows?: number, id?: string, name?: string }) {
    const inputId = id || label.toLowerCase().replace(/\s+/g, '-');
    const inputName = name || inputId;
    return (
        <div className="space-y-1.5">
            <label htmlFor={inputId} className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{label}</label>
            <textarea
                id={inputId}
                name={inputName}
                value={value || ''}
                onChange={e => onChange(e.target.value)}
                placeholder={placeholder}
                rows={rows}
                className="w-full px-3 py-2 bg-white dark:bg-[#121212] border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-black dark:text-white focus:ring-2 focus:ring-accent/20 focus:border-accent outline-none transition-all resize-y"
            />
        </div>
    );
}
