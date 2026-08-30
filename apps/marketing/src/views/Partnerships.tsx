"use client";

import React from 'react';
import { CTASection } from '@/components/landing/CTASection';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Link } from '@/lib/navigation';

const labelClass =
  "mb-2 block text-base font-normal tracking-[-0.025em] text-[#9ca3af]";
const fieldClass =
  "h-11 rounded-none border-0 border-b border-gray-200 bg-transparent px-0 py-2 text-base font-normal tracking-[-0.025em] text-black shadow-none placeholder:text-gray-300 focus-visible:border-black focus-visible:ring-0";

export const Partnerships: React.FC = () => {
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const lines = Array.from(formData.entries()).map(
      ([key, value]) => `${key}: ${String(value)}`,
    );
    const subject = encodeURIComponent("Cyrenza partnership enquiry");
    const body = encodeURIComponent(lines.join("\n\n"));
    window.location.href = `mailto:mail@cyrenza.com?subject=${subject}&body=${body}`;
  };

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
                Cyrenza is being built for commercial real estate, so we want the industry involved in how it develops. We are looking to work with firms, data providers, technology companies and CRE professionals who can strengthen what we are building and help bring it into practice.
              </p>
            </div>
          </div>
        </div>

        <section className="w-full bg-white py-24">
          <div className="mx-auto flex w-full max-w-[76rem] justify-end px-4 md:px-6">
            <form id="partnership-form" onSubmit={handleSubmit} className="w-full max-w-2xl space-y-7">
                <div>
                  <label htmlFor="partnership-name" className={labelClass}>Name</label>
                  <Input
                    id="partnership-name"
                    name="Name"
                    autoComplete="name"
                    required
                    className={fieldClass}
                  />
                </div>

                <div>
                  <label htmlFor="partnership-email" className={labelClass}>Work email</label>
                  <Input
                    id="partnership-email"
                    name="Work email"
                    type="email"
                    autoComplete="email"
                    required
                    className={fieldClass}
                  />
                </div>

                <div>
                  <label htmlFor="partnership-organisation" className={labelClass}>Organisation</label>
                  <Input
                    id="partnership-organisation"
                    name="Organisation"
                    autoComplete="organization"
                    required
                    className={fieldClass}
                  />
                </div>

                <div>
                  <label htmlFor="partnership-type" className={labelClass}>Partnership type</label>
                  <select
                    id="partnership-type"
                    name="Partnership type"
                    defaultValue=""
                    required
                    className={`${fieldClass} w-full appearance-none outline-none`}
                  >
                    <option value="" disabled>Select one</option>
                    <option value="Commercial real estate firm">Commercial real estate firm</option>
                    <option value="Data provider">Data provider</option>
                    <option value="Technology company">Technology company</option>
                    <option value="CRE professional">CRE professional</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="partnership-details" className={labelClass}>How would you like to work with us?</label>
                  <textarea
                    id="partnership-details"
                    name="Partnership details"
                    required
                    rows={4}
                    className="w-full resize-none rounded-none border-0 border-b border-gray-200 bg-transparent px-0 py-2 text-base font-normal leading-relaxed tracking-[-0.025em] text-black outline-none placeholder:text-gray-300 focus:border-black"
                  />
                </div>

                <div className="space-y-4 pt-2">
                  <Button
                    type="submit"
                    className="h-11 rounded-none bg-black px-6 text-sm font-medium tracking-[-0.03em] text-white hover:bg-black hover:opacity-75"
                  >
                    Submit
                  </Button>
                  <p className="max-w-lg text-xs font-normal leading-relaxed tracking-[-0.025em] text-gray-400">
                    This opens your email application with the details prepared. Nothing is sent until you send it. See our{" "}
                    <Link to="/legal/privacy-policy" className="underline underline-offset-2 hover:text-black">Privacy Policy</Link>.
                  </p>
                </div>
            </form>
          </div>
        </section>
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
