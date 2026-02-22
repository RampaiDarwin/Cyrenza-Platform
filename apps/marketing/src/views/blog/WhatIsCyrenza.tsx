"use client";

import React from 'react';
import { Link } from '@/lib/navigation';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';

export const WhatIsCyrenza: React.FC = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <article className="min-h-screen px-4 py-40">
        <div className="max-w-3xl mx-auto">
          {/* Back to Blog */}
          <Link 
            to="/resources/blog" 
            className="inline-flex items-center gap-1 text-sm font-normal tracking-[-0.07em] text-gray-400 hover:text-black transition-colors mb-8"
          >
            ← Back to Blog
          </Link>

          {/* Article Header */}
          <div className="relative mb-16">
            {/* Cyrenza Branding */}
            <div className="flex items-center gap-3 mb-8">
              <img 
                src="/cyrenza-logo.svg" 
                alt="Cyrenza" 
                className="w-8 h-8"
              />
              <span 
                className="text-xl font-normal tracking-tight text-black"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Cyrenza
              </span>
            </div>

            <h1 className="text-4xl md:text-5xl font-normal tracking-[-0.07em] text-black leading-tight" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
              What is Cyrenza?
            </h1>
            <p className="text-sm font-normal tracking-[-0.07em] text-gray-400 mt-4">
              January 6, 2026 • 15 min read
            </p>
            <div className="border-b border-gray-200 mt-8"></div>
          </div>

          {/* Article Content */}
          <div className="space-y-12">
            
            {/* Opening */}
            <section>
              <div className="space-y-4 text-base font-normal tracking-[-0.07em] text-black leading-relaxed">
                <p>
                  There is a moment in every organization's life when the weight of its own complexity becomes unbearable. Documents pile up. Decisions slow down. The people who once moved quickly now spend their days navigating systems, chasing approvals, and performing work that feels mechanical rather than meaningful. The organization grows, but somehow, it also shrinks. Shrinks in its capacity to think clearly, to act decisively, to remember what it was building in the first place.
                </p>
                <p>
                  This is the problem Cyrenza was built to solve.
                </p>
              </div>
            </section>

            {/* The Nature of Work */}
            <section>
              <h2 className="text-2xl font-semibold tracking-[-0.07em] text-black mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>The Nature of Work</h2>
              <div className="space-y-4 text-base font-normal tracking-[-0.07em] text-black leading-relaxed">
                <p>
                  Consider what work actually is. At its core, work is the application of intelligence to problems. A financial analyst reads a document, understands its implications, and produces a recommendation. A lawyer reviews a contract, identifies risks, and advises a course of action. A consultant gathers market data, synthesizes patterns, and delivers strategic insight. In each case, the value lies not in the physical act, the reading, the typing, the presenting, but in the understanding that precedes it.
                </p>
                <p>
                  For decades, we have built tools to assist with the physical acts. Spreadsheets to calculate. Databases to store. Email to transmit. But the understanding, the actual work, remained stubbornly human. Until now.
                </p>
                <p>
                  Cyrenza represents a fundamental departure from this pattern. It is not a tool that helps humans work faster. It is a new kind of worker, a Knowledge Worker that can read, understand, analyze, and act with the contextual awareness that meaningful work demands.
                </p>
              </div>
            </section>

            {/* What Cyrenza Is */}
            <section>
              <h2 className="text-2xl font-semibold tracking-[-0.07em] text-black mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>What Cyrenza Is</h2>
              <div className="space-y-4 text-base font-normal tracking-[-0.07em] text-black leading-relaxed">
                <p>
                  At its simplest, Cyrenza is a Knowledge Worker platform. It deploys specialized Knowledge Workers, 80 of them, organized across 8 industries, into your organization. Each Knowledge Worker possesses deep expertise in a particular domain: financial analysis, contract review, claims processing, market research, compliance monitoring, portfolio management, and dozens of other specialized functions.
                </p>
                <p>
                  But describing Cyrenza as "80 AI agents" misses the point, in the same way that describing a symphony orchestra as "80 musicians" misses the point. What matters is not the count, but the coordination. What matters is that these Knowledge Workers operate together, within a unified workspace, sharing context and building on each other's outputs to produce work that no individual agent, human or artificial, could produce alone.
                </p>
                <p>
                  The platform organizes everything around Projects and Canvases. A Project is exactly what it sounds like: a container for related work, with objectives, deadlines, and success criteria. A Canvas is where the work happens, a flexible, infinite workspace that holds documents, data, analysis, and collaboration. Think of it as a desk, but one that expands to accommodate whatever your work requires, and one where your AI colleagues sit alongside you, ready to contribute.
                </p>
              </div>
            </section>

            {/* The Philosophy of Augmentation */}
            <section>
              <h2 className="text-2xl font-semibold tracking-[-0.07em] text-black mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>The Philosophy of Augmentation</h2>
              <div className="space-y-4 text-base font-normal tracking-[-0.07em] text-black leading-relaxed">
                <p>
                  There is a persistent fear that AI will replace human workers. This fear is understandable but, we believe, misplaced. The most valuable human capabilities, judgment, creativity, ethical reasoning, the ability to navigate ambiguity and build trust, are precisely the capabilities that AI cannot replicate. What AI can do is handle the vast machinery of information processing that currently consumes so much human attention.
                </p>
                <p>
                  Cyrenza is built on a philosophy of augmentation, not replacement. Its Knowledge Workers are designed to work alongside humans, handling the analytical heavy lifting so that humans can focus on what humans do best. When a Cyrenza Knowledge Worker reviews 500 contracts overnight, it is not replacing the lawyer. It is freeing the lawyer to spend her time on the three contracts that actually require human judgment. When a Cyrenza agent generates a preliminary financial model, it is not replacing the analyst. It is giving the analyst a foundation to refine, challenge, and improve.
                </p>
                <p>
                  This distinction matters philosophically, but it also matters practically. Organizations that attempt to remove humans from decision-making loops invariably discover that they have removed the very thing that made their decisions valuable. Cyrenza is designed for collaboration, not substitution.
                </p>
              </div>
            </section>

            {/* The 80 Knowledge Workers */}
            <section>
              <h2 className="text-2xl font-semibold tracking-[-0.07em] text-black mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>The 80 Knowledge Workers</h2>
              <div className="space-y-4 text-base font-normal tracking-[-0.07em] text-black leading-relaxed">
                <p>
                  Cyrenza deploys 80 specialized Knowledge Workers across 8 industries, with 10 agents dedicated to each vertical. This is not an arbitrary number. It reflects a careful analysis of the core knowledge work functions that drive each industry, and the specialization required to perform that work at a professional level.
                </p>
                <p>
                  In Business and Operations, you will find agents focused on intelligence gathering, process improvement, compliance filing, vendor documentation, and productivity analysis. In Consulting, the emphasis shifts to market research, competitive intelligence, organizational planning, and client engagement. Finance brings valuation modeling, portfolio intelligence, credit analysis, treasury operations, and audit support. Insurance covers claims processing, underwriting research, fraud investigation, actuarial modeling, and policy lifecycle management.
                </p>
                <p>
                  Real estate is divided into two verticals, Residential and Commercial, each with its own specialized agents for property research, market intelligence, deal evaluation, valuation, and transaction support. Legal and Compliance includes contract review, discovery research, case law analysis, regulatory monitoring, and governance risk. Marketing rounds out the roster with agents for brand strategy, content analysis, growth intelligence, campaign planning, and customer journey insights.
                </p>
                <p>
                  Each of these agents is not a generic AI that has been given a label. Each has been trained on domain-specific knowledge, equipped with specialized analytical capabilities, and designed to produce outputs that meet professional standards in its particular field.
                </p>
              </div>
            </section>

            {/* How Work Happens */}
            <section>
              <h2 className="text-2xl font-semibold tracking-[-0.07em] text-black mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>How Work Happens</h2>
              <div className="space-y-4 text-base font-normal tracking-[-0.07em] text-black leading-relaxed">
                <p>
                  Imagine you are managing a commercial real estate acquisition. The deal involves hundreds of documents: leases, environmental reports, zoning records, financial statements, tenant correspondence. In a traditional workflow, junior analysts would spend weeks extracting data, organizing information, and preparing summaries for senior decision-makers. Important details would be missed. Deadlines would slip. The quality of the final analysis would depend heavily on who happened to be available and how much coffee they had consumed.
                </p>
                <p>
                  In Cyrenza, the process looks different. You create a Project for the acquisition and upload your documents to a Canvas. The CRE Asset Intelligence Agent begins processing the lease portfolio, extracting key terms, identifying unusual provisions, and flagging items that require attention. Simultaneously, the CRE Underwriting Agent builds preliminary financial models based on the operating statements. The Zoning Research Agent reviews municipal records and identifies potential compliance issues. The Investment Memo Agent synthesizes the findings into a coherent narrative.
                </p>
                <p>
                  By the time your human analysts sit down to work, they are not starting from scratch. They are reviewing, refining, and applying judgment to work that has already been done. Work that would have taken days or weeks, completed in hours. The humans focus on strategy, negotiation, and relationship-building. The machines handle the information processing. Both do what they do best.
                </p>
              </div>
            </section>

            {/* The Design of the Workspace */}
            <section>
              <h2 className="text-2xl font-semibold tracking-[-0.07em] text-black mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>The Design of the Workspace</h2>
              <div className="space-y-4 text-base font-normal tracking-[-0.07em] text-black leading-relaxed">
                <p>
                  Most enterprise software is designed by committee, for compliance, with aesthetics as an afterthought. The result is interfaces that are cluttered, confusing, and exhausting to use. Cyrenza takes a different approach.
                </p>
                <p>
                  The workspace is intentionally minimal. White canvas. Few distractions. No overwhelming dashboards or ribbon menus or panels competing for attention. Tools appear when you need them and disappear when you don't. The interface adapts to your work rather than demanding that your work adapt to it.
                </p>
                <p>
                  This is not minimalism for its own sake. It is minimalism in service of focus. When you are reviewing a complex document or analyzing a difficult problem, the last thing you need is visual noise. The Cyrenza workspace is designed to feel like a well-organized desk, a place where you can think clearly and work without friction.
                </p>
                <p>
                  The workspace is organized around three core areas. Home is your conversational interface, a place where you interact with AI Knowledge Workers through natural dialogue. You ask questions, give instructions, and receive streaming responses with visible thinking indicators. Messages can be edited and refined, creating a collaborative dynamic between human and machine.
                </p>
                <p>
                  Vault is your secure document storage, a folder-based system where you organize the files and resources that inform your work. Drag and drop files into folders. Create organizational structures that match how you think. Everything you upload becomes context that Knowledge Workers can draw upon when assisting you.
                </p>
                <p>
                  Records is your knowledge hub, a three-part repository where institutional memory accumulates. Artifacts are the AI-generated outputs from your work sessions: analyses, summaries, recommendations. Encyclopedia is your curated knowledge reference, editable articles that capture what your organization knows about specific topics. Sources are the raw inputs, the original documents, data, and references that inform everything else.
                </p>
                <p>
                  This structure reflects a philosophy: the workspace should be a place where knowledge is created, stored, and retrieved with equal fluency. It should feel less like enterprise software and more like a well-organized mind.
                </p>
              </div>
            </section>

            {/* Trust and Transparency */}
            <section>
              <h2 className="text-2xl font-semibold tracking-[-0.07em] text-black mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Trust and Transparency</h2>
              <div className="space-y-4 text-base font-normal tracking-[-0.07em] text-black leading-relaxed">
                <p>
                  The deepest challenge in deploying AI within organizations is not technical. It is trust. How do you trust a system that you cannot fully understand? How do you take responsibility for decisions that were informed by algorithms you did not write and cannot inspect?
                </p>
                <p>
                  Cyrenza addresses this challenge through radical transparency. Every action taken by a Knowledge Worker is logged and auditable. You can see exactly what documents were processed, what analysis was performed, what conclusions were reached, and the reasoning behind them. When a Knowledge Worker flags a risk or makes a recommendation, it shows its work.
                </p>
                <p>
                  This transparency serves multiple purposes. It enables human oversight so you can catch errors, question assumptions, and refine outputs. It supports compliance so regulated industries can demonstrate that AI-assisted decisions met appropriate standards. And it builds trust over time. As users see how Knowledge Workers operate, they develop intuitions about when to rely on AI outputs and when to dig deeper.
                </p>
                <p>
                  Trust is not granted. It is earned. Cyrenza is designed to earn it.
                </p>
              </div>
            </section>

            {/* Integration Without Disruption */}
            <section>
              <h2 className="text-2xl font-semibold tracking-[-0.07em] text-black mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Integration Without Disruption</h2>
              <div className="space-y-4 text-base font-normal tracking-[-0.07em] text-black leading-relaxed">
                <p>
                  Organizations have spent years, sometimes decades, building their technology infrastructure. Document repositories, ERP systems, CRM platforms, data warehouses, communication tools. These systems contain institutional knowledge, established workflows, and deeply embedded habits. No one wants to rip them out and start over.
                </p>
                <p>
                  Cyrenza is designed to integrate, not replace. Knowledge Workers connect to your existing systems, operate within your established workflows, and produce outputs in formats your teams already use. The platform meets you where you are rather than demanding that you come to it.
                </p>
                <p>
                  This approach respects a fundamental truth about organizational change: it happens incrementally, not all at once. Most successful Cyrenza implementations start small. A single department, a specific workflow, a particular pain point. Value is demonstrated. Confidence builds. Adoption expands. The organization transforms not through a dramatic overhaul but through a series of small, successful steps.
                </p>
              </div>
            </section>

            {/* Security and Governance */}
            <section>
              <h2 className="text-2xl font-semibold tracking-[-0.07em] text-black mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Security and Governance</h2>
              <div className="space-y-4 text-base font-normal tracking-[-0.07em] text-black leading-relaxed">
                <p>
                  Enterprise work involves sensitive information: financial data, personal information, trade secrets, privileged communications. The security of this information is not negotiable.
                </p>
                <p>
                  Cyrenza implements enterprise-grade security at every layer. Encryption at rest and in transit. Role-based access controls that limit who can see what. Comprehensive audit logging that tracks every action. Compliance with GDPR, HIPAA, SOX, and other regulatory frameworks that govern how data must be handled.
                </p>
                <p>
                  But security is not just about technology. It is about governance, about having clear policies, documented procedures, and human accountability. Cyrenza provides the tools for governance, but it also respects that governance decisions belong to humans. The platform does not make policy. It enforces the policies you set.
                </p>
              </div>
            </section>

            {/* The Future of Work */}
            <section>
              <h2 className="text-2xl font-semibold tracking-[-0.07em] text-black mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>The Future of Work</h2>
              <div className="space-y-4 text-base font-normal tracking-[-0.07em] text-black leading-relaxed">
                <p>
                  We are at an inflection point in the history of work. For the first time, machines can perform not just physical labor and simple calculations, but genuine knowledge work: reading, understanding, analyzing, and producing. This changes everything.
                </p>
                <p>
                  The organizations that thrive in this new era will not be those that resist the change or those that rush headlong into it. They will be those that figure out how to combine human and artificial intelligence in ways that amplify the strengths of both. They will build new kinds of teams, new kinds of workflows, new kinds of organizational structures that we can barely imagine today.
                </p>
                <p>
                  Cyrenza is our contribution to this future. It is a platform for human-AI collaboration, a workspace where 80 specialized Knowledge Workers stand ready to augment your organization's capabilities. It is a bet on a future where the best work is done by humans and machines together, each contributing what they do best.
                </p>
                <p>
                  That future is not coming. It is here.
                </p>
              </div>
            </section>

          </div>

          {/* Article Footer */}
          <div className="border-t border-gray-200 mt-16 pt-8">
            <div className="flex items-center justify-between">
              <Link 
                to="/resources/blog" 
                className="text-sm font-normal tracking-[-0.07em] text-gray-400 hover:text-black transition-colors"
              >
                ← Back to Blog
              </Link>
              <Link 
                to="/contact" 
                className="inline-flex items-center gap-2 px-4 py-2 bg-black text-white text-sm font-normal tracking-[-0.07em] hover:opacity-80 transition-opacity"
              >
                Talk to Sales
              </Link>
            </div>
          </div>
        </div>
      </article>

      {/* CTA Section */}
      <CTASection 
        title="Ready to transform how your organization works?"
        description="Deploy 80 specialized AI Knowledge Workers to augment your team's capabilities — so your people can focus on what humans do best."
      />

      <Footer />
    </div>
  );
};
