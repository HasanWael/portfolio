import Image from "next/image";

export default function HeroSection() {
    return (
        <section
            id="hero"
            className="section-snap relative flex items-center justify-center bg-background min-h-screen overflow-hidden"
        >
            {/* Background subtle pattern */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-30" />

            <div className="container mx-auto px-section-x py-section-y relative z-10">
                <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-0">
                    {/* Left Content */}
                    <div className="flex-1 w-full lg:w-1/2 flex flex-col justify-center">
                        {/* Logo */}
                        <div className="mb-8">
                            <h2 className="text-3xl font-bold tracking-tight text-foreground" style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}>
                                HSN
                                <span className="text-accent">.</span>
                            </h2>
                        </div>

                        {/* Headline */}
                        <h1 className="text-hero font-bold text-foreground leading-tight mb-6">
                            Welcome
                            <br />
                            I&apos;m Hasan
                            <span className="text-accent">.</span>
                        </h1>

                        {/* Role Descriptor */}
                        <p className="text-body text-text-secondary leading-relaxed mb-8 max-w-lg">
                            I&apos;m a{" "}
                            <span className="font-semibold text-foreground">
                                Flutter Developer & UI/UX Engineer
                            </span>{" "}
                            who builds beautiful, functional mobile experiences with
                            intentional design thinking.
                        </p>

                        {/* CTA Buttons */}
                        <div className="flex flex-wrap gap-4">
                            <a
                                href="#projects"
                                className="bg-accent hover:bg-accent-hover text-white px-8 py-4 rounded-lg font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
                            >
                                View My Work
                            </a>
                            <a
                                href="#contact"
                                className="border-2 border-foreground text-foreground hover:bg-foreground hover:text-background px-8 py-4 rounded-lg font-semibold transition-all duration-200"
                            >
                                Get in Touch
                            </a>
                        </div>
                    </div>

                    {/* Right Content - Avatar */}
                    <div className="flex-1 w-full lg:w-1/2 flex justify-center items-center">
                        <div className="relative">
                            {/* Background accent shape */}
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-24 bg-accent/10 -z-10" />

                            {/* Avatar Image */}
                            <div className="relative w-72 h-72 md:w-96 md:h-96">
                                <Image
                                    src="/avatar.png"
                                    alt="Hasan - Flutter Developer & UI/UX Engineer"
                                    fill
                                    className="object-contain"
                                    priority
                                    fetchPriority="high"
                                    loading="eager"
                                    sizes="(max-width: 768px) 288px, 384px"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Scroll Indicator Text */}
                <div
                    className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
                >
                    <span className="text-xs text-text-secondary/60 tracking-widest uppercase">
                        Scroll
                    </span>
                    <div
                        className="w-px h-8 bg-border animate-bounce"
                    />
                </div>
            </div>
        </section>
    );
}
