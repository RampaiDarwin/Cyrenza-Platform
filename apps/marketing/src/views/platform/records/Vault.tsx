"use client";

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';

const serif = { fontFamily: "'Playfair Display', Georgia, serif" } as const;

// Stacked card — mirrors the Solutions / landing card anatomy
const StackedCard = ({ title, highlight, children }: { title: string; highlight: string; children: React.ReactNode }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ["start end", "end start"],
  });

  const scale = useTransform(scrollYProgress, [0, 0.3, 0.5, 0.7, 1], [0.92, 1, 1, 1, 0.92]);
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.5, 0.8, 1], [0.4, 1, 1, 1, 0.4]);
  const y = useTransform(scrollYProgress, [0, 0.3, 0.5, 0.7, 1], [40, 0, 0, 0, -40]);

  return (
    <motion.div ref={cardRef} style={{ opacity, scale, y }} className="w-full py-4">
      <div className="min-h-[28rem] md:min-h-[32rem] lg:min-h-[38rem] bg-[#F5F5F5] p-6 md:p-8 lg:p-12 flex flex-col justify-between">
        <div>
          <h3 className="text-2xl md:text-3xl font-normal tracking-[-0.07em] text-black leading-tight">
            {title}
          </h3>
          <div className="mt-6 space-y-4 text-lg font-normal tracking-[-0.07em] text-gray-500 max-w-3xl leading-relaxed">
            {children}
          </div>
        </div>
        <p
          className="mt-10 text-xl md:text-2xl font-normal tracking-[-0.07em] text-black leading-snug max-w-2xl"
          style={serif}
        >
          {highlight}
        </p>
      </div>
    </motion.div>
  );
};

const VaultPage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />

      {/* Hero */}
      <div className="flex items-start pt-40">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6 w-full">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
              The store your<br />
              <span className="text-gray-400">specialists draw from.</span>
            </h1>
            <p className="mt-8 text-2xl md:text-3xl font-normal tracking-[-0.07em] leading-snug max-w-2xl text-black" style={serif}>
              Vault holds your firm&rsquo;s documents and data in a secure, tenant-isolated store. It is the raw material the Context Fabric reaches into when a task is assigned.
            </p>
          </div>
          <div className="border-t border-gray-100 mt-10" />
        </div>
      </div>

      {/* Stacked cards */}
      <section className="w-full py-24 bg-white">
        <div className="max-w-[85rem] mx-auto px-4 md:px-6">
          <div className="mb-12">
            <h2 className="w-fit text-4xl md:text-5xl font-normal tracking-[-0.07em] text-black leading-tight">
              Inside the<br />
              <span className="text-gray-400">Vault</span>
            </h2>
          </div>

          <div>
            <StackedCard title="What Vault does" highlight="Upload once, available to every Worker.">
              <p>
                Upload your firm&rsquo;s material once and it is available to every Worker that needs it, subject to permissions. Vault is where data rooms, leases, rent rolls, operating statements, loan documents and prior deliverables live, organised so the platform can find the right material for the task in front of it.
              </p>
            </StackedCard>

            <StackedCard title="Security" highlight="Isolated per tenant, audited end to end.">
              <p>
                Every Vault stays in your tenant, isolated at the database layer with enforced row-level security. Data is encrypted with AES-256 at rest and TLS 1.3 in transit. Access is governed by permissions and logged in a complete audit trail, and your firm keeps full ownership of everything it brings to the platform.
              </p>
            </StackedCard>
          </div>
        </div>
      </section>

      <CTASection
        title="See the platform on your own documents."
        description="A Cyrenza demo runs on data shaped like yours, not a generic feature tour."
      />
      <Footer />
    </div>
  );
};

export default VaultPage;
