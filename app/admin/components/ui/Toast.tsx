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
            <div className="fixed bottom-8 right-8 z-[100] pointer-events-none flex items-center justify-center">
                <AnimatePresence mode="popLayout">
                    {toasts.slice(-3).map((toast, index, arr) => (
                        <ToastItem
                            key={toast.id}
                            toast={toast}
                            index={arr.length - 1 - index}
                            onClose={() => removeToast(toast.id)}
                        />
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

function ToastItem({ toast, onClose, index }: { toast: Toast; onClose: () => void; index: number }) {
    // Determine stacking position effects
    const scale = 1 - index * 0.05;
    const y = -index * 12;
    const opacity = 1 - index * 0.3;
    const zIndex = 50 - index;

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 20, scale: 0.8, x: 20 }}
            animate={{
                opacity: index >= 3 ? 0 : opacity,
                scale,
                y,
                zIndex,
                x: 0,
                filter: index > 0 ? `blur(${index * 1}px)` : 'none'
            }}
            exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.2 } }}
            transition={{ type: 'spring', stiffness: 500, damping: 40 }}
            className={`absolute bottom-0 right-0 pointer-events-auto min-w-[320px] max-w-sm rounded-xl shadow-2xl border p-4 backdrop-blur-xl flex items-start gap-4 overflow-hidden transition-colors duration-300 ${toastStyles[toast.type]}`}
            style={{ originY: 1 }}
        >
            <div className="flex-shrink-0 mt-0.5 bg-white/20 dark:bg-black/20 p-1.5 rounded-lg">
                {toastIcons[toast.type]}
            </div>
            <div className="flex-1 pt-0.5">
                <p className="text-sm font-semibold pr-2 leading-tight">{toast.message}</p>
                <p className="text-[10px] opacity-60 mt-1 uppercase tracking-wider font-bold">{toast.type}</p>
            </div>
            <button
                onClick={onClose}
                className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition-colors flex-shrink-0 mt-0.5"
            >
                <X size={16} />
            </button>

            {/* Progress Bar (Only for top toast) */}
            {index === 0 && (
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/5 dark:bg-white/5">
                    <motion.div
                        initial={{ width: '100%' }}
                        animate={{ width: '0%' }}
                        transition={{ duration: 5, ease: 'linear' }}
                        className={`h-full ${toast.type === 'success' ? 'bg-green-500' :
                                toast.type === 'error' ? 'text-red-500' :
                                    toast.type === 'info' ? 'bg-blue-500' :
                                        'bg-amber-500'
                            }`}
                        style={{ backgroundColor: 'currentColor' }}
                    />
                </div>
            )}
        </motion.div>
    );
}
