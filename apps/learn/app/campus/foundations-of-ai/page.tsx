'use client';

import Link from 'next/link';
import LearnHeader from '@/components/layout/LearnHeader';
import LearnFooter from '@/components/layout/LearnFooter';

export default function FoundationsOfAIPage() {
  return (
    <div className="bg-white flex flex-col min-h-screen">
      <LearnHeader />
      
      {/* Hero */}
      <div className="px-4 md:px-6 flex items-start pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-2xl">
            <Link 
              href="/campus" 
              className="text-sm font-normal tracking-tighter text-gray-400 hover:text-black transition-colors"
            >
              Back to Campus
            </Link>
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight mt-6">
              Foundations of AI and Practical Application
            </h1>
            <p className="text-sm font-normal tracking-tighter text-gray-400 mt-6">
              Modules 1.1–1.5 · Multi-module course
            </p>
          </div>
          <div className="border-t border-gray-100 mt-10"></div>
        </div>
      </div>

      {/* Content */}
      <section className="w-full flex-1 py-24 bg-white">
        <div className="px-4 md:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="max-w-2xl">
              <div className="space-y-4 text-lg font-normal tracking-tighter text-black leading-relaxed mb-16">
                <p>
                  Welcome to the foundational module of this curriculum, spanning Modules 1.1 through 1.5. This stage is conceived as a rigorous investigation into the modern operational landscape of Artificial Intelligence (AI).
                </p>
              </div>

              <div className="space-y-16">
                {/* Stage 1 Curriculum */}
                <div>
                  <h2 className="text-2xl font-medium tracking-tighter text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Stage 1 Curriculum</h2>
                  <div className="space-y-8 text-lg font-normal tracking-tighter text-black leading-relaxed">
                    {/* Module 1.1 */}
                    <div>
                      <h3 className="text-lg font-medium tracking-tighter text-black mb-3">
                        <Link href="/campus/foundations-of-ai/module-1-1" className="hover:underline underline-offset-4">
                          Module 1.1 — What is AI? History &amp; Evolution
                        </Link>
                      </h3>
                      <ul className="list-disc list-inside space-y-2">
                        <li>What is Artificial Intelligence? <span className="text-gray-500">(Definition, narrow vs. general)</span></li>
                        <li>The Idea of &lsquo;Artificial&rsquo; Intelligence <span className="text-gray-500">(Early concepts, Turing, symbolic systems)</span></li>
                        <li>AI Winters and Comebacks (1970s–2010s) <span className="text-gray-500">(Cycles of hype, expert systems)</span></li>
                        <li>The Rise of Modern AI (2017–Today) <span className="text-gray-500">(Transformers, LLMs, generative capabilities)</span></li>
                        <li>AI Today — and Tomorrow <span className="text-gray-500">(Ubiquity, benefits, future of coordination)</span></li>
                        <li>Tomorrow — The Decade Ahead <span className="text-gray-500">(Autonomous agents, multimodal AI)</span></li>
                        <li>The Human Role in an AI Future <span className="text-gray-500">(New skills, continuous learning)</span></li>
                        <li>Bonus: Common Myths About AI <span className="text-gray-500">(Sentience, job replacement, objectivity)</span></li>
                      </ul>
                    </div>

                    {/* Module 1.2 */}
                    <div>
                      <h3 className="text-lg font-medium tracking-tighter text-black mb-3">
                        <Link href="/campus/foundations-of-ai/module-1-2" className="hover:underline underline-offset-4">
                          Module 1.2 — AI vs. ML vs. DL vs. Automation
                        </Link>
                      </h3>
                      <ul className="list-disc list-inside space-y-2">
                        <li>Understanding the Layers of Intelligence <span className="text-gray-500">(The stack from simple to complex)</span></li>
                        <li>How Machines Learn <span className="text-gray-500">(Data, algorithms, feedback loops)</span></li>
                        <li>Visualizing the Intelligence Stack <span className="text-gray-500">(Act, Decide, Learn, Understand)</span></li>
                        <li>APIs: The Language That Lets AIs Talk <span className="text-gray-500">(REST, GraphQL, Webhooks)</span></li>
                        <li>Everyday Patterns You Can Reuse <span className="text-gray-500">(Applying concepts to daily tasks)</span></li>
                        <li>Guardrails for Safe and Responsible Use <span className="text-gray-500">(Privacy, verification, limits)</span></li>
                        <li>Building Your Personal AI Practice <span className="text-gray-500">(Starting small, creating a playbook)</span></li>
                      </ul>
                    </div>

                    {/* Module 1.3 */}
                    <div>
                      <h3 className="text-lg font-medium tracking-tighter text-black mb-3">Module 1.3 — The Real-World Applications of AI Systems</h3>
                      <ul className="list-disc list-inside space-y-2">
                        <li>How AI Transforms Work <span className="text-gray-500">(From tasks to systems, adaptive intelligence)</span></li>
                        <li>Industry Applications <span className="text-gray-500">(Healthcare, Finance, Retail, Insurance, Logistics, Education)</span></li>
                        <li>Human–AI Collaboration <span className="text-gray-500">(Building symbiotic intelligence)</span></li>
                      </ul>
                    </div>

                    {/* Module 1.4 */}
                    <div>
                      <h3 className="text-lg font-medium tracking-tighter text-black mb-3">Module 1.4 — Using AI in Your Own Work</h3>
                      <ul className="list-disc list-inside space-y-2">
                        <li>Seeing Your Work as a System <span className="text-gray-500">(Breaking roles into repeatable tasks)</span></li>
                        <li>Matching Tasks to Types of AI Tools <span className="text-gray-500">(Language, Data, Visual, Workflow)</span></li>
                        <li>The &ldquo;AI First Draft&rdquo; Workflow <span className="text-gray-500">(Drafting, prompting patterns, editing)</span></li>
                        <li>Using AI for Thinking, Not Only Writing <span className="text-gray-500">(Structured thinking, skill building)</span></li>
                        <li>Everyday Patterns You Can Reuse <span className="text-gray-500">(Daily planning, email triage, meeting prep)</span></li>
                        <li>Guardrails for Safe and Responsible Use <span className="text-gray-500">(Privacy, verification, ethics)</span></li>
                        <li>Building Your Personal AI Practice <span className="text-gray-500">(Experiments, playbooks, learning habits)</span></li>
                      </ul>
                    </div>

                    {/* Module 1.5 */}
                    <div>
                      <h3 className="text-lg font-medium tracking-tighter text-black mb-3">Module 1.5 — Prompt Engineering: The Language of Control</h3>
                      <ul className="list-disc list-inside space-y-2">
                        <li>What Is a Prompt — and Why It&rsquo;s More Than a Question <span className="text-gray-500">(Definitions, context windows)</span></li>
                        <li>Prompts Are Not Queries <span className="text-gray-500">(Structure, intent, avoiding vagueness)</span></li>
                        <li>Levels of Prompting <span className="text-gray-500">(Simple, structured, few-shot, chain-of-thought, meta)</span></li>
                        <li>Prompt Frameworks for Business and Creativity <span className="text-gray-500">(CREST, IDEA, SCQA, PESTEL, ARC, DEEP)</span></li>
                        <li>The Science of Iteration and Refinement <span className="text-gray-500">(Feedback loops, incremental change)</span></li>
                        <li>Prompt Chaining and Multi-Step Reasoning <span className="text-gray-500">(Stages, logic patterns, automation)</span></li>
                        <li>The Psychology of Prompting <span className="text-gray-500">(Cognitive bias, trust, empathy, dialogue)</span></li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Core Conceptual Architecture */}
                <div>
                  <h2 className="text-2xl font-medium tracking-tighter text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Core Conceptual Architecture (Modules 1.1–1.5)</h2>
                  <div className="space-y-4 text-lg font-normal tracking-tighter text-black leading-relaxed">
                    <p>
                      The curriculum begins by deconstructing the contemporary AI construct, moving beyond its monolithic public perception to reveal a functionally stratified architecture:
                    </p>
                    <ul className="list-disc list-inside space-y-2 ml-4">
                      <li><span className="font-medium">Automation (The Execution Layer):</span> The mechanism responsible for the reliable, systematic execution of defined, repetitive processes.</li>
                      <li><span className="font-medium">Artificial Intelligence (The Logic Layer):</span> The component that employs explicit rules, algorithms, and policies to interpret input and generate structured output.</li>
                      <li><span className="font-medium">Machine Learning (The Adaptive Layer):</span> The paradigm shift allowing systems to inductively derive predictive models from large, empirical datasets.</li>
                      <li><span className="font-medium">Deep Learning (The Perception Layer):</span> The advanced subset utilizing neural network architectures to perceive, interpret, and generate meaning from complex, unstructured data.</li>
                    </ul>
                    <p>
                      Participants will explore empirical case studies demonstrating how these stratified technologies are actively redefining sectoral dynamics—from predictive maintenance in complex supply chains to precision diagnostics in medicine and autonomous risk-profiling in financial services.
                    </p>
                  </div>
                </div>

                {/* From Abstraction to Professional Praxis */}
                <div>
                  <h2 className="text-2xl font-medium tracking-tighter text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>From Abstraction to Professional Praxis</h2>
                  <div className="space-y-4 text-lg font-normal tracking-tighter text-black leading-relaxed">
                    <p>
                      Beyond theoretical grasp, the central intellectual challenge of Modules 1.1–1.5 lies in applied translation. Students will develop an analytical framework to audit and decompose their professional roles, isolating specific tasks amenable to AI augmentation. We introduce the &ldquo;AI First Draft&rdquo; paradigm—a workflow designed to leverage AI&rsquo;s speed to minimize initiation friction while ensuring the human expert retains editorial control.
                    </p>
                    <p>
                      A significant focus is dedicated to the mastery of Prompt Engineering—the disciplined skill of controlling AI output through precise, systematic instruction. This includes the rigorous application of advanced structuring methodologies, such as CREST (Context, Role, Expectation, Structure, Tone) and SCQA (Situation, Complication, Question, Answer).
                    </p>
                  </div>
                </div>

                {/* The Imperative of Human Agency */}
                <div>
                  <h2 className="text-2xl font-medium tracking-tighter text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>The Imperative of Human Agency</h2>
                  <div className="space-y-4 text-lg font-normal tracking-tighter text-black leading-relaxed">
                    <p>
                      The entirety of this foundational stage is anchored by a single, non-negotiable principle: The Primacy of Human Agency. AI is posited as a potent cognitive augmentation tool that remains subordinate to human direction, ethical judgment, and contextual oversight. The curriculum integrates protocols for data privacy compliance, systematic fact-verification methodologies, and the mitigation of risks associated with algorithmic over-reliance.
                    </p>
                    <p>
                      Upon successful completion of Modules 1.1–1.5, the participant will possess a refined, personally-tailored strategy for integrating AI into their professional methodology—equipped with the foundational knowledge required to lead, critically assess, and innovate within an increasingly AI-augmented global environment.
                    </p>
                  </div>
                </div>
              </div>

              {/* Footer nav */}
              <div className="mt-16 pt-8">
                <div className="flex items-center justify-between">
                  <Link 
                    href="/campus" 
                    className="text-sm font-normal tracking-tighter text-gray-400 hover:text-black transition-colors"
                  >
                    ← Back to Campus
                  </Link>
                  <Link 
                    href="/campus/foundations-of-ai/module-1-1" 
                    className="inline-flex items-center gap-2 px-4 py-2 bg-black text-white text-sm font-normal tracking-tighter hover:opacity-80 transition-opacity"
                  >
                    Start Module 1.1 →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <LearnFooter />
    </div>
  );
}
