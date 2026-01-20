'use client';

import { useState, useEffect, useRef } from 'react';
import { Upload, FileText, Loader2, Download, Trash2, CheckCircle, AlertCircle } from 'lucide-react';
import { useToast } from './ui/Toast';
import ConfirmModal from './ui/ConfirmModal';
import { useUnsavedChanges } from './UnsavedChangesProvider';

interface ResumeData {
    file_url: string;
    file_name: string;
    file_size: number;
    uploaded_at: string;
    updated_at: string;
}

export default function ResumeManager() {
    const [resumeData, setResumeData] = useState<ResumeData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isUploading, setIsUploading] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const toast = useToast();
    const { setHasUnsavedChanges } = useUnsavedChanges();

    // Sync with global unsaved changes state
    useEffect(() => {
        setHasUnsavedChanges(isUploading);
        // Clear global state on unmount
        return () => setHasUnsavedChanges(false);
    }, [isUploading, setHasUnsavedChanges]);

    useEffect(() => {
        loadResume();
    }, []);

    async function loadResume() {
        setIsLoading(true);
        try {
            const res = await fetch('/api/upload/resume');
            const result = await res.json();

            if (result.success && result.data) {
                setResumeData(result.data);
            }
        } catch (error) {
            console.error('Failed to load resume:', error);
            toast.error('Failed to load resume data');
        } finally {
            setIsLoading(false);
        }
    }

    async function processFile(file: File) {
        // Validate file type
        if (file.type !== 'application/pdf') {
            toast.error('Please upload a PDF file');
            return;
        }

        // Validate file size (10MB)
        if (file.size > 10 * 1024 * 1024) {
            toast.error('File size must be less than 10MB');
            return;
        }

        setIsUploading(true);

        try {
            const formData = new FormData();
            formData.append('file', file);

            const res = await fetch('/api/upload/resume', {
                method: 'POST',
                body: formData,
            });

            const data = await res.json();

            if (data.success) {
                toast.success('Resume uploaded successfully!');
                await loadResume(); // Reload data
            } else {
                toast.error(data.error || 'Upload failed');
            }
        } catch (error) {
            console.error('Upload error:', error);
            toast.error('Failed to upload resume');
        } finally {
            setIsUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    }

    async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (file) processFile(file);
    }

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);

        const file = e.dataTransfer.files?.[0];
        if (file) processFile(file);
    };

    function formatFileSize(bytes: number): string {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    }

    function formatDate(dateString: string): string {
        return new Date(dateString).toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    const hasResume = resumeData && resumeData.file_url && resumeData.file_url !== '';

    if (isLoading) {
        return (
            <div className="flex justify-center items-center p-12">
                <Loader2 className="animate-spin text-gray-400" size={32} />
            </div>
        );
    }

    return (
        <div className="space-y-8 max-w-3xl mx-auto">
            {/* Delete Confirmation Modal */}
            <ConfirmModal
                isOpen={showDeleteConfirm}
                onClose={() => setShowDeleteConfirm(false)}
                onConfirm={() => {
                    // TODO: Implement delete
                    setShowDeleteConfirm(false);
                    toast.info('Delete functionality coming soon');
                }}
                title="Delete Resume?"
                message="Are you sure you want to remove the current resume? This action cannot be undone."
                confirmText="Delete"
                variant="danger"
            />

            {/* Header */}
            <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm p-6">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center">
                            <FileText className="text-accent" size={24} />
                        </div>
                        <div>
                            <h2 className="text-xl font-semibold dark:text-white">Resume / CV</h2>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Manage your downloadable resume
                            </p>
                        </div>
                    </div>

                    {hasResume && (
                        <div className="flex items-center gap-2 text-sm">
                            <CheckCircle className="text-green-500" size={16} />
                            <span className="text-gray-600 dark:text-gray-400">Active</span>
                        </div>
                    )}
                </div>

                {/* Current Resume Info */}
                {hasResume ? (
                    <div className="bg-gray-50 dark:bg-[#2A2A2A] rounded-lg p-5 space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">File Name</p>
                                <p className="text-sm font-medium dark:text-white truncate">{resumeData.file_name}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">File Size</p>
                                <p className="text-sm font-medium dark:text-white">{formatFileSize(resumeData.file_size)}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Last Updated</p>
                                <p className="text-sm font-medium dark:text-white">{formatDate(resumeData.updated_at)}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Public URL</p>
                                <a
                                    href={resumeData.file_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-sm text-accent hover:underline truncate block"
                                >
                                    View File
                                </a>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                            <a
                                href={resumeData.file_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-[#333] hover:bg-gray-200 dark:hover:bg-[#404040] text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium transition-colors"
                            >
                                <Download size={16} />
                                Download
                            </a>
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                disabled={isUploading}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-accent hover:bg-accent-hover text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                            >
                                {isUploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                                Replace
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-12">
                        <AlertCircle className="mx-auto text-gray-400 mb-4" size={48} />
                        <p className="text-gray-500 dark:text-gray-400 mb-6">No resume uploaded yet</p>
                    </div>
                )}
            </div>

            {/* Upload Section */}
            <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm p-6">
                <h3 className="text-lg font-semibold dark:text-white mb-4">
                    {hasResume ? 'Upload New Version' : 'Upload Resume'}
                </h3>

                <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => !isUploading && fileInputRef.current?.click()}
                    className={`w-full flex flex-col items-center justify-center gap-3 p-8 border-2 border-dashed rounded-xl transition-all cursor-pointer ${isDragging
                        ? 'border-accent bg-accent/5 scale-[0.99]'
                        : 'border-gray-300 dark:border-gray-700 hover:border-accent hover:bg-accent/5'
                        } ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                    <div className={`p-4 rounded-full transition-colors pointer-events-none ${isDragging ? 'bg-accent/10 text-accent' : 'bg-gray-100 dark:bg-gray-800 text-gray-400'}`}>
                        {isUploading ? (
                            <Loader2 size={40} className="animate-spin text-accent" />
                        ) : (
                            <Upload size={40} />
                        )}
                    </div>
                    <div className="text-center pointer-events-none">
                        <p className="text-sm font-medium dark:text-white mb-1">
                            {isUploading ? 'Uploading...' : isDragging ? 'Drop PDF now' : 'Click to upload or drag and drop'}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                            PDF only, maximum 10MB
                        </p>
                    </div>
                </div>

                <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,application/pdf"
                    onChange={handleUpload}
                    className="hidden"
                />

                <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-900/20 rounded-lg">
                    <p className="text-sm text-blue-800 dark:text-blue-300">
                        <strong>Note:</strong> Your resume will be publicly accessible via the download button on your portfolio.
                    </p>
                </div>
            </div>
        </div>
    );
}
