import { Suspense } from "react";
import ScrollIndicator from "@/components/ScrollIndicator";
import Navbar from "@/components/Navbar";
import MobileNavbar from "@/components/MobileNavbar";
import HeroSection from "@/components/sections/HeroSection";
import ProjectsSection from "@/components/sections/ProjectsSection";
import SkillsSection from "@/components/sections/SkillsSection";
import CaseStudiesSection from "@/components/sections/CaseStudiesSection";
import CTASection from "@/components/sections/CTASection";
import Footer from "@/components/sections/Footer";
import { getProjects, getSkills, getCaseStudies } from "./admin/actions";

export const revalidate = 3600; // Cache for 1 hour, actions will revalidate on change

/**
 * Loading skeleton for sections
 */
function SectionSkeleton({ height = "400px" }: { height?: string }) {
  return (
    <div className="container mx-auto px-section-x py-20 animate-pulse">
      <div className="h-10 w-64 bg-border/50 rounded-lg mx-auto mb-16" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-[400px] bg-border/30 rounded-3xl" />
        ))}
      </div>
    </div>
  );
}

async function ProjectsWrapper() {
  const allProjects = await getProjects();
  const projects = allProjects.filter((project) => project.visibility);
  return <ProjectsSection projects={projects} />;
}

async function SkillsWrapper() {
  const skillsData = await getSkills();
  return <SkillsSection categories={skillsData.categories} />;
}

async function CaseStudiesWrapper() {
  const allCaseStudies = await getCaseStudies();
  const caseStudies = allCaseStudies.filter((study) => study.visibility);
  return <CaseStudiesSection caseStudies={caseStudies} />;
}

export default function Home() {
  return (
    <>
      <Navbar />
      <MobileNavbar />
      <ScrollIndicator />
      <div className="min-h-screen">
        {/* Hero Section - Loads instantly as it has no data fetching */}
        <HeroSection />

        {/* Projects Section - Streamed */}
        <Suspense fallback={<SectionSkeleton />}>
          <ProjectsWrapper />
        </Suspense>

        {/* Skills Section - Streamed */}
        <Suspense fallback={<SectionSkeleton />}>
          <SkillsWrapper />
        </Suspense>

        {/* Case Studies Section - Streamed */}
        <Suspense fallback={<SectionSkeleton />}>
          <CaseStudiesWrapper />
        </Suspense>

        {/* Call to Action Section */}
        <CTASection />

        {/* Footer Section */}
        <Footer />
      </div>
    </>
  );
}
