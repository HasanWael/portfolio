/**
 * Shared Form Button Component
 */

import { Loader2 } from 'lucide-react';
import { ReactNode } from 'react';

interface FormButtonProps {
    onClick: () => void;
    disabled?: boolean;
    loading?: boolean;
    variant?: 'primary' | 'secondary' | 'danger';
    children: ReactNode;
    className?: string;
}

export default function FormButton({
    onClick,
    disabled = false,
    loading = false,
    variant = 'primary',
    children,
    className = ''
}: FormButtonProps) {
    const baseClasses = "px-5 py-2.5 text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed";
    
    const variantClasses = {
        primary: "bg-accent hover:bg-accent-hover text-white",
        secondary: "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white bg-gray-100 dark:bg-[#2A2A2A] hover:bg-gray-200 dark:hover:bg-[#333]",
        danger: "bg-red-600 hover:bg-red-700 text-white"
    };

    return (
        <button
            onClick={onClick}
            disabled={disabled || loading}
            className={`${baseClasses} ${variantClasses[variant]} ${className}`}
        >
            {loading && <Loader2 size={18} className="animate-spin" />}
            {children}
        </button>
    );
}
