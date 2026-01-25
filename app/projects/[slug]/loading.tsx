export default function ProjectLoading() {
    return (
        <div className="min-h-screen bg-background">
            {/* Header Skeleton */}
            <div className="container mx-auto px-section-x py-12 animate-pulse">
                {/* Back Button */}
                <div className="h-10 w-32 bg-border/30 rounded-lg mb-8" />

                {/* Title & Metadata */}
                <div className="space-y-4 mb-8">
                    <div className="h-12 w-3/4 bg-border/50 rounded-lg" />
                    <div className="h-6 w-1/2 bg-border/30 rounded-lg" />
                </div>

                {/* Tech Stack Pills */}
                <div className="flex flex-wrap gap-2 mb-8">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="h-8 w-24 bg-border/30 rounded-full" />
                    ))}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4 mb-12">
                    <div className="h-12 w-32 bg-border/40 rounded-lg" />
                    <div className="h-12 w-32 bg-border/40 rounded-lg" />
                </div>
            </div>

            {/* Screenshots Carousel Skeleton */}
            <div className="container mx-auto px-section-x mb-16">
                <div className="flex gap-4 justify-center items-center py-4">
                    {[1, 2, 3].map((i) => (
                        <div
                            key={i}
                            className="flex-shrink-0 w-[280px] md:w-[320px] h-[400px] md:h-[480px] bg-border/20 rounded-2xl animate-pulse"
                            style={{ animationDelay: `${i * 0.1}s` }}
                        />
                    ))}
                </div>

                {/* Navigation Controls Skeleton */}
                <div className="flex items-center justify-center gap-6 mt-8">
                    <div className="h-12 w-32 bg-border/30 rounded-full" />
                    <div className="h-6 w-16 bg-border/30 rounded" />
                    <div className="h-12 w-32 bg-border/30 rounded-full" />
                </div>
            </div>

            {/* Content Sections Skeleton */}
            <div className="container mx-auto px-section-x pb-20 space-y-12 animate-pulse">
                {/* Overview Section */}
                <div className="space-y-4">
                    <div className="h-8 w-48 bg-border/50 rounded-lg" />
                    <div className="space-y-2">
                        <div className="h-4 w-full bg-border/20 rounded" />
                        <div className="h-4 w-full bg-border/20 rounded" />
                        <div className="h-4 w-3/4 bg-border/20 rounded" />
                    </div>
                </div>

                {/* Role & Responsibilities */}
                <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                        <div className="h-8 w-32 bg-border/50 rounded-lg" />
                        <div className="space-y-2">
                            <div className="h-4 w-full bg-border/20 rounded" />
                            <div className="h-4 w-5/6 bg-border/20 rounded" />
                        </div>
                    </div>
                    <div className="space-y-4">
                        <div className="h-8 w-48 bg-border/50 rounded-lg" />
                        <div className="space-y-2">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="h-4 w-full bg-border/20 rounded" />
                            ))}
                        </div>
                    </div>
                </div>

                {/* Challenges Section */}
                <div className="space-y-4">
                    <div className="h-8 w-40 bg-border/50 rounded-lg" />
                    <div className="space-y-4">
                        {[1, 2].map((i) => (
                            <div key={i} className="p-6 bg-border/10 rounded-2xl space-y-3">
                                <div className="h-6 w-3/4 bg-border/30 rounded" />
                                <div className="h-4 w-full bg-border/20 rounded" />
                                <div className="h-4 w-5/6 bg-border/20 rounded" />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Outcomes Section */}
                <div className="space-y-4">
                    <div className="h-8 w-32 bg-border/50 rounded-lg" />
                    <div className="space-y-2">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="h-4 w-full bg-border/20 rounded" />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
