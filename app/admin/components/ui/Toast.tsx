'use client';

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertCircle, X, Info, AlertTriangle } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

interface Toast {
    id: string;
    message: string;
    type: ToastType;
}

interface ToastContextType {
    showToast: (message: string, type: ToastType) => void;
    success: (message: string) => void;
    error: (message: string) => void;
    info: (message: string) => void;
    warning: (message: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function useToast() {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast must be used within a ToastProvider');
    }
    return context;
}

export function ToastProvider({ children }: { children: ReactNode }) {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const removeToast = useCallback((id: string) => {
        setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, []);

    const showToast = useCallback((message: string, type: ToastType) => {
        const id = Math.random().toString(36).substring(2, 9);
        setToasts((prev) => [...prev, { id, message, type }]);

        // Auto remove after 5 seconds
        setTimeout(() => {
            removeToast(id);
        }, 5000);
    }, [removeToast]);

    const success = (message: string) => showToast(message, 'success');
    const error = (message: string) => showToast(message, 'error');
    const info = (message: string) => showToast(message, 'info');
    const warning = (message: string) => showToast(message, 'warning');

    return (
        <ToastContext.Provider value={{ showToast, success, error, info, warning }}>
            {children}
            <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none">
                <AnimatePresence mode="popLayout">
                    {toasts.map((toast) => (
                        <ToastItem key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
                    ))}
                </AnimatePresence>
            </div>
        </ToastContext.Provider>
    );
}

const toastIcons = {
    success: <CheckCircle2 size={20} className="text-green-500" />,
    error: <AlertCircle size={20} className="text-red-500" />,
    info: <Info size={20} className="text-blue-500" />,
    warning: <AlertTriangle size={20} className="text-amber-500" />,
};

const toastStyles = {
    success: 'border-green-500/20 bg-green-50/90 dark:bg-green-900/20 text-green-800 dark:text-green-200',
    error: 'border-red-500/20 bg-red-50/90 dark:bg-red-900/20 text-red-800 dark:text-red-200',
    info: 'border-blue-500/20 bg-blue-50/90 dark:bg-blue-900/20 text-blue-800 dark:text-blue-200',
    warning: 'border-amber-500/20 bg-amber-50/90 dark:bg-amber-900/20 text-amber-800 dark:text-amber-200',
};

function ToastItem({ toast, onClose }: { toast: Toast; onClose: () => void }) {
    return (
        <motion.div
            layout
            initial={{ opacity: 0, x: 50, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 20, scale: 0.9 }}
            className={`pointer-events-auto min-w-[300px] max-w-sm rounded-lg shadow-lg border p-4 backdrop-blur-md flex items-start gap-3 relative overflow-hidden ${toastStyles[toast.type]}`}
        >
            <div className="flex-shrink-0 mt-0.5">{toastIcons[toast.type]}</div>
            <p className="flex-1 text-sm font-medium pr-2">{toast.message}</p>
            <button
                onClick={onClose}
                className="p-1 hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition-colors flex-shrink-0"
            >
                <X size={14} />
            </button>

            {/* Animated Perimeter Border */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
                <motion.rect
                    x="0"
                    y="0"
                    width="100%"
                    height="100%"
                    rx="8"
                    fill="transparent"
                    strokeWidth="2"
                    stroke="currentColor"
                    className={`opacity-40 ${toast.type === 'success' ? 'text-green-500' :
                        toast.type === 'error' ? 'text-red-500' :
                            toast.type === 'info' ? 'text-blue-500' :
                                'text-amber-500'
                        }`}
                    initial={{ pathLength: 1 }}
                    animate={{ pathLength: 0 }}
                    transition={{ duration: 5, ease: "linear" }}
                />
            </svg>
        </motion.div>
    );
}
