"use client";

import React from "react";
import LandingHeader from "@/components/layout/LandingHeader";
import Footer from "@/components/layout/Footer";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Link } from "@/lib/navigation";

const labelClass =
  "mb-2 block text-base font-normal tracking-[-0.025em] text-[#9ca3af]";
const fieldClass =
  "h-11 rounded-none border-0 border-b border-gray-200 bg-transparent px-0 py-2 text-base font-normal tracking-[-0.025em] text-black shadow-none placeholder:text-gray-300 focus-visible:border-black focus-visible:ring-0";

export const TalkToSales: React.FC = () => {
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const lines = Array.from(formData.entries()).map(
      ([key, value]) => `${key}: ${String(value)}`,
    );
    const subject = encodeURIComponent("Cyrenza access request");
    const body = encodeURIComponent(lines.join("\n\n"));
    window.location.href = `mailto:mail@cyrenza.com?subject=${subject}&body=${body}`;
  };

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
              Cyrenza is being built to carry commercial real estate assignments from instruction to review while professionals retain judgment and final authority. Tell us what your team needs to complete.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-7">
            <div>
              <label htmlFor="name" className={labelClass}>Name</label>
              <Input id="name" name="Name" autoComplete="name" required className={fieldClass} />
            </div>

            <div>
              <label htmlFor="email" className={labelClass}>Work email</label>
              <Input id="email" name="Work email" type="email" autoComplete="email" required className={fieldClass} />
            </div>

            <div>
              <label htmlFor="firm" className={labelClass}>Firm</label>
              <Input id="firm" name="Firm" autoComplete="organization" required className={fieldClass} />
            </div>

            <div>
              <label htmlFor="work" className={labelClass}>What does your team need to complete?</label>
              <textarea
                id="work"
                name="Work"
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
      </main>

      <Footer />
    </div>
  );
};
