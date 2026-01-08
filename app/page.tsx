import ScrollIndicator from "@/components/ScrollIndicator";
import Navbar from "@/components/Navbar";
import MobileNavbar from "@/components/MobileNavbar";
import HeroSection from "@/components/sections/HeroSection";
import ProjectsSection from "@/components/sections/ProjectsSection";
import SkillsSection from "@/components/sections/SkillsSection";
import CaseStudiesSection from "@/components/sections/CaseStudiesSection";
import CTASection from "@/components/sections/CTASection";
import Footer from "@/components/sections/Footer";

export default function Home() {
  return (
    <>
      <Navbar />
      <MobileNavbar />
      <ScrollIndicator />
      <div className="min-h-screen">
        {/* Hero Section */}
        <HeroSection />

        {/* Projects Section */}
        <ProjectsSection />

        {/* Skills Section */}
        <SkillsSection />

        {/* Case Studies Section */}
        <CaseStudiesSection />

        {/* Call to Action Section */}
        <CTASection />

        {/* Footer Section */}
        <Footer />
      </div>
    </>
  );
}
