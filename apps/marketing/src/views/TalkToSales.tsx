"use client";

import React from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "@/lib/navigation";
import LandingHeader from "@/components/layout/LandingHeader";
import Footer from "@/components/layout/Footer";
import { SEO } from "@/components/SEO";
import { getPageSEO } from "@/config/seoConfig";

const labelClass = "block text-xs font-normal tracking-[-0.025em] text-gray-400 mb-2";
const fieldClass = "w-full px-0 py-2 border-0 border-b border-gray-200 bg-transparent focus:outline-none focus:border-gray-400 text-sm font-normal tracking-[-0.025em] text-black placeholder-gray-300 rounded-none";
const selectClass = `${fieldClass} appearance-none`;

const Field = ({ label, name, type = "text", required = true, placeholder }: { label: string; name: string; type?: string; required?: boolean; placeholder?: string }) => (
  <div>
    <label htmlFor={name} className={labelClass}>{label}{required ? " *" : ""}</label>
    <input id={name} name={name} type={type} required={required} placeholder={placeholder} className={fieldClass} />
  </div>
);

const SelectField = ({ label, name, children, required = true }: { label: string; name: string; children: React.ReactNode; required?: boolean }) => (
  <div>
    <label htmlFor={name} className={labelClass}>{label}{required ? " *" : ""}</label>
    <select id={name} name={name} required={required} defaultValue="" className={selectClass}>
      {children}
    </select>
  </div>
);

export const TalkToSales: React.FC = () => {
  const contactSEO = getPageSEO("contact");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const lines = Array.from(formData.entries()).map(([key, value]) => `${key}: ${String(value)}`);
    const subject = encodeURIComponent("Cyrenza design-partner access request");
    const body = encodeURIComponent(lines.join("\n\n"));
    window.location.href = `mailto:contact@cyrenza.com?subject=${subject}&body=${body}`;
  };

  return (
    <div className="bg-white flex flex-col min-h-screen">
      <SEO {...contactSEO} />
      <LandingHeader />

      <div className="flex-1 pt-8 md:pt-10 pb-16 md:pb-24 px-4 md:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row gap-16 lg:gap-20">
            <div className="flex-1 lg:max-w-lg flex flex-col justify-center">
              <h1 className="text-4xl md:text-5xl font-normal tracking-[-0.025em] text-black leading-tight">
                Request access<br />
                <span className="text-gray-400">to work with Cyrenza.</span>
              </h1>
              <p className="mt-8 text-xl md:text-2xl font-normal tracking-[-0.025em] leading-snug" style={{ fontFamily: "var(--font-editorial)" }}>
                Initial access is limited to principal CRE investors with active acquisition teams and eligible income-producing property transactions.
              </p>
              <p className="mt-6 text-base font-normal tracking-[-0.025em] text-black leading-relaxed">
                Each design partnership covers comparable assignments with agreed evidence, outputs, professional review, acceptance criteria, and measurement. Qualification is based on the assignment and evidence, not geography.
              </p>
              <p className="mt-4 text-sm font-normal tracking-[-0.025em] text-black leading-relaxed">
                The initial engagement is intended to be paid, fixed-scope, and no more than eight weeks, covering at least three eligible acquisition assignments.
              </p>
            </div>

            <div className="flex-[1.4]">
              <div className="relative overflow-hidden p-8 md:p-10" style={{ background: "linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 30%, #3a3a3a 50%, #2d2d2d 70%, #1a1a1a 100%)" }}>
                <div className="bg-white p-8 md:p-12">
                  <form onSubmit={handleSubmit} className="space-y-5 font-sans">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Field label="First name" name="First name" />
                      <Field label="Last name" name="Last name" />
                    </div>
                    <Field label="Work email" name="Work email" type="email" />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Field label="Firm" name="Firm" />
                      <Field label="Professional role" name="Professional role" />
                    </div>

                    <SelectField label="Firm status" name="Firm status">
                      <option value="" disabled>Select firm status</option>
                      <option>Principal investor or owner-operator</option>
                      <option>Private real estate fund or investment manager</option>
                      <option>Adviser, broker, lender, or service provider</option>
                      <option>Other</option>
                    </SelectField>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Field label="Property and transaction types" name="Property and transaction types" placeholder="Industrial acquisitions" />
                      <Field label="Acquisition volume" name="Acquisition volume" placeholder="Deals per year" />
                    </div>

                    <div>
                      <label htmlFor="Existing underwriting process" className={labelClass}>Existing underwriting process *</label>
                      <textarea id="Existing underwriting process" name="Existing underwriting process" required rows={3} className={`${fieldClass} resize-none`} placeholder="How your team reconstructs and reviews acquisitions today" />
                    </div>
                    <div>
                      <label htmlFor="Available evidence" className={labelClass}>Available evidence *</label>
                      <textarea id="Available evidence" name="Available evidence" required rows={3} className={`${fieldClass} resize-none`} placeholder="Offering memorandum, rent roll, operating statement, assumptions, templates" />
                    </div>
                    <div>
                      <label htmlFor="Required work products" className={labelClass}>Required work products *</label>
                      <textarea id="Required work products" name="Required work products" required rows={3} className={`${fieldClass} resize-none`} placeholder="Schedules, model, sensitivities, exception register, decision materials" />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Field label="Authorized senior reviewer" name="Authorized senior reviewer" placeholder="Role or title" />
                      <SelectField label="Comparable assignments available" name="Comparable assignments available">
                        <option value="" disabled>Select availability</option>
                        <option>Three or more</option>
                        <option>Two</option>
                        <option>One</option>
                        <option>Not yet known</option>
                      </SelectField>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Field label="Property jurisdiction" name="Property jurisdiction" />
                      <Field label="Currency and document language" name="Currency and document language" />
                    </div>

                    <SelectField label="Measured, paid engagement" name="Measured, paid engagement">
                      <option value="" disabled>Select readiness</option>
                      <option>Ready to discuss</option>
                      <option>Need internal approval</option>
                      <option>Researching only</option>
                    </SelectField>

                    <div>
                      <label htmlFor="Additional context" className={labelClass}>Additional context</label>
                      <textarea id="Additional context" name="Additional context" rows={3} className={`${fieldClass} resize-none`} />
                    </div>

                    <p className="text-xs font-normal tracking-[-0.025em] text-gray-400">
                      Selecting Request access opens your email application with these details prepared. Nothing is sent until you send the email. By contacting Cyrenza, you acknowledge our <Link to="/legal/terms" className="underline hover:text-gray-600">Terms</Link> and <Link to="/legal/privacy" className="underline hover:text-gray-600">Privacy Policy</Link>.
                    </p>

                    <button type="submit" className="w-full bg-black text-white py-3 px-6 rounded-full text-sm font-normal tracking-[-0.025em] hover:opacity-80 transition-opacity flex items-center justify-center gap-2">
                      <span>Request access</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};
