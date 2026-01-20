'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface UnsavedChangesContextType {
    hasUnsavedChanges: boolean;
    setHasUnsavedChanges: (value: boolean) => void;
    warnIfUnsaved: (action: () => void) => void;
}

const UnsavedChangesContext = createContext<UnsavedChangesContextType | undefined>(undefined);

export function useUnsavedChanges() {
    const context = useContext(UnsavedChangesContext);
    if (!context) {
        throw new Error('useUnsavedChanges must be used within an UnsavedChangesProvider');
    }
    return context;
}

export function UnsavedChangesProvider({ children }: { children: React.ReactNode }) {
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
    const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);
    const [showConfirm, setShowConfirm] = useState(false);

    // Handle browser reload/close
    useEffect(() => {
        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            if (hasUnsavedChanges) {
                e.preventDefault();
                e.returnValue = ''; // Standard way to show browser confirmation
            }
        };

        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [hasUnsavedChanges]);

    const warnIfUnsaved = useCallback((action: () => void) => {
        if (hasUnsavedChanges) {
            setPendingAction(() => action);
            setShowConfirm(true);
        } else {
            action();
        }
    }, [hasUnsavedChanges]);

    const handleConfirm = () => {
        setShowConfirm(false);
        setHasUnsavedChanges(false);
        if (pendingAction) {
            pendingAction();
            setPendingAction(null);
        }
    };

    const handleCancel = () => {
        setShowConfirm(false);
        setPendingAction(null);
    };

    return (
        <UnsavedChangesContext.Provider value={{ hasUnsavedChanges, setHasUnsavedChanges, warnIfUnsaved }}>
            {children}

            {/* We could use the ConfirmModal here, but since UnsavedChangesProvider 
                might be used in many places, we can either pass the Modal component 
                or import it here if we're sure about the path. 
                Let's use the UI ConfirmModal. */}
            {showConfirm && (
                <ConfirmModalWrapper
                    isOpen={showConfirm}
                    onClose={handleCancel}
                    onConfirm={handleConfirm}
                />
            )}
        </UnsavedChangesContext.Provider>
    );
}

// Separate component to avoid circular dependency or messy imports in the provider
import ConfirmModal from './ui/ConfirmModal';

function ConfirmModalWrapper({ isOpen, onClose, onConfirm }: { isOpen: boolean; onClose: () => void; onConfirm: () => void }) {
    return (
        <ConfirmModal
            isOpen={isOpen}
            onClose={onClose}
            onConfirm={onConfirm}
            title="Unsaved Changes"
            message="You have unsaved work. Are you sure you want to leave? Your changes will be lost."
            confirmText="Leave Page"
            cancelText="Stay Here"
            variant="danger"
        />
    );
}
