/**
 * Project Card Component - Displays a project in the list view
 */

import { Project } from '@/types';
import { Pencil, Trash2, ChevronUp, ChevronDown, Eye, EyeOff } from 'lucide-react';

interface ProjectCardProps {
    project: Project;
    index: number;
    totalProjects: number;
    onEdit: (project: Project) => void;
    onDelete: (id: string) => void;
    onMove: (index: number, direction: 'up' | 'down') => void;
    onToggleVisibility: (id: string) => void;
}

export default function ProjectCard({
    project,
    index,
    totalProjects,
    onEdit,
    onDelete,
    onMove,
    onToggleVisibility
}: ProjectCardProps) {
    return (
        <div className="p-4 flex items-center gap-4 hover:bg-gray-50 dark:hover:bg-[#2A2A2A] transition-colors group">
            {/* Move Controls */}
            <div className="flex flex-col gap-1 text-gray-400">
                <button
                    onClick={() => onMove(index, 'up')}
                    disabled={index === 0}
                    className="hover:text-accent disabled:opacity-30 disabled:hover:text-gray-400"
                    aria-label="Move up"
                >
                    <ChevronUp size={16} />
                </button>
                <button
                    onClick={() => onMove(index, 'down')}
                    disabled={index === totalProjects - 1}
                    className="hover:text-accent disabled:opacity-30 disabled:hover:text-gray-400"
                    aria-label="Move down"
                >
                    <ChevronDown size={16} />
                </button>
            </div>

            {/* Thumbnail */}
            <div className="w-16 h-12 bg-gray-100 dark:bg-black rounded-md overflow-hidden relative border border-gray-200 dark:border-gray-700 flex-shrink-0">
                {project.thumbnail ? (
                    <img src={project.thumbnail} alt={project.title} className="w-full h-full object-cover" />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">No Img</div>
                )}
            </div>

            {/* Project Info */}
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                    <h3 className="font-medium text-black dark:text-white truncate">{project.title}</h3>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{project.shortDescription}</p>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                    onClick={() => onToggleVisibility(project.id)}
                    className={`p-2 rounded-lg transition-colors ${project.visibility
                        ? 'text-gray-500 hover:text-accent hover:bg-blue-50 dark:hover:bg-blue-900/10'
                        : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800'
                        }`}
                    title={project.visibility ? 'Hide from portfolio' : 'Show in portfolio'}
                    aria-label={project.visibility ? 'Hide project' : 'Show project'}
                >
                    {project.visibility ? <Eye size={18} /> : <EyeOff size={18} />}
                </button>
                <button
                    onClick={() => onEdit(project)}
                    className="p-2 text-gray-500 hover:text-accent hover:bg-blue-50 dark:hover:bg-blue-900/10 rounded-lg transition-colors"
                    title="Edit"
                    aria-label="Edit project"
                >
                    <Pencil size={18} />
                </button>
                <button
                    onClick={() => onDelete(project.id)}
                    className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-lg transition-colors"
                    title="Delete"
                    aria-label="Delete project"
                >
                    <Trash2 size={18} />
                </button>
            </div>
        </div>
    );
}
