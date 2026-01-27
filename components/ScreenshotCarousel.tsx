"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface ScreenshotCarouselProps {
    screenshots: string[];
    title: string;
    onImageClick: (index: number) => void;
}

export default function ScreenshotCarousel({ screenshots, title, onImageClick }: ScreenshotCarouselProps) {
    const [isHovered, setIsHovered] = useState(false);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [startX, setStartX] = useState(0);
    const [scrollLeft, setScrollLeft] = useState(0);
    const scrollContainerRef = useRef<HTMLDivElement>(null);

    // Mouse drag handlers
    const handleMouseDown = (e: React.MouseEvent) => {
        if (!scrollContainerRef.current) return;
        setIsDragging(true);
        setStartX(e.pageX - scrollContainerRef.current.offsetLeft);
        setScrollLeft(scrollContainerRef.current.scrollLeft);
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDragging || !scrollContainerRef.current) return;
        e.preventDefault();
        const x = e.pageX - scrollContainerRef.current.offsetLeft;
        const walk = (x - startX) * 2; // Multiply for faster scroll
        scrollContainerRef.current.scrollLeft = scrollLeft - walk;
    };

    const handleMouseLeave = () => {
        setIsDragging(false);
    };

    // Touch drag handlers
    const handleTouchStart = (e: React.TouchEvent) => {
        if (!scrollContainerRef.current) return;
        setIsDragging(true);
        setStartX(e.touches[0].clientX - scrollContainerRef.current.offsetLeft);
        setScrollLeft(scrollContainerRef.current.scrollLeft);
    };

    const handleTouchEnd = () => {
        setIsDragging(false);
    };

    const handleTouchMove = (e: React.TouchEvent) => {
        if (!isDragging || !scrollContainerRef.current) return;
        e.preventDefault();
        const x = e.touches[0].clientX - scrollContainerRef.current.offsetLeft;
        const walk = (x - startX) * 2;
        scrollContainerRef.current.scrollLeft = scrollLeft - walk;
    };

    // Check scroll position to enable/disable buttons
    const checkScrollButtons = useCallback(() => {
        if (!scrollContainerRef.current) return;

        const container = scrollContainerRef.current;
        const currentScrollLeft = container.scrollLeft;
        const maxScroll = container.scrollWidth - container.clientWidth;

        setCanScrollLeft(currentScrollLeft > 10);
        setCanScrollRight(currentScrollLeft < maxScroll - 10);
    }, []);

    const scroll = (direction: 'left' | 'right') => {
        if (!scrollContainerRef.current) return;
        const container = scrollContainerRef.current;
        const scrollAmount = container.clientWidth * 0.75;
        const targetScroll = container.scrollLeft + (direction === 'right' ? scrollAmount : -scrollAmount);

        container.scrollTo({
            left: targetScroll,
            behavior: 'smooth'
        });
    };

    // Check scroll state on mount and scroll events
    useEffect(() => {
        const container = scrollContainerRef.current;
        if (!container) return;

        checkScrollButtons();

        const handleScroll = () => {
            checkScrollButtons();
        };

        const handleResize = () => {
            checkScrollButtons();
        };

        container.addEventListener('scroll', handleScroll, { passive: true });
        window.addEventListener('resize', handleResize);

        // Small delay to ensure images are loaded
        const timer = setTimeout(checkScrollButtons, 100);

        return () => {
            container.removeEventListener('scroll', handleScroll);
            window.removeEventListener('resize', handleResize);
            clearTimeout(timer);
        };
    }, [checkScrollButtons]);

    const showNavigation = canScrollLeft || canScrollRight;

    return (
        <div
            className="w-full space-y-8 select-none"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {/* Carousel Container */}
            <div className="relative group/carousel">
                <div
                    ref={scrollContainerRef}
                    onMouseDown={handleMouseDown}
                    onMouseUp={handleMouseUp}
                    onMouseMove={handleMouseMove}
                    onMouseLeave={handleMouseLeave}
                    onTouchStart={handleTouchStart}
                    onTouchEnd={handleTouchEnd}
                    onTouchMove={handleTouchMove}
                    className={`flex gap-4 overflow-x-auto py-4 px-4 hide-scrollbar items-center ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
                    style={{
                        scrollbarWidth: 'none',
                        msOverflowStyle: 'none',
                        WebkitOverflowScrolling: 'touch',
                        userSelect: isDragging ? 'none' : 'auto'
                    }}
                >
                    {screenshots.map((screenshot, idx) => (
                        <motion.button
                            key={idx}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            onClick={() => !isDragging && onImageClick(idx)}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="flex-shrink-0 cursor-pointer relative"
                        >
                            {screenshot !== "/placeholder-screenshot.png" ? (
                                <img
                                    src={screenshot}
                                    alt={`${title} screenshot ${idx + 1}`}
                                    className="h-[400px] md:h-[480px] w-auto object-contain rounded-2xl border border-border/30 transition-shadow shadow-sm hover:shadow-md"
                                    draggable={false}
                                />
                            ) : (
                                <div className="h-[400px] md:h-[480px] w-[240px] md:w-[280px] flex flex-col items-center justify-center bg-surface-elevated rounded-2xl border border-border/50">
                                    <span className="text-4xl mb-4">📱</span>
                                    <span className="text-text-secondary text-sm">Screen {idx + 1}</span>
                                </div>
                            )}
                        </motion.button>
                    ))}
                </div>

            </div>

            {/* Navigation Buttons (Bottom) */}
            {
                showNavigation && (
                    <div className="flex justify-center gap-4 mt-6">
                        <button
                            onClick={() => scroll('left')}
                            disabled={!canScrollLeft}
                            className="p-3 rounded-full bg-surface border border-border disabled:opacity-50 hover:bg-surface-elevated transition-colors"
                            aria-label="Scroll left"
                        >
                            <ChevronLeft className="w-5 h-5 text-foreground" />
                        </button>
                        <button
                            onClick={() => scroll('right')}
                            disabled={!canScrollRight}
                            className="p-3 rounded-full bg-surface border border-border disabled:opacity-50 hover:bg-surface-elevated transition-colors"
                            aria-label="Scroll right"
                        >
                            <ChevronRight className="w-5 h-5 text-foreground" />
                        </button>
                    </div>
                )
            }

            {/* CSS to hide scrollbar */}
            <style jsx>{`
                .hide-scrollbar::-webkit-scrollbar {
                    display: none;
                }
            `}</style>
        </div >
    );
}
