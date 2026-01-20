/**
 * Shared hook for managing entities in CMS
 */

import { useState, useEffect, useCallback } from 'react';
import { useToast } from '../components/ui/Toast';

interface UseEntityManagerOptions<T> {
    fetchFn: () => Promise<T[]>;
    saveFn: (entities: T[]) => Promise<{ success: boolean; error?: string }>;
    onSaveSuccess?: () => void;
}

export function useEntityManager<T extends { id: string }>({
    fetchFn,
    saveFn,
    onSaveSuccess
}: UseEntityManagerOptions<T>) {
    const [entities, setEntities] = useState<T[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const toast = useToast();

    const loadEntities = useCallback(async () => {
        setIsLoading(true);
        try {
            const data = await fetchFn();
            setEntities(data);
        } catch (error) {
            console.error('Failed to load entities:', error);
            toast.error('Failed to load data');
        } finally {
            setIsLoading(false);
        }
    }, [fetchFn, toast]);

    useEffect(() => {
        loadEntities();
    }, [loadEntities]);

    const handleSave = useCallback(async (updatedEntities: T[]) => {
        setIsSaving(true);
        try {
            const result = await saveFn(updatedEntities);
            
            if (result.success) {
                setEntities(updatedEntities);
                setEditingId(null);
                toast.success('Saved successfully');
                onSaveSuccess?.();
            } else {
                toast.error(result.error || 'Failed to save changes');
            }
        } catch (error) {
            console.error('Save error:', error);
            toast.error('Failed to save changes');
        } finally {
            setIsSaving(false);
        }
    }, [saveFn, toast, onSaveSuccess]);

    const handleDelete = useCallback((id: string) => {
        setDeleteId(id);
    }, []);

    const handleConfirmDelete = useCallback(async () => {
        if (!deleteId) return;

        const updatedEntities = entities.filter(e => e.id !== deleteId);
        await handleSave(updatedEntities);
        setDeleteId(null);
    }, [deleteId, entities, handleSave]);

    const handleCancelDelete = useCallback(() => {
        setDeleteId(null);
    }, []);

    const handleEdit = useCallback((entity: T) => {
        setEditingId(entity.id);
    }, []);

    const handleCancel = useCallback(() => {
        setEditingId(null);
    }, []);

    return {
        entities,
        setEntities,
        isLoading,
        isSaving,
        editingId,
        setEditingId,
        deleteId,
        handleSave,
        handleDelete,
        handleConfirmDelete,
        handleCancelDelete,
        handleEdit,
        handleCancel,
        loadEntities
    };
}
