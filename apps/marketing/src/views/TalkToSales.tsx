import LandingHeader from "@/components/layout/LandingHeader";
import Footer from "@/components/layout/Footer";
import { FounderContactLinks } from "@/components/contact/FounderContactLinks";

export const TalkToSales = () => {
  return (
    <div className="flex min-h-screen flex-col bg-white text-black">
      <LandingHeader showRequestAccess={false} />

      <main className="flex flex-1 items-center">
        <div className="mx-auto grid w-full max-w-[76rem] gap-14 px-4 py-16 sm:py-24 md:px-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(24rem,1fr)] lg:gap-24">
          <div>
            <h1 className="text-[clamp(2.5rem,5vw,5rem)] font-normal leading-[0.95] tracking-[-0.06em]">
              Expand capacity. Keep responsibility intact.
            </h1>
            <p className="mt-6 max-w-md text-base font-normal leading-relaxed tracking-[-0.025em] text-gray-600 sm:text-lg">
              Cyrenza is being built to carry commercial real estate assignments from instruction to review while professionals retain judgment and final authority.
            </p>
          </div>

          <FounderContactLinks description="Initial access is for principal CRE investors with active acquisition teams and eligible transactions. Contact either founder and include your firm and the work your team needs to complete." />
        </div>
      </main>

      <Footer />
    </div>
  );
};
