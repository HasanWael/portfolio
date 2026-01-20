/**
 * Tech Stack Input Component - Manages tech stack tags with colors
 */

import { useState } from 'react';
import { Plus, X, GripVertical } from 'lucide-react';
import { Project } from '@/types';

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

interface TechStackInputProps {
    tags: { label: string; color: string }[];
    onChange: (tags: { label: string; color: string }[]) => void;
    allProjects?: Project[];
}

export default function TechStackInput({ tags, onChange, allProjects }: TechStackInputProps) {
    const [inputValue, setInputValue] = useState('');
    const [selectedColor, setSelectedColor] = useState(PRESET_COLORS[0]);
    const [editingIndex, setEditingIndex] = useState<number | null>(null);
    const [editLabel, setEditLabel] = useState('');
    const [editColor, setEditColor] = useState(PRESET_COLORS[0]);
    const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
    const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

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
    const getAllUsedTags = (): { label: string; color: string }[] => {
        if (!allProjects) return [];

        const tagMap = new Map<string, { label: string; color: string }>();

        allProjects.forEach(project => {
            if (project.techStack) {
                project.techStack.forEach(tag => {
                    const key = tag.label.toLowerCase();
                    if (!tagMap.has(key)) {
                        tagMap.set(key, tag);
                    }
                });
            }
        });

        const currentTagLabels = tags.map(t => t.label.toLowerCase());
        return Array.from(tagMap.values())
            .filter(tag => !currentTagLabels.includes(tag.label.toLowerCase()))
            .sort((a, b) => a.label.localeCompare(b.label));
    };

    const frequentlyUsedTags = getAllUsedTags();

    const addFrequentTag = (tag: { label: string; color: string }) => {
        onChange([...tags, tag]);
    };

    return (
        <div className="space-y-3">
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Tech Stack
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
                        aria-label={`Select color ${color}`}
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
