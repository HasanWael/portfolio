'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { LogOut, Loader2 } from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';
import { ToastProvider } from '../components/ui/Toast';
import { UnsavedChangesProvider, useUnsavedChanges } from '../components/UnsavedChangesProvider';

function LogoutButton({ isLoggingOut, setIsLoggingOut }: { isLoggingOut: boolean; setIsLoggingOut: (v: boolean) => void }) {
    const router = useRouter();
    const { warnIfUnsaved } = useUnsavedChanges();

    const handleLogout = async () => {
        warnIfUnsaved(async () => {
            setIsLoggingOut(true);
            try {
                await fetch('/api/auth/logout', { method: 'POST' });
                router.push('/admin/login');
            } catch (error) {
                console.error('Logout failed', error);
                setIsLoggingOut(false);
            }
        });
    };

    return (
        <button
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-red-600 dark:hover:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
            {isLoggingOut ? (
                <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Signing Out...</span>
                </>
            ) : (
                <>
                    <LogOut size={16} />
                    <span>Sign Out</span>
                </>
            )}
        </button>
    );
}

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    return (
        <ToastProvider>
            <UnsavedChangesProvider>
                <div className="min-h-screen bg-gray-50 dark:bg-[#121212] transition-colors">
                    <header className="sticky top-0 z-50 bg-white/80 dark:bg-[#1E1E1E]/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800">
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                            <div className="flex items-center justify-between h-16">
                                <div className="flex items-center gap-3">
                                    <Link
                                        href="/"
                                        className="text-2xl font-bold text-black dark:text-white hover:text-accent dark:hover:text-accent transition-colors"
                                        style={{ fontFamily: 'var(--font-playfair)' }}
                                    >
                                        HSN.
                                    </Link>
                                </div>

                                <div className="flex items-center gap-4">
                                    <LogoutButton isLoggingOut={isLoggingOut} setIsLoggingOut={setIsLoggingOut} />
                                </div>
                            </div>
                        </div>
                    </header>

                    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                        {children}
                    </main>

                    {/* Theme Toggle - Bottom Right */}
                    <div className="fixed bottom-6 right-6 z-50">
                        <ThemeToggle />
                    </div>
                </div>
            </UnsavedChangesProvider>
        </ToastProvider>
    );
}
