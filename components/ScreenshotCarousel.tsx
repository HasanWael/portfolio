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
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isHovered, setIsHovered] = useState(false);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [startX, setStartX] = useState(0);
    const [scrollLeft, setScrollLeft] = useState(0);
    const scrollContainerRef = useRef<HTMLDivElement>(null);

    const itemsLength = screenshots.length;
    const checkInterval = 5000;
    const autoplayRef = useRef<NodeJS.Timeout | null>(null);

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
        const scrollLeft = container.scrollLeft;
        const maxScroll = container.scrollWidth - container.clientWidth;

        setCanScrollLeft(scrollLeft > 10); // Small threshold for floating point
        setCanScrollRight(scrollLeft < maxScroll - 10);

        // Calculate current index based on scroll position
        if (container.children.length > 0) {
            const firstChild = container.children[0] as HTMLElement;
            const itemWidth = firstChild.offsetWidth;
            const gap = 16; // 1rem gap
            const newIndex = Math.round(scrollLeft / (itemWidth + gap));
            setCurrentIndex(Math.min(newIndex, itemsLength - 1));
        }
    }, [itemsLength]);

    // Scroll to specific index
    const scrollToIndex = useCallback((index: number) => {
        if (!scrollContainerRef.current) return;

        const container = scrollContainerRef.current;
        if (container.children.length === 0) return;

        const targetChild = container.children[index] as HTMLElement;
        if (!targetChild) return;

        targetChild.scrollIntoView({
            behavior: 'smooth',
            block: 'nearest',
            inline: 'center'
        });
    }, []);

    const nextSlide = useCallback(() => {
        const nextIndex = Math.min(currentIndex + 1, itemsLength - 1);
        scrollToIndex(nextIndex);
    }, [currentIndex, itemsLength, scrollToIndex]);

    const prevSlide = useCallback(() => {
        const nextIndex = Math.max(currentIndex - 1, 0);
        scrollToIndex(nextIndex);
    }, [currentIndex, scrollToIndex]);

    // Autoplay
    useEffect(() => {
        if (!isHovered && canScrollRight) {
            autoplayRef.current = setInterval(() => {
                if (canScrollRight) {
                    nextSlide();
                } else {
                    // Loop back to start
                    scrollToIndex(0);
                }
            }, checkInterval);
        }
        return () => {
            if (autoplayRef.current) clearInterval(autoplayRef.current);
        };
    }, [isHovered, canScrollRight, nextSlide, scrollToIndex]);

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
            <div className="relative">
                <div
                    ref={scrollContainerRef}
                    onMouseDown={handleMouseDown}
                    onMouseUp={handleMouseUp}
                    onMouseMove={handleMouseMove}
                    onMouseLeave={handleMouseLeave}
                    className={`flex gap-4 overflow-x-auto pb-4 scroll-smooth snap-x snap-mandatory hide-scrollbar items-center ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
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
                            onClick={() => onImageClick(idx)}
                            className="flex-shrink-0 cursor-pointer group snap-center"
                        >
                            {screenshot !== "/placeholder-screenshot.png" ? (
                                <img
                                    src={screenshot}
                                    alt={`${title} screenshot ${idx + 1}`}
                                    className="h-[400px] md:h-[480px] w-auto object-contain rounded-2xl border border-border/30 transition-shadow"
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

            {/* Controls - Only show if there's navigation */}
            {showNavigation && (
                <div className="flex items-center justify-center gap-6">
                    <button
                        onClick={prevSlide}
                        disabled={!canScrollLeft}
                        className="group bg-surface dark:bg-foreground/10 hover:bg-surface-elevated dark:hover:bg-foreground/20 text-foreground px-5 py-3 rounded-full transition-all active:scale-95 flex items-center gap-2 border border-border shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <ChevronLeft className="w-4 h-4" />
                        <span className="text-sm font-medium">Previous</span>
                    </button>

                    <span className="text-base font-bold tracking-wider text-foreground tabular-nums">
                        {currentIndex + 1} / {itemsLength}
                    </span>

                    <button
                        onClick={nextSlide}
                        disabled={!canScrollRight}
                        className="group bg-surface dark:bg-foreground/10 hover:bg-surface-elevated dark:hover:bg-foreground/20 text-foreground px-5 py-3 rounded-full transition-all active:scale-95 flex items-center gap-2 border border-border shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <span className="text-sm font-medium">Next</span>
                        <ChevronRight className="w-4 h-4" />
                    </button>
                </div>
            )}

            {/* Add CSS to hide scrollbar */}
            <style jsx>{`
                .hide-scrollbar::-webkit-scrollbar {
                    display: none;
                }
            `}</style>
        </div>
    );
}
