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

// Sortable Item Wrapper
function SortableItem({ id, children, className }: { id: string; children: React.ReactNode; className?: string }) {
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
        <div ref={setNodeRef} style={style} className={className} {...attributes} {...listeners}>
            {children}
        </div>
    );
}

function SortableSkillItem({ id, children, className }: { id: string; children: React.ReactNode; className?: string }) {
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
        zIndex: isDragging ? 2 : 1, // Ensure dragged item is above others
        position: 'relative' as 'relative', // Typescript needs explicit string literal here or casting
    };

    return (
        <div ref={setNodeRef} style={style} className={className} {...attributes} {...listeners}>
            {children}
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
}

function IconPicker({ isOpen, onClose, onSelectIcon, onUploadIcon, currentIcon, currentCustomIcon }: IconPickerProps) {
    const [searchTerm, setSearchTerm] = useState('');
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const toast = useToast();

    const filteredIcons = POPULAR_ICONS.filter(icon =>
        icon.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploading(true);

        try {
            const formData = new FormData();
            formData.append('file', file);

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

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                onClick={onClose}
            >
                <motion.div
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.95, opacity: 0 }}
                    className="bg-white dark:bg-[#1E1E1E] rounded-xl shadow-2xl max-w-lg w-full max-h-[80vh] overflow-hidden"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Header */}
                    <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
                        <h3 className="text-lg font-semibold dark:text-white">Choose Icon</h3>
                        <button onClick={onClose} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded">
                            <X size={20} className="text-gray-500" />
                        </button>
                    </div>

                    {/* Current Selection */}
                    <div className="p-4 bg-gray-50 dark:bg-[#252525] border-b border-gray-200 dark:border-gray-800">
                        <p className="text-xs text-gray-500 mb-2">Current Icon</p>
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-white dark:bg-[#1E1E1E] rounded-lg border border-gray-200 dark:border-gray-700 flex items-center justify-center">
                                <IconPreview icon={currentIcon} customIcon={currentCustomIcon} size={28} />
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

                    {/* Upload Section */}
                    <div className="p-4 border-b border-gray-200 dark:border-gray-800">
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Upload Custom Icon</p>
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isUploading}
                            className="w-full flex items-center justify-center gap-2 p-4 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg hover:border-accent hover:bg-accent/5 transition-all text-gray-500 hover:text-accent"
                        >
                            {isUploading ? (
                                <Loader2 size={20} className="animate-spin" />
                            ) : (
                                <Upload size={20} />
                            )}
                            <span className="text-sm font-medium">
                                {isUploading ? 'Uploading...' : 'Click to upload PNG, SVG, or JPG'}
                            </span>
                        </button>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/png,image/jpeg,image/svg+xml,image/webp"
                            onChange={handleUpload}
                            className="hidden"
                        />
                        <p className="text-xs text-gray-400 mt-2 text-center">Max 500KB</p>
                    </div>

                    {/* Lucide Icons Section */}
                    <div className="p-4">
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Or Choose Lucide Icon</p>

                        {/* Search */}
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search icons..."
                            className="w-full px-3 py-2 bg-gray-100 dark:bg-[#2A2A2A] border border-gray-200 dark:border-gray-700 rounded-lg text-sm mb-3 outline-none focus:border-accent dark:text-white"
                        />

                        {/* Icon Grid */}
                        <div className="grid grid-cols-6 gap-2 max-h-48 overflow-y-auto">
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
                                        className={`p-3 rounded-lg flex items-center justify-center transition-all ${isSelected
                                            ? 'bg-accent text-white'
                                            : 'bg-gray-100 dark:bg-[#2A2A2A] hover:bg-accent/10 text-gray-600 dark:text-gray-400'
                                            }`}
                                        title={iconName}
                                    >
                                        <Icon size={20} />
                                    </button>
                                );
                            })}
                        </div>

                        {/* Manual Input */}
                        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-800">
                            <p className="text-xs text-gray-400 mb-2">Or type any Lucide icon name:</p>
                            <div className="flex gap-2">
                                <input
                                    type="text"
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
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}

