import LandingHeader from "@/components/layout/LandingHeader";
import Footer from "@/components/layout/Footer";
import { CTASection } from "@/components/landing/CTASection";

export const Landing = () => {
  return (
    <div className="flex min-h-screen flex-col bg-white text-black">
      <LandingHeader />

      <main className="flex flex-1 items-center">
        <div className="mx-auto w-full max-w-[76rem] px-4 py-24 md:px-6">
          <h1 className="max-w-3xl text-5xl font-normal leading-tight tracking-[-0.025em] text-black md:text-7xl">
            Why We’re Building Cyrenza
          </h1>
          <p className="mt-8 max-w-2xl text-lg font-normal leading-relaxed tracking-[-0.025em] text-black">
            We believe technology should expand professional capacity without weakening professional responsibility. We are building Cyrenza because the work behind commercial real estate decisions remains fragmented across documents, data, spreadsheets, and disconnected tools. Our goal is to give firms a reviewable path from instruction to completion, with evidence, analysis, calculations, issues, and approvals connected throughout. Cyrenza is still being built, but our standard is clear: every figure should be traceable, every material issue reviewable, and final authority should remain with the professionals responsible for the outcome.
          </p>
        </div>
      </main>

      <CTASection
        title="Work with Cyrenza"
        description="Initial access is for principal CRE investors with active acquisition teams and eligible transactions."
        industry="General"
        ctaHref="/contact-sales"
        ctaLabel="Request access"
      />
      <Footer />
    </div>
  );
};
