'use client';

import { useState, useEffect, useRef } from 'react';
import { SkillsData, SkillCategory, Skill } from '@/types';
import { getSkills, saveSkills } from '../actions';
import { Plus, Trash2, Save, Loader2, GripVertical, X, Upload, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragOverlay,
    defaultDropAnimationSideEffects,
    DragStartEvent,
    DragEndEvent,
    DragOverEvent,
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
    rectSortingStrategy,
    useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import * as LucideIcons from 'lucide-react';
import { useToast } from './ui/Toast';
import ConfirmModal from './ui/ConfirmModal';
import { useUnsavedChanges } from './UnsavedChangesProvider';
import { slugify } from '../utils';

// Sortable Item Wrapper
function SortableItem({ id, children, className }: { id: string; children: (props: { attributes: any; listeners: any }) => React.ReactNode; className?: string }) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({ id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    return (
        <div ref={setNodeRef} style={style} className={className}>
            {children({ attributes, listeners })}
        </div>
    );
}

function SortableSkillItem({ id, children, className }: { id: string; children: (props: { attributes: any; listeners: any }) => React.ReactNode; className?: string }) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({ id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 2 : 1,
        position: 'relative' as const,
    };

    return (
        <div ref={setNodeRef} style={style} className={className}>
            {children({ attributes, listeners })}
        </div>
    );
}

// Popular Lucide icon names for quick selection
const POPULAR_ICONS = [
    'Code', 'Code2', 'Terminal', 'Database', 'Server', 'Cloud', 'Globe',
    'Smartphone', 'Palette', 'Figma', 'GitBranch', 'Github', 'Layers',
    'Layout', 'Monitor', 'Cpu', 'Zap', 'Rocket', 'Box', 'Package',
    'FileCode', 'Braces', 'Binary', 'Bug', 'Wrench', 'Settings',
    'PenTool', 'Brush', 'Image', 'Camera', 'Film', 'Music',
];

// Helper to get Lucide icon component by name
function getLucideIcon(iconName: string): React.ComponentType<{ size?: number; className?: string }> | null {
    const formattedName = iconName.charAt(0).toUpperCase() + iconName.slice(1);
    const icons = LucideIcons as unknown as Record<string, React.ComponentType<{ size?: number; className?: string }>>;
    return icons[formattedName] || icons[iconName] || null;
}

// Icon Preview Component
function IconPreview({ icon, customIcon, size = 20 }: { icon: string; customIcon?: string; size?: number }) {
    // If there's a custom icon (uploaded), show that
    if (customIcon) {
        return (
            <img
                src={customIcon}
                alt="Custom icon"
                className="object-contain"
                style={{ width: size, height: size }}
            />
        );
    }

    // Try to get Lucide icon
    const LucideIcon = getLucideIcon(icon);
    if (LucideIcon) {
        return <LucideIcon size={size} className="text-accent" />;
    }

    // Fallback to code icon
    const FallbackIcon = LucideIcons.Code;
    return <FallbackIcon size={size} className="text-gray-400" />;
}

// Icon Picker Modal Component
interface IconPickerProps {
    isOpen: boolean;
    onClose: () => void;
    onSelectIcon: (iconName: string) => void;
    onUploadIcon: (url: string) => void;
    currentIcon: string;
    currentCustomIcon?: string;
    folder?: string;
    subfolder?: string;
}

function IconPicker({ isOpen, onClose, onSelectIcon, onUploadIcon, currentIcon, currentCustomIcon, folder, subfolder }: IconPickerProps) {
    const [searchTerm, setSearchTerm] = useState('');
    const [isUploading, setIsUploading] = useState(false);
    const [shouldCompress, setShouldCompress] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const toast = useToast();

    const filteredIcons = POPULAR_ICONS.filter(icon =>
        icon.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleFile = async (file: File) => {
        if (!file) return;

        // Size check (Max 500KB)
        if (file.size > 500 * 1024) {
            toast.error('Icon file should be less than 500KB');
            return;
        }

        setIsUploading(true);

        try {
            const formData = new FormData();
            formData.append('file', file);
            formData.append('folder', 'skills');
            formData.append('compress', shouldCompress.toString());
            if (currentCustomIcon) formData.append('oldUrl', currentCustomIcon);

            // Get current category name for subfolder
            // Note: We need to pass the category name into this component to do this properly
            // But since IconPicker is a modal without direct access, we might need to pass it in props
            // For now, let's stick to 'skills/icons' as a safe default if we can't easily get it
            // Or better, let's use the folder param passed to it

            // Actually, we should refactor IconPicker to accept folder props.
            if (folder) formData.append('folder', folder);
            if (subfolder) formData.append('subfolder', subfolder);

            const res = await fetch('/api/upload/icon', {
                method: 'POST',
                body: formData,
            });

            const data = await res.json();

            if (data.success) {
                onUploadIcon(data.url);
                onClose();
                toast.success('Icon uploaded successfully');
            } else {
                toast.error('Upload failed: ' + (data.error || 'Unknown error'));
            }
        } catch (error) {
            console.error('Error uploading:', error);
            toast.error('Something went wrong during upload.');
        } finally {
            setIsUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) handleFile(file);
    };

    const handleDragEnter = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        const rect = e.currentTarget.getBoundingClientRect();
        const { clientX, clientY } = e;

        if (
            clientX <= rect.left ||
            clientX >= rect.right ||
            clientY <= rect.top ||
            clientY >= rect.bottom
        ) {
            setIsDragging(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);

        const file = e.dataTransfer.files?.[0];
        if (file) {
            if (!file.type.startsWith('image/')) {
                toast.error('Please upload an image file (PNG, SVG, JPG)');
                return;
            }
            handleFile(file);
        }
    };

    useEffect(() => {
        if (!isOpen) return;

        const preventDefault = (e: DragEvent) => {
            e.preventDefault();
            e.stopPropagation();
        };

        window.addEventListener('dragover', preventDefault);
        window.addEventListener('drop', preventDefault);

        return () => {
            window.removeEventListener('dragover', preventDefault);
            window.removeEventListener('drop', preventDefault);
        };
    }, [isOpen]);

    if (!isOpen) return null;

    // Local prevention helper for modal background
    const stopPropagation = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
    };

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                onClick={onClose}
                onDragOver={stopPropagation}
                onDrop={stopPropagation}
            >
                <motion.div
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.95, opacity: 0 }}
                    className="bg-white dark:bg-[#1E1E1E] rounded-xl shadow-2xl max-w-lg w-full max-h-[85vh] overflow-hidden flex flex-col"
                    onClick={(e) => e.stopPropagation()}
                    onDragOver={stopPropagation}
                    onDrop={stopPropagation}
                >
                    {/* Header */}
                    <div className="p-3 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between flex-shrink-0">
                        <h3 className="text-lg font-semibold dark:text-white">Choose Icon</h3>
                        <button onClick={onClose} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded">
                            <X size={20} className="text-gray-500" />
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto">
                        {/* Current Selection */}
                        <div className="p-3 bg-gray-50 dark:bg-[#252525] border-b border-gray-200 dark:border-gray-800">
                            <p className="text-xs text-gray-500 mb-2">Current Icon</p>
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-white dark:bg-[#1E1E1E] rounded-lg border border-gray-200 dark:border-gray-700 flex items-center justify-center">
                                    <IconPreview icon={currentIcon} customIcon={currentCustomIcon} size={24} />
                                </div>
                                <div>
                                    <p className="font-medium text-sm dark:text-white">
                                        {currentCustomIcon ? 'Custom Icon' : currentIcon || 'None'}
                                    </p>
                                    <p className="text-xs text-gray-400">
                                        {currentCustomIcon ? 'Uploaded image' : 'Lucide icon'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="p-4 border-b border-gray-200 dark:border-gray-800">
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Upload Custom Icon</p>
                            <div
                                onDragEnter={handleDragEnter}
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                onClick={() => !isUploading && fileInputRef.current?.click()}
                                className={`w-full flex items-center justify-center gap-3 p-3 border-2 border-dashed rounded-lg transition-all cursor-pointer group ${isDragging
                                    ? 'border-accent bg-accent/5 scale-[0.99]'
                                    : 'border-gray-300 dark:border-gray-700 hover:border-accent hover:bg-accent/5'
                                    } ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                                <div className={`p-2 rounded-full transition-colors pointer-events-none ${isDragging ? 'bg-accent/10 text-accent' : 'bg-gray-100 dark:bg-gray-800 text-gray-400 group-hover:text-accent group-hover:bg-accent/10'}`}>
                                    {isUploading ? (
                                        <Loader2 size={18} className="animate-spin" />
                                    ) : (
                                        <Upload size={18} />
                                    )}
                                </div>
                                <div className="text-left pointer-events-none">
                                    <p className="text-sm font-medium text-gray-700 dark:text-gray-200 leading-tight">
                                        {isUploading ? 'Uploading...' : isDragging ? 'Drop now' : 'Click or drag icon here'}
                                    </p>
                                    <p className="text-[10px] text-gray-400 mt-0.5">PNG, SVG, or JPG (Max 500KB)</p>
                                </div>
                            </div>
                            {!isUploading && (
                                <div className="mt-3 flex items-center gap-2 px-1">
                                    <input
                                        type="checkbox"
                                        id="compress-icon"
                                        checked={shouldCompress}
                                        onChange={(e) => setShouldCompress(e.target.checked)}
                                        className="w-3.5 h-3.5 rounded border-gray-300 text-accent focus:ring-accent accent-accent"
                                    />
                                    <label
                                        htmlFor="compress-icon"
                                        className="text-[11px] font-medium text-gray-500 dark:text-gray-400 cursor-pointer select-none"
                                    >
                                        Compress image (WebP, optimized)
                                    </label>
                                </div>
                            )}
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/png,image/jpeg,image/svg+xml,image/webp"
                                onChange={handleUpload}
                                className="hidden"
                            />
                        </div>

                        {/* Lucide Icons Section */}
                        <div className="p-3">
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Or Choose Lucide Icon</p>

                            {/* Search */}
                            <input
                                type="text"
                                id="icon-search"
                                name="icon-search"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Search icons..."
                                className="w-full px-3 py-2 bg-gray-100 dark:bg-[#2A2A2A] border border-gray-200 dark:border-gray-700 rounded-lg text-sm mb-3 outline-none focus:border-accent dark:text-white"
                            />

                            {/* Icon Grid */}
                            <div className="grid grid-cols-6 gap-2 max-h-32 overflow-y-auto pr-1">
                                {filteredIcons.map((iconName) => {
                                    const Icon = getLucideIcon(iconName);
                                    if (!Icon) return null;

                                    const isSelected = currentIcon === iconName && !currentCustomIcon;

                                    return (
                                        <button
                                            key={iconName}
                                            onClick={() => {
                                                onSelectIcon(iconName);
                                                onClose();
                                            }}
                                            className={`p-2 rounded-lg flex items-center justify-center transition-all ${isSelected
                                                ? 'bg-accent text-white'
                                                : 'bg-gray-100 dark:bg-[#2A2A2A] hover:bg-accent/10 text-gray-600 dark:text-gray-400'
                                                }`}
                                            title={iconName}
                                        >
                                            <Icon size={18} />
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Manual Input */}
                            <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-800">
                                <p className="text-xs text-gray-400 mb-2">Or type any Lucide icon name:</p>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        id="manual-icon-name"
                                        name="manual-icon-name"
                                        value={currentIcon}
                                        onChange={(e) => onSelectIcon(e.target.value)}
                                        placeholder="e.g., Code, Database, Rocket"
                                        className="flex-1 px-3 py-2 bg-gray-100 dark:bg-[#2A2A2A] border border-gray-200 dark:border-gray-700 rounded-lg text-sm outline-none focus:border-accent dark:text-white font-mono"
                                    />
                                    <button
                                        onClick={onClose}
                                        className="px-4 py-2 bg-accent text-white rounded-lg text-sm font-medium hover:bg-accent-hover transition-colors"
                                    >
                                        Done
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}

interface SkillWithId extends Skill {
    id: string;
}

interface SkillCategoryWithId extends Omit<SkillCategory, 'skills'> {
    id: string;
    skills: SkillWithId[];
}

interface SkillsDataWithId {
    categories: SkillCategoryWithId[];
}

export default function SkillsManager() {
    const [data, setData] = useState<SkillsDataWithId>({ categories: [] });
    const [initialData, setInitialData] = useState<SkillsDataWithId>({ categories: [] });
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [hasChanges, setHasChanges] = useState(false);
    const [iconPickerState, setIconPickerState] = useState<{ isOpen: boolean; categoryIndex: number; skillIndex: number } | null>(null);
    const [activeId, setActiveId] = useState<string | null>(null); // For DragOverlay
    const toast = useToast();
    const { setHasUnsavedChanges } = useUnsavedChanges();

    // Sync with global unsaved changes state
    useEffect(() => {
        const hasActualChanges = JSON.stringify(data) !== JSON.stringify(initialData);
        setHasChanges(hasActualChanges);
        setHasUnsavedChanges(hasActualChanges);
        return () => setHasUnsavedChanges(false);
    }, [data, initialData, setHasUnsavedChanges]);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 5, // Prevent accidental drags
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    // Confirmation State
    const [deleteConfirm, setDeleteConfirm] = useState<{
        isOpen: boolean;
        type: 'category' | 'skill';
        catIndex: number;
        skillIndex?: number;
    } | null>(null);

    useEffect(() => {
        loadSkills();
    }, []);

    async function loadSkills() {
        setIsLoading(true);
        const skillsData = await getSkills();

        // Inject stable IDs
        const dataWithIds: SkillsDataWithId = {
            categories: skillsData.categories.map((cat, cIdx) => ({
                ...cat,
                id: `cat-${Date.now()}-${cIdx}`,
                skills: cat.skills.map((skill, sIdx) => ({
                    ...skill,
                    id: `skill-${Date.now()}-${cIdx}-${sIdx}`
                }))
            }))
        };

        setData(dataWithIds);
        setInitialData(JSON.parse(JSON.stringify(dataWithIds)));
        setIsLoading(false);
        setHasChanges(false);
    }

    async function handleSave() {
        setIsSaving(true);

        // Strip IDs before saving
        const dataToSave: SkillsData = {
            categories: data.categories.map(({ id, ...cat }) => ({
                ...cat,
                skills: cat.skills.map(({ id, ...skill }) => skill)
            }))
        };

        const result = await saveSkills(dataToSave);
        setIsSaving(false);

        if (result.success) {
            setInitialData(JSON.parse(JSON.stringify(data)));
            setHasChanges(false);
            toast.success('Skills saved successfully');
        } else {
            toast.error(result.error || 'Failed to save skills');
        }
    }

    // --- Confirmation Handlers ---

    function handleConfirmDelete() {
        if (!deleteConfirm) return;

        const { type, catIndex, skillIndex } = deleteConfirm;

        if (type === 'category') {
            const newCategories = [...data.categories];
            newCategories.splice(catIndex, 1);
            setData({ ...data, categories: newCategories });
            setHasChanges(true);
            toast.success('Category deleted');
        } else if (type === 'skill' && typeof skillIndex === 'number') {
            const newCategories = [...data.categories];
            newCategories[catIndex].skills.splice(skillIndex, 1);
            setData({ ...data, categories: newCategories });
            setHasChanges(true);
            toast.success('Skill deleted');
        }

        setDeleteConfirm(null);
    }

    // --- Category Actions ---

    function addCategory() {
        const newCategory: SkillCategoryWithId = {
            id: `cat-${Date.now()}`,
            name: 'New Category',
            skills: []
        };
        setData({ ...data, categories: [...data.categories, newCategory] });
        setHasChanges(true);
    }

    function deleteCategory(index: number) {
        setDeleteConfirm({
            isOpen: true,
            type: 'category',
            catIndex: index,
        });
    }

    function updateCategoryName(index: number, name: string) {
        const newCategories = [...data.categories];
        newCategories[index].name = name;
        setData({ ...data, categories: newCategories });
        setHasChanges(true);
    }

    function handleDragStart(event: DragStartEvent) {
        setActiveId(event.active.id as string);
    }

    // Better DragEnd Logic tailored for simple reordering within lists
    // We will simply treat indices as IDs for categories, but strict unique IDs for skills are hard without changing data model.
    // I will assume skill names are unique enough OR just use array position if I can map it right.
    // Actually, `active.id` must match `key`.

    // Revised Plan for IDs:
    // Categories: `cat-${index}` (BAD if reordering). Use `cat-${category.name}` (assuming unique names).
    // Skills: `skill-${categoryIndex}-${skill.name}` (assuming unique names within category).

    // Wait, if I rename a category/skill, ID changes? Yes. That's fine for "End" event.
    // Basic reorder logic:

    function moveCategory(activeId: string, overId: string) {
        const oldIndex = data.categories.findIndex(c => c.id === activeId);
        const newIndex = data.categories.findIndex(c => c.id === overId);

        if (oldIndex !== -1 && newIndex !== -1) {
            const newCategories = arrayMove(data.categories, oldIndex, newIndex);
            setData({ ...data, categories: newCategories });
            setHasChanges(true);
        }
    }

    function moveSkill(activeId: string, overId: string) {
        let sourceCatIdx = -1;
        let sourceSkillIdx = -1;
        let destCatIdx = -1;
        let destSkillIdx = -1;

        data.categories.forEach((cat, cIdx) => {
            cat.skills.forEach((s, sIdx) => {
                if (s.id === activeId) {
                    sourceCatIdx = cIdx;
                    sourceSkillIdx = sIdx;
                }
                if (s.id === overId) {
                    destCatIdx = cIdx;
                    destSkillIdx = sIdx;
                }
            });
        });

        if (sourceCatIdx !== -1 && destCatIdx !== -1 && sourceCatIdx === destCatIdx) {
            // Same category reorder
            const newCategories = [...data.categories];
            const cat = newCategories[sourceCatIdx];
            cat.skills = arrayMove(cat.skills, sourceSkillIdx, destSkillIdx);
            setData({ ...data, categories: newCategories });
            setHasChanges(true);
        }
    }

    // --- Skill Actions ---

    function addSkill(categoryIndex: number) {
        const newCategories = [...data.categories];
        newCategories[categoryIndex].skills.push({
            id: `skill-${Date.now()}`,
            name: 'New Skill',
            icon: 'Code'
        });
        setData({ ...data, categories: newCategories });
        setHasChanges(true);
    }

    function updateSkill(categoryIndex: number, skillIndex: number, field: keyof Skill, value: string) {
        const newCategories = [...data.categories];
        newCategories[categoryIndex].skills[skillIndex] = {
            ...newCategories[categoryIndex].skills[skillIndex],
            [field]: value
        };
        // Clear customIcon when changing to Lucide icon
        if (field === 'icon') {
            newCategories[categoryIndex].skills[skillIndex].customIcon = undefined;
        }
        setData({ ...data, categories: newCategories });
        setHasChanges(true);
    }

    function updateSkillCustomIcon(categoryIndex: number, skillIndex: number, customIconUrl: string) {
        const newCategories = [...data.categories];
        newCategories[categoryIndex].skills[skillIndex] = {
            ...newCategories[categoryIndex].skills[skillIndex],
            customIcon: customIconUrl
        };
        setData({ ...data, categories: newCategories });
        setHasChanges(true);
    }

    function deleteSkill(categoryIndex: number, skillIndex: number) {
        setDeleteConfirm({
            isOpen: true,
            type: 'skill',
            catIndex: categoryIndex,
            skillIndex: skillIndex,
        });
    }

    if (isLoading) {
        return <div className="flex justify-center p-12 text-gray-400"><Loader2 className="animate-spin" /></div>;
    }

    const currentSkillForPicker = iconPickerState
        ? data.categories[iconPickerState.categoryIndex]?.skills[iconPickerState.skillIndex]
        : null;

    return (
        <>
            {/* Icon Picker Modal */}
            {iconPickerState && currentSkillForPicker && (
                <IconPicker
                    isOpen={true}
                    onClose={() => setIconPickerState(null)}
                    onSelectIcon={(iconName) => {
                        if (iconPickerState) {
                            updateSkill(iconPickerState.categoryIndex, iconPickerState.skillIndex, 'icon', iconName);
                        }
                    }}
                    onUploadIcon={(url) => {
                        if (iconPickerState) {
                            updateSkillCustomIcon(iconPickerState.categoryIndex, iconPickerState.skillIndex, url);
                        }
                    }}
                    currentIcon={currentSkillForPicker.icon}
                    currentCustomIcon={currentSkillForPicker.customIcon}
                    folder="skills"
                    subfolder={slugify(data.categories[iconPickerState.categoryIndex]?.name || 'icons')}
                />
            )}

            {/* Delete Confirmation Modal */}
            <ConfirmModal
                isOpen={!!deleteConfirm?.isOpen}
                onClose={() => setDeleteConfirm(null)}
                onConfirm={handleConfirmDelete}
                title={deleteConfirm?.type === 'category' ? 'Delete Category?' : 'Delete Skill?'}
                message={
                    deleteConfirm?.type === 'category'
                        ? 'Are you sure you want to delete this category and all its skills? This action cannot be undone.'
                        : 'Are you sure you want to delete this skill?'
                }
                confirmText="Delete"
                variant="danger"
            />

            <div className="space-y-6">
                {/* Header Actions */}
                <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <h2 className="text-xl font-semibold dark:text-white">Skills & Categories</h2>
                        {hasChanges && <span className="text-xs text-amber-500 font-medium animate-pulse">• Unsaved changes</span>}
                    </div>
                    <div className="flex gap-3">
                        <button
                            onClick={handleSave}
                            disabled={!hasChanges || isSaving}
                            className="bg-accent hover:bg-accent-hover text-white px-6 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                        >
                            {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                            Save Changes
                        </button>
                    </div>
                </div>

                <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragStart={handleDragStart}
                    onDragEnd={(event) => {
                        const { active, over } = event;
                        if (!over) return;

                        if (active.id.toString().startsWith('cat-')) {
                            moveCategory(active.id.toString(), over.id.toString());
                        } else if (active.id.toString().startsWith('skill-')) {
                            moveSkill(active.id.toString(), over.id.toString());
                        }
                    }}
                >
                    <SortableContext
                        items={data.categories.map(c => c.id)}
                        strategy={rectSortingStrategy}
                    >
                        {/* Categories Grid - Standard Grid Spacing */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {data.categories.map((category, catIndex) => (
                                <SortableItem
                                    key={category.id}
                                    id={category.id}
                                    className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-gray-200 dark:border-[#2A2A2A] shadow-sm hover:shadow-lg hover:border-gray-300 dark:hover:border-gray-700 transition-all overflow-hidden flex flex-col group"
                                >
                                    {({ attributes, listeners }) => (
                                        <>
                                            {/* Category Header */}
                                            <div className="p-4 flex items-start gap-3 bg-gray-50/50 dark:bg-white/[0.02]">
                                                <div
                                                    {...attributes}
                                                    {...listeners}
                                                    className="cursor-grab active:cursor-grabbing p-1 touch-none mt-0.5 opacity-50 hover:opacity-100"
                                                >
                                                    <div className="grid grid-cols-2 gap-0.5">
                                                        {[...Array(6)].map((_, i) => (
                                                            <div key={i} className="w-1 h-1 rounded-full bg-gray-400 dark:bg-gray-500" />
                                                        ))}
                                                    </div>
                                                </div>

                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        <input
                                                            type="text"
                                                            id={category.id}
                                                            name={`category-name-${catIndex}`}
                                                            value={category.name}
                                                            onChange={(e) => updateCategoryName(catIndex, e.target.value)}
                                                            className="bg-transparent text-base font-semibold text-black dark:text-white outline-none placeholder-gray-400 flex-1 min-w-0"
                                                            placeholder="Category Name"
                                                            onKeyDown={(e) => e.stopPropagation()}
                                                        />
                                                        <span className="flex-shrink-0 px-2 py-0.5 bg-gray-100 dark:bg-[#2A2A2A] text-gray-500 dark:text-gray-400 text-xs font-medium rounded-full border border-gray-200 dark:border-gray-700">
                                                            {category.skills.length}
                                                        </span>
                                                    </div>
                                                </div>

                                                <button
                                                    onClick={() => deleteCategory(catIndex)}
                                                    className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>

                                            {/* Skills List */}
                                            <div className="px-4 pb-4 pt-2 flex-1 flex flex-col gap-2">
                                                <SortableContext
                                                    items={category.skills.map(s => s.id)}
                                                    strategy={verticalListSortingStrategy}
                                                >
                                                    {category.skills.map((skill, skillIndex) => (
                                                        <SortableSkillItem
                                                            key={skill.id}
                                                            id={skill.id}
                                                            className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-gray-50 dark:bg-[#252525] border border-gray-100 dark:border-[#2A2A2A] group touch-none hover:border-accent dark:hover:border-accent transition-colors"
                                                        >
                                                            {({ attributes, listeners }) => (
                                                                <>
                                                                    {/* Icon */}
                                                                    <button
                                                                        onClick={() => setIconPickerState({ isOpen: true, categoryIndex: catIndex, skillIndex })}
                                                                        className="w-8 h-8 flex-shrink-0 rounded-md bg-white dark:bg-[#1E1E1E] border border-gray-200 dark:border-[#2A2A2A] flex items-center justify-center hover:bg-accent/5 hover:border-accent/50 transition-all text-gray-500 dark:text-gray-400"
                                                                        title="Click to change icon"
                                                                    >
                                                                        <IconPreview icon={skill.icon} customIcon={skill.customIcon} size={16} />
                                                                    </button>

                                                                    {/* Skill Name Input */}
                                                                    <div className="flex-1 min-w-0">
                                                                        <input
                                                                            type="text"
                                                                            id={skill.id}
                                                                            name={`skill-name-${catIndex}-${skillIndex}`}
                                                                            value={skill.name}
                                                                            onChange={(e) => updateSkill(catIndex, skillIndex, 'name', e.target.value)}
                                                                            className="w-full bg-transparent text-sm font-medium text-black dark:text-white outline-none placeholder-gray-400"
                                                                            placeholder="Skill Name"
                                                                            onKeyDown={(e) => e.stopPropagation()}
                                                                        />
                                                                    </div>

                                                                    {/* Delete Button */}
                                                                    <button
                                                                        onClick={() => deleteSkill(catIndex, skillIndex)}
                                                                        className="p-1 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                                                    >
                                                                        <X size={14} />
                                                                    </button>

                                                                    {/* Drag Handle */}
                                                                    <div
                                                                        {...attributes}
                                                                        {...listeners}
                                                                        className="cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity p-1"
                                                                    >
                                                                        <GripVertical size={14} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300" />
                                                                    </div>
                                                                </>
                                                            )}
                                                        </SortableSkillItem>
                                                    ))}
                                                </SortableContext>

                                                {/* Add Skill Button */}
                                                <button
                                                    onClick={() => addSkill(catIndex)}
                                                    className="flex items-center justify-center gap-2 py-2.5 rounded-lg border border-dashed border-gray-200 dark:border-[#2A2A2A] text-gray-400 dark:text-gray-500 hover:text-accent hover:border-accent hover:bg-accent/5 dark:hover:text-accent dark:hover:border-accent transition-all text-xs font-semibold uppercase tracking-wide mt-1"
                                                >
                                                    <Plus size={14} /> Add Skill
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </SortableItem>
                            ))}

                            {/* New Category Card */}
                            <button
                                onClick={addCategory}
                                className="bg-gray-50 dark:bg-[#1E1E1E]/50 rounded-xl border-2 border-dashed border-gray-200 dark:border-[#2A2A2A] hover:border-accent hover:bg-accent/5 dark:hover:border-accent dark:hover:bg-accent/5 transition-all flex flex-col items-center justify-center gap-3 py-12 px-6 group min-h-[200px]"
                            >
                                <div className="w-12 h-12 rounded-full bg-white dark:bg-[#2A2A2A] border border-gray-200 dark:border-gray-800 flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm">
                                    <Plus size={24} className="text-gray-400 group-hover:text-accent transition-colors" />
                                </div>
                                <div className="text-center">
                                    <p className="text-gray-500 dark:text-gray-300 font-medium text-sm group-hover:text-accent transition-colors">Create New Category</p>
                                </div>
                            </button>
                        </div>
                    </SortableContext>

                    {/* Drag Overlay */}
                    <DragOverlay>
                        {activeId && activeId.startsWith('cat-') ? (
                            <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border-2 border-accent shadow-2xl p-4 opacity-95 w-[300px]">
                                <div className="flex items-center gap-2 text-black dark:text-white font-medium">
                                    <GripVertical size={16} className="text-accent" />
                                    Moving Category
                                </div>
                            </div>
                        ) : null}
                        {activeId && activeId.startsWith('skill-') ? (
                            <div className="bg-white dark:bg-[#252525] rounded-lg border-2 border-accent shadow-2xl px-4 py-3 opacity-95 flex items-center gap-2">
                                <div className="text-black dark:text-white text-sm font-medium">Moving Skill</div>
                                <GripVertical size={14} className="text-accent" />
                            </div>
                        ) : null}
                    </DragOverlay>

                </DndContext>
            </div>
        </>
    );
}
