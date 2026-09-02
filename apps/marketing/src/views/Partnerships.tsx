import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { FounderContactLinks } from '@/components/contact/FounderContactLinks';

export const Partnerships = () => {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <LandingHeader />

      <main className="flex-1">
        <div className="flex items-start pt-40">
          <div className="mx-auto w-full max-w-[76rem] px-4 md:px-6">
            <div className="max-w-3xl">
              <h1 className="text-5xl font-normal leading-tight tracking-[-0.025em] text-black md:text-7xl">
                Partnerships
              </h1>
              <p
                className="mt-8 max-w-2xl text-2xl font-normal leading-snug tracking-[-0.025em] text-black md:text-3xl"
                style={{ fontFamily: "var(--font-editorial)" }}
              >
                If your organization has expertise, technology, data or industry reach that could strengthen how Cyrenza is built and brought into practice, we would like to hear from you.
              </p>
            </div>
          </div>
        </div>

        <section className="w-full bg-white py-24">
          <div className="mx-auto flex w-full max-w-[76rem] justify-end px-4 md:px-6">
            <FounderContactLinks description="Contact either founder with your organization and what you would like to explore with Cyrenza." />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};
