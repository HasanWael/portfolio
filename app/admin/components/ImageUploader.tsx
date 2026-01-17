'use client';

import { useState, useRef, useEffect } from 'react';
import { Upload, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import { useToast } from './ui/Toast';

interface ImageUploaderProps {
    value?: string;
    onChange: (url: string) => void;
    label?: string;
}

export default function ImageUploader({ value, onChange, label = "Image" }: ImageUploaderProps) {
    const [isUploading, setIsUploading] = useState(false);
    const [preview, setPreview] = useState(value);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const toast = useToast();

    // Update preview when value changes externally or initially
    useEffect(() => {
        setPreview(value);
    }, [value]);

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploading(true);

        try {
            const formData = new FormData();
            formData.append('file', file);

            const res = await fetch('/api/upload', {
                method: 'POST',
                body: formData,
            });

            const data = await res.json();

            if (data.success) {
                onChange(data.url);
                // setPreview(data.url); // Not strictly needed as useEffect handles it, but good for instant feedback
            } else {
                toast.error('Upload failed: ' + (data.error || 'Unknown error'));
            }
        } catch (error) {
            console.error('Error uploading:', error);
            toast.error('Something went wrong during upload.');
        } finally {
            setIsUploading(false);
            // Reset input so same file can be selected again if needed
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const handleRemove = () => {
        onChange('');
        // setPreview(''); // useEffect will handle
    };

    return (
        <div className="space-y-2">
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                {label}
            </label>

            <div className="flex flex-col sm:flex-row items-start gap-4">
                {/* Preview Area */}
                <div className="relative w-full sm:w-32 h-32 sm:h-24 bg-gray-100 dark:bg-[#121212] border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden flex-shrink-0 flex items-center justify-center group">
                    {preview ? (
                        <>
                            <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                            <button
                                onClick={handleRemove}
                                className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                title="Remove Image"
                            >
                                <X size={12} />
                            </button>
                        </>
                    ) : (
                        <ImageIcon className="text-gray-300 dark:text-gray-600" size={24} />
                    )}
                </div>

                {/* Upload Controls */}
                <div className="flex-1 space-y-2 w-full">
                    <div className="flex items-center gap-2">
                        <input
                            type="text"
                            value={value || ''}
                            onChange={(e) => {
                                onChange(e.target.value);
                            }}
                            placeholder="/uploads/image.jpg"
                            className="flex-1 px-3 py-2 bg-white dark:bg-[#121212] border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-black dark:text-white focus:ring-2 focus:ring-accent/20 focus:border-accent outline-none transition-all"
                        />
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isUploading}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-[#2A2A2A] hover:bg-gray-200 dark:hover:bg-[#333] text-gray-700 dark:text-gray-300 text-sm font-medium rounded-lg transition-colors cursor-pointer"
                        >
                            {isUploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                            {isUploading ? 'Uploading...' : 'Upload Image'}
                        </button>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleUpload}
                            className="hidden"
                        />
                        <p className="text-xs text-gray-400 hidden sm:block">
                            JPG, PNG, WEBP, GIF.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