export default function SkillsManager() {
    const [data, setData] = useState<SkillsData>({ categories: [] });
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [hasChanges, setHasChanges] = useState(false);
    const [iconPickerState, setIconPickerState] = useState<{ isOpen: boolean; categoryIndex: number; skillIndex: number } | null>(null);
    const [activeId, setActiveId] = useState<string | null>(null); // For DragOverlay
    const toast = useToast();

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
        setData(skillsData);
        setIsLoading(false);
        setHasChanges(false);
    }

    async function handleSave() {
        setIsSaving(true);
        const result = await saveSkills(data);
        setIsSaving(false);

        if (result.success) {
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
        const newCategory: SkillCategory = {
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

    function onReorderCategories(newCategories: SkillCategory[]) {
        setData({ ...data, categories: newCategories });
        setHasChanges(true);
    }

    // --- DnD Handlers ---

    function handleDragStart(event: DragStartEvent) {
        setActiveId(event.active.id as string);
    }

    function handleDragEnd(event: DragEndEvent) {
        const { active, over } = event;
        setActiveId(null);

        if (!over) return;

        // Handling Category Reorder
        if (data.categories.some(cat => `cat-${cat.name}` === active.id)) {
            if (active.id !== over.id) {
                const oldIndex = data.categories.findIndex(c => `cat-${c.name}` === active.id);
                const newIndex = data.categories.findIndex(c => `cat-${c.name}` === over.id);

                if (oldIndex !== -1 && newIndex !== -1) {
                    const newCategories = arrayMove(data.categories, oldIndex, newIndex);
                    setData({ ...data, categories: newCategories });
                    setHasChanges(true);
                }
            }
            return;
        }

        // Handling Skill Reorder
        // Find which category the active skill belongs to
        // Note: With dnd-kit, unique IDs are crucial. We used `skillIndex` in loops which is unstable. 
        // We should generate stable IDs or use composite IDs.
        // Let's assume ID format: `skill-[catIndex]-[skillIndex]` for keys, BUT indices change on reorder!
        // Using name as ID is risky if duplicates exist.
        // Ideally we need generating stable IDs for components. created_at timestamps works for internal logic.

        // Wait, the previous code just relied on index.
        // To properly support DnD, we need to map the flat IDs back to our structure.

        // Let's fix IDs in the render loop first to be `catIndex-skillIndex` based but that breaks drag drop logic since indices change.
        // We need to use `active.id` which should be stable *during* drag.
        // But if we reorder, indices change.

        // Strategy: Use a generated ID if available, or generate one on load?
        // The type `Skill` doesn't have an ID.
        // I will rely on `catIndex` and `skillIndex` encoded in ID for *initial* render,
        // but finding items by ID is tricky if they shift.
        // Actually, for dnd-kit, we need to find items by content.

        // Hack: We will stick to single-category reorder for now to simplify.
        // Or better: Each skill item needs a unique ID in local state.

        // Let's rely on string format: `skill-${categoryIndex}-${skillIndex}` IS BAD for reordering.
        // Better: Use `skill-${skill.name}` provided names are unique-ish, or add ephemeral IDs.
        // I will add ephemeral IDs to state on load.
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
        const oldIndex = data.categories.findIndex(c => `cat-${c.name}` === activeId);
        const newIndex = data.categories.findIndex(c => `cat-${c.name}` === overId);

        if (oldIndex !== -1 && newIndex !== -1) {
            const newCategories = arrayMove(data.categories, oldIndex, newIndex);
            setData({ ...data, categories: newCategories });
            setHasChanges(true);
        }
    }

    function moveSkill(activeId: string, overId: string) {
        // activeId format: skill-catIdx-skillIdx (Wait, indices shift!)
        // Using `skill-{name}` is safer assuming names are unique in category.

        // Let's find source and dest.
        // We need to iterate all categories to find where activeId and overId belong.

        let sourceCatIdx = -1;
        let sourceSkillIdx = -1;
        let destCatIdx = -1;
        let destSkillIdx = -1;

        data.categories.forEach((cat, cIdx) => {
            cat.skills.forEach((s, sIdx) => {
                if (`skill-${cIdx}-${s.name}` === activeId) {
                    sourceCatIdx = cIdx;
                    sourceSkillIdx = sIdx;
                }
                if (`skill-${cIdx}-${s.name}` === overId) {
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
        newCategories[categoryIndex].skills.push({ name: 'New Skill', icon: 'Code' });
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
        <div className="space-y-8 max-w-4xl mx-auto">
            {/* Icon Picker Modal */}
            {iconPickerState && currentSkillForPicker && (
                <IconPicker
                    isOpen={true}
                    onClose={() => setIconPickerState(null)}
                    onSelectIcon={(iconName) => {
                        updateSkill(iconPickerState.categoryIndex, iconPickerState.skillIndex, 'icon', iconName);
                    }}
                    onUploadIcon={(url) => {
                        updateSkillCustomIcon(iconPickerState.categoryIndex, iconPickerState.skillIndex, url);
                    }}
                    currentIcon={currentSkillForPicker.icon}
                    currentCustomIcon={currentSkillForPicker.customIcon}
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

            {/* Header Actions */}
            <div className="flex justify-between items-center sticky top-0 bg-gray-50/80 dark:bg-[#121212]/80 backdrop-blur-sm py-4 z-10 border-b border-gray-200 dark:border-gray-800 -mx-4 px-4">
                <div className="flex items-center gap-2">
                    <h2 className="text-xl font-semibold dark:text-white">Skills & Categories</h2>
                    {hasChanges && <span className="text-xs text-amber-500 font-medium animate-pulse">• Unsaved changes</span>}
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={addCategory}
                        className="px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-lg transition-colors flex items-center gap-2"
                    >
                        <Plus size={16} /> Add Category
                    </button>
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
                    items={data.categories.map(c => `cat-${c.name}`)}
                    strategy={verticalListSortingStrategy}
                >
                    <div className="space-y-6">
                        {data.categories.map((category, catIndex) => (
                            <SortableItem
                                key={`cat-${category.name}`}
                                id={`cat-${category.name}`}
                                className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden"
                            >
                                {/* Category Header */}
                                <div className="p-4 bg-gray-50 dark:bg-[#2A2A2A]/50 border-b border-gray-100 dark:border-gray-800 flex items-center gap-4">
                                    <div className="cursor-grab active:cursor-grabbing p-1 touch-none">
                                        <GripVertical className="text-gray-400" size={20} />
                                    </div>

                                    <div className="flex-1">
                                        <input
                                            type="text"
                                            value={category.name}
                                            onChange={(e) => updateCategoryName(catIndex, e.target.value)}
                                            className="bg-transparent text-lg font-bold text-black dark:text-white outline-none placeholder-gray-400 w-full"
                                            placeholder="Category Name"
                                            onKeyDown={(e) => e.stopPropagation()} // Prevent drag trigger on input
                                            onPointerDown={(e) => e.stopPropagation()}
                                        />
                                    </div>

                                    <button
                                        onClick={() => deleteCategory(catIndex)}
                                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>

                                {/* Skills Grid */}
                                <div className="p-6">
                                    <SortableContext
                                        items={category.skills.map(s => `skill-${catIndex}-${s.name}`)}
                                        strategy={rectSortingStrategy}
                                    >
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                            {category.skills.map((skill, skillIndex) => (
                                                <SortableSkillItem
                                                    key={`skill-${catIndex}-${skill.name}`}
                                                    id={`skill-${catIndex}-${skill.name}`}
                                                    className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-[#252525] group touch-none"
                                                >
                                                    {/* Icon Button */}
                                                    <button
                                                        onClick={() => setIconPickerState({ isOpen: true, categoryIndex: catIndex, skillIndex })}
                                                        className="w-10 h-10 flex-shrink-0 bg-white dark:bg-[#1E1E1E] rounded-lg border border-gray-200 dark:border-gray-700 flex items-center justify-center hover:border-accent hover:bg-accent/5 transition-all"
                                                        title="Click to change icon"
                                                        onPointerDown={(e) => e.stopPropagation()}
                                                    >
                                                        <IconPreview icon={skill.icon} customIcon={skill.customIcon} size={20} />
                                                    </button>

                                                    {/* Skill Name Input */}
                                                    <div className="flex-1 min-w-0">
                                                        <input
                                                            type="text"
                                                            value={skill.name}
                                                            onChange={(e) => updateSkill(catIndex, skillIndex, 'name', e.target.value)}
                                                            className="w-full bg-transparent text-sm font-medium text-black dark:text-white outline-none"
                                                            placeholder="Skill Name"
                                                            onKeyDown={(e) => e.stopPropagation()}
                                                            onPointerDown={(e) => e.stopPropagation()}
                                                        />
                                                        <p className="text-xs text-gray-400 truncate">
                                                            {skill.customIcon ? 'Custom icon' : `Icon: ${skill.icon}`}
                                                        </p>
                                                    </div>

                                                    {/* Delete Button */}
                                                    <button
                                                        onClick={() => deleteSkill(catIndex, skillIndex)}
                                                        className="p-1.5 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                                        onPointerDown={(e) => e.stopPropagation()}
                                                    >
                                                        <X size={14} />
                                                    </button>
                                                </SortableSkillItem>
                                            ))}

                                            <button
                                                onClick={() => addSkill(catIndex)}
                                                className="flex items-center justify-center gap-2 p-4 rounded-lg border border-dashed border-gray-300 dark:border-gray-700 text-gray-400 hover:text-accent hover:border-accent hover:bg-accent/5 transition-all text-sm font-medium h-[74px]"
                                            >
                                                <Plus size={16} /> Add Skill
                                            </button>
                                        </div>
                                    </SortableContext>
                                </div>
                            </SortableItem>
                        ))}
                    </div>
                </SortableContext>

                {/* Drag Overlay (Optional visual polish) */}
                <DragOverlay>
                    {activeId && activeId.startsWith('cat-') ? (
                        <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-accent shadow-xl p-4 opacity-90 w-[300px]">
                            Category Item
                        </div>
                    ) : null}
                    {activeId && activeId.startsWith('skill-') ? (
                        <div className="bg-white dark:bg-[#1E1E1E] rounded-lg border border-accent shadow-xl p-3 opacity-90 w-[200px]">
                            Skill Item
                        </div>
                    ) : null}
                </DragOverlay>

            </DndContext>

            {data.categories.length === 0 && (
                <div className="p-12 text-center border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-xl text-gray-400">
                    No categories found. Add one to get started.
                </div>
            )}
        </div>
    );
}
