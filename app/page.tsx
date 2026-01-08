import ScrollIndicator from "@/components/ScrollIndicator";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/sections/HeroSection";
import ProjectsSection from "@/components/sections/ProjectsSection";
import SkillsSection from "@/components/sections/SkillsSection";

export default function Home() {
  return (
    <>
      <Navbar />
      <ScrollIndicator />
      <div className="min-h-screen">
        {/* Hero Section */}
        <HeroSection />

        {/* Projects Section */}
        <ProjectsSection />

        {/* Skills Section */}
        <SkillsSection />

        {/* Case Studies Section Placeholder */}
        <section
          id="case-studies"
          className="section-snap flex items-center justify-center bg-off-white"
        >
          <div className="container mx-auto px-section-x py-section-y">
            <h2 className="text-section-title font-semibold text-near-black text-center">
              UI/UX Case Studies
            </h2>
            <p className="text-body text-gray-600 mt-4 text-center">
              Section content coming soon...
            </p>
          </div>
        </section>

        {/* Call to Action Section Placeholder */}
        <section
          id="cta"
          className="section-snap flex items-center justify-center bg-white"
        >
          <div className="container mx-auto px-section-x py-section-y text-center">
            <h2 className="text-section-title font-semibold text-near-black">
              Let&apos;s Connect
            </h2>
            <p className="text-body text-gray-600 mt-4">
              Section content coming soon...
            </p>
          </div>
        </section>

        {/* Footer Section Placeholder */}
        <section
          id="footer"
          className="section-snap flex items-center justify-center bg-near-black text-white"
        >
          <div className="container mx-auto px-section-x py-section-y text-center">
            <p className="text-sm text-gray-300">
              © {new Date().getFullYear()} Portfolio. All rights reserved.
            </p>
          </div>
        </section>
      </div>
    </>
  );
}
