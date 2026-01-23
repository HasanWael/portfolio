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

export const revalidate = 10; // Revalidate every 10 seconds for faster updates

export default async function Home() {
  const [allProjects, skillsData, allCaseStudies] = await Promise.all([
    getProjects(),
    getSkills(),
    getCaseStudies(),
  ]);

  const projects = allProjects.filter((project) => project.visibility);
  const caseStudies = allCaseStudies.filter((study) => study.visibility);

  return (
    <>
      <Navbar />
      <MobileNavbar />
      <ScrollIndicator />
      <div className="min-h-screen">
        {/* Hero Section */}
        <HeroSection />

        {/* Projects Section */}
        <ProjectsSection projects={projects} />

        {/* Skills Section */}
        <SkillsSection categories={skillsData.categories} />

        {/* Case Studies Section */}
        <CaseStudiesSection caseStudies={caseStudies} />

        {/* Call to Action Section */}
        <CTASection />

        {/* Footer Section */}
        <Footer />
      </div>
    </>
  );
}
