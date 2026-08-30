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
          <div className="mt-8 max-w-2xl space-y-5 text-lg font-normal leading-relaxed tracking-[-0.025em] text-black">
            <p>
              Commercial real estate firms do not lack expertise. Their professionals still have to carry consequential work across documents, data, spreadsheets and disconnected tools.
            </p>
            <p>
              We are building Cyrenza so a firm can give the system a defined assignment, the relevant evidence, approved assumptions and the required output, then receive completed work that can be examined and approved. Evidence, analysis, calculations and material issues remain connected throughout.
            </p>
            <p>
              Cyrenza is still being built, but the boundary is already clear: the system carries the production. The firm’s professionals provide judgment, approve the work and retain final authority.
            </p>
          </div>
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
