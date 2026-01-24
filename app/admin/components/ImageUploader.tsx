'use client';

import { useState, useRef, useEffect } from 'react';
import { Upload, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import { useToast } from './ui/Toast';

interface ImageUploaderProps {
    value?: string;
    onChange: (url: string) => void;
    label?: string;
    folder?: string;
    subfolder?: string;
}

export default function ImageUploader({ value, onChange, label = "Image", folder, subfolder }: ImageUploaderProps) {
    const [isUploading, setIsUploading] = useState(false);
    const [shouldCompress, setShouldCompress] = useState(false);
    const [preview, setPreview] = useState(value);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const toast = useToast();

    // Update preview when value changes externally or initially
    useEffect(() => {
        setPreview(value);
    }, [value]);

    const [fileInfo, setFileInfo] = useState<{ name: string; size: string | null } | null>(null);

    function formatBytes(bytes: number, decimals = 1) {
        if (!+bytes) return '0 B';
        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
    }

    useEffect(() => {
        if (!value) {
            setFileInfo(null);
            return;
        }

        // Decode filename from URL and remove timestamps if possible (or just take last part)
        // Usually Supabase adds 'folder/filename.ext'. We take the last part.
        let name = value.split('/').pop() || 'Unknown';
        try {
            name = decodeURIComponent(name);
            name = name.replace(/^\d+-/, '');
        } catch (error) { }

        const info = { name, size: null as string | null };
        setFileInfo(info);

        fetch(value, { method: 'HEAD' })
            .then(res => {
                const size = res.headers.get('content-length');
                if (size) {
                    setFileInfo(prev => prev ? { ...prev, size: formatBytes(parseInt(size)) } : null);
                }
            })
            .catch(err => console.error('Error fetching image size:', err));
    }, [value]);

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploading(true);

        try {
            const formData = new FormData();
            formData.append('file', file);
            if (folder) formData.append('folder', folder);
            if (subfolder) formData.append('subfolder', subfolder);
            if (value) formData.append('oldUrl', value);
            formData.append('compress', shouldCompress.toString());

            const endpoint = folder === 'icons' || folder === 'skills' ? '/api/upload/icon' : '/api/upload';
            const res = await fetch(endpoint, {
                method: 'POST',
                body: formData,
            });

            const data = await res.json();

            if (data.success) {
                onChange(data.url);
                // Pre-set size and new extension
                const newName = shouldCompress
                    ? file.name.replace(/\.[^/.]+$/, "") + ".webp"
                    : file.name;
                setFileInfo({
                    name: newName,
                    size: "Processing..."
                });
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

    // ... existing handleRemove ...

    const handleRemove = () => {
        onChange('');
    };

    return (
        <div className="space-y-3">
            {label && (
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    {label}
                </label>
            )}

            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleUpload}
                className="hidden"
            />

            {!preview ? (
                <div
                    onClick={() => fileInputRef.current?.click()}
                    className="relative w-full h-48 border-2 border-dashed border-gray-200 dark:border-gray-700 hover:border-accent dark:hover:border-accent/50 bg-gray-50 dark:bg-[#121212] hover:bg-white dark:hover:bg-[#1A1A1A] rounded-xl flex flex-col items-center justify-center gap-3 transition-all cursor-pointer group"
                >
                    <div className="p-3 bg-white dark:bg-[#1E1E1E] rounded-full shadow-sm group-hover:scale-110 transition-transform text-gray-400 group-hover:text-accent">
                        {isUploading ? <Loader2 size={24} className="animate-spin" /> : <Upload size={24} />}
                    </div>
                    <div className="text-center space-y-1">
                        <p className="text-sm font-medium text-gray-900 dark:text-white group-hover:text-accent transition-colors">
                            {isUploading ? 'Uploading...' : 'Click to upload image'}
                        </p>
                        <p className="text-xs text-gray-400">SVG, PNG, JPG or GIF (max. 5MB)</p>
                    </div>
                </div>
            ) : (
                <div className="relative w-full h-48 bg-gray-900 rounded-xl overflow-hidden group border border-gray-200 dark:border-gray-800">
                    <img src={preview} alt="Preview" className="w-full h-full object-cover opacity-90 transition-opacity group-hover:opacity-100" />

                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 backdrop-blur-[2px]">
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-lg backdrop-blur-md transition-colors"
                            title="Change Image"
                        >
                            <Upload size={18} />
                        </button>
                        <button
                            onClick={handleRemove}
                            className="p-2 bg-red-500/80 hover:bg-red-500 text-white rounded-lg backdrop-blur-md transition-colors"
                            title="Remove Image"
                        >
                            <X size={18} />
                        </button>
                    </div>
                </div>
            )}

            {!preview && !isUploading && (
                <div className="flex items-center gap-2 px-1">
                    <input
                        type="checkbox"
                        id={`compress-${label.replace(/\s+/g, '-').toLowerCase()}`}
                        checked={shouldCompress}
                        onChange={(e) => setShouldCompress(e.target.checked)}
                        className="w-3.5 h-3.5 rounded border-gray-300 text-accent focus:ring-accent accent-accent"
                    />
                    <label
                        htmlFor={`compress-${label.replace(/\s+/g, '-').toLowerCase()}`}
                        className="text-[11px] font-medium text-gray-500 dark:text-gray-400 cursor-pointer select-none"
                    >
                        Compress image (WebP, optimized)
                    </label>
                </div>
            )}

            {/* File Info or Fallback URL Input */}
            {value && fileInfo ? (
                <div className="flex items-center justify-between px-3 py-2 bg-gray-50 dark:bg-[#121212] border border-gray-200 dark:border-gray-700 rounded-lg text-xs group hover:border-accent/30 transition-colors">
                    <div className="flex items-center gap-2 min-w-0">
                        <ImageIcon size={14} className="text-gray-400 flex-shrink-0" />
                        <span className="font-medium text-gray-700 dark:text-gray-300 truncate" title={fileInfo.name}>{fileInfo.name}</span>
                    </div>
                    {fileInfo.size && (
                        <span className="text-gray-400 font-mono ml-2 flex-shrink-0 text-[10px]">{fileInfo.size}</span>
                    )}
                </div>
            ) : (
                <div className="relative">
                    <input
                        type="text"
                        value={value || ''}
                        onChange={(e) => onChange(e.target.value)}
                        placeholder="Or paste image URL..."
                        className="w-full pl-9 pr-3 py-2 bg-transparent border-b border-gray-200 dark:border-gray-700 text-xs text-gray-600 dark:text-gray-400 focus:border-accent outline-none transition-colors placeholder:text-gray-300 dark:placeholder:text-gray-600"
                    />
                    <ImageIcon size={14} className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" />
                </div>
            )}
        </div>
    );
}
