'use client';

import { useState, Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Lock, ArrowRight, AlertCircle, ShieldCheck, User, Eye, EyeOff, Loader2, Info } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import ThemeToggle from '@/components/ThemeToggle';

function LoginForm() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [website, setWebsite] = useState(''); // Honeypot field
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();
    const searchParams = useSearchParams();
    const from = searchParams.get('from') || '/admin';

    // Auto-hide field errors after 3 seconds
    useEffect(() => {
        if (Object.keys(fieldErrors).length > 0) {
            const timer = setTimeout(() => {
                setFieldErrors({});
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [fieldErrors]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setFieldErrors({});

        // Custom validation
        const errors: { email?: string; password?: string } = {};
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!email) {
            errors.email = 'Please enter your email';
        } else if (!emailRegex.test(email)) {
            errors.email = 'Please enter a valid email address';
        }

        if (!password) errors.password = 'Please enter your password';

        if (Object.keys(errors).length > 0) {
            setFieldErrors(errors);
            return;
        }

        setIsLoading(true);

        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password, website }),
            });

            if (res.ok) {
                router.push(from);
                router.refresh();
                // We DON'T set isLoading(false) here so the spinner stays 
                // until the next page actually loads.
            } else {
                const data = await res.json();
                setError(data.error || 'Invalid credentials');
                setIsLoading(false);
            }
        } catch (err) {
            setError('Something went wrong. Please try again.');
            setIsLoading(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
            className="w-full max-w-md relative z-10"
        >
            <div className="bg-white dark:bg-[#1E1E1E] rounded-2xl shadow-xl dark:shadow-2xl border border-gray-100 dark:border-gray-800 p-8 md:p-10 overflow-hidden">

                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center gap-2 text-accent text-sm font-medium mb-4">
                        <ShieldCheck size={16} />
                        <span>Secure Area</span>
                    </div>
                    <h1 className="text-3xl font-bold text-black dark:text-white mb-2 tracking-tight">
                        Start Creating
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400">
                        Enter your credentials to access the portfolio CMS.
                    </p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                    {/* Honeypot field - hidden from users */}
                    <div className="hidden" aria-hidden="true">
                        <input
                            type="text"
                            name="website"
                            value={website}
                            onChange={(e) => setWebsite(e.target.value)}
                            tabIndex={-1}
                            autoComplete="off"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label
                            htmlFor="email"
                            className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                        >
                            Email
                        </label>
                        <div className="relative">
                            <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                            <motion.input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => {
                                    setEmail(e.target.value);
                                    if (fieldErrors.email) setFieldErrors(prev => ({ ...prev, email: undefined }));
                                }}
                                animate={fieldErrors.email ? { x: [-2, 2, -2, 2, 0] } : {}}
                                transition={{ duration: 0.4 }}
                                className={`w-full pl-11 pr-4 py-3 rounded-lg bg-gray-50 dark:bg-[#2A2A2A] border ${fieldErrors.email ? 'border-red-500/50 ring-2 ring-red-500/10' : 'border-gray-200 dark:border-gray-700'} focus:ring-2 focus:ring-accent/20 focus:border-accent text-black dark:text-white placeholder-gray-400 outline-none transition-all`}
                                placeholder="admin@example.com"
                            />

                            <AnimatePresence>
                                {fieldErrors.email && (
                                    <motion.div
                                        initial={{ opacity: 0, x: 10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: 10 }}
                                        className="absolute -bottom-5 left-1 flex items-center gap-1 text-red-500 dark:text-red-400 text-[10px] font-medium pointer-events-none"
                                    >
                                        <div className="w-1 h-1 rounded-full bg-current animate-pulse" />
                                        {fieldErrors.email}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label
                            htmlFor="password"
                            className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                        >
                            Password
                        </label>
                        <div className="relative">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                            <motion.input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => {
                                    setPassword(e.target.value);
                                    if (fieldErrors.password) setFieldErrors(prev => ({ ...prev, password: undefined }));
                                }}
                                animate={fieldErrors.password ? { x: [-2, 2, -2, 2, 0] } : {}}
                                transition={{ duration: 0.4 }}
                                className={`w-full pl-11 pr-12 py-3 rounded-lg bg-gray-50 dark:bg-[#2A2A2A] border ${fieldErrors.password ? 'border-red-500/50 ring-2 ring-red-500/10' : 'border-gray-200 dark:border-gray-700'} focus:ring-2 focus:ring-accent/20 focus:border-accent text-black dark:text-white placeholder-gray-400 outline-none transition-all`}
                                placeholder="••••••••"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors focus:outline-none"
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>

                            <AnimatePresence>
                                {fieldErrors.password && (
                                    <motion.div
                                        initial={{ opacity: 0, x: 10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: 10 }}
                                        className="absolute -bottom-5 left-1 flex items-center gap-1 text-red-500 dark:text-red-400 text-[10px] font-medium pointer-events-none"
                                    >
                                        <div className="w-1 h-1 rounded-full bg-current animate-pulse" />
                                        {fieldErrors.password}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                        <div className="flex justify-end mt-1">
                            <Link
                                href="/admin/forgot-password"
                                className="text-xs font-medium text-gray-500 hover:text-accent transition-colors"
                            >
                                Forgot Password?
                            </Link>
                        </div>
                    </div>

                    {error && (
                        <div className="flex items-center gap-2 text-red-600 dark:text-red-400 text-sm bg-red-50 dark:bg-red-900/10 p-3 rounded-lg border border-red-100 dark:border-red-900/20">
                            <AlertCircle size={16} />
                            <span>{error}</span>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full flex items-center justify-center gap-2 bg-accent hover:bg-accent-hover text-white font-semibold py-3.5 rounded-lg transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed group shadow-lg shadow-accent/20"
                    >
                        {isLoading ? (
                            <div className="flex items-center gap-2">
                                <Loader2 size={20} className="animate-spin" />
                                <span>Signing in...</span>
                            </div>
                        ) : (
                            <>
                                <span>Sign In</span>
                                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                            </>
                        )}
                    </button>
                </form>
            </div >

            {/* Footer text */}
            < div className="text-center mt-6" >
                <p className="text-xs text-gray-400 dark:text-gray-600">
                    Restricted access. HSN. Portfolio CMS.
                </p>
            </div >
        </motion.div >
    );
}

export default function AdminLogin() {
    return (
        <div className="min-h-screen w-full flex items-center justify-center bg-gray-50 dark:bg-[#121212] p-4 transition-colors">
            {/* Animated Background Obstacles */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <motion.div
                    animate={{
                        x: [0, 100, 0],
                        y: [0, -50, 0],
                        scale: [1, 1.2, 1],
                    }}
                    transition={{
                        duration: 20,
                        repeat: Infinity,
                        repeatType: "reverse",
                    }}
                    className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent/10 rounded-full blur-[100px]"
                />
                <motion.div
                    animate={{
                        x: [0, -150, 0],
                        y: [0, 100, 0],
                        scale: [1, 1.5, 1],
                    }}
                    transition={{
                        duration: 25,
                        repeat: Infinity,
                        repeatType: "reverse",
                        delay: 2,
                    }}
                    className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-purple-500/10 rounded-full blur-[100px]"
                />
                <motion.div
                    animate={{
                        x: [0, 50, 0],
                        y: [0, 50, 0],
                        opacity: [0.3, 0.6, 0.3]
                    }}
                    transition={{
                        duration: 15,
                        repeat: Infinity,
                        repeatType: "reverse",
                        delay: 5,
                    }}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-blue-400/10 rounded-full blur-[80px]"
                />
            </div>

            {/* Theme Toggle - Bottom Right */}
            <div className="fixed bottom-6 right-6 z-50">
                <ThemeToggle />
            </div>

            <Suspense fallback={
                <div className="w-full max-w-md bg-white dark:bg-[#1E1E1E] h-[500px] rounded-2xl animate-pulse shadow-xl border border-gray-100 dark:border-gray-800" />
            }>
                <LoginForm />
            </Suspense>
        </div>
    );
}
