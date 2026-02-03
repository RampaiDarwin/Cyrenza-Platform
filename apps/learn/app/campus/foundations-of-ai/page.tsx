'use client';

import Link from 'next/link';
import LearnHeader from '@/components/layout/LearnHeader';
import LearnFooter from '@/components/layout/LearnFooter';

export default function FoundationsOfAIPage() {
  return (
    <div className="bg-white flex flex-col">
      <LearnHeader />
      
      <article className="min-h-screen px-4 py-40">
        <div className="max-w-3xl mx-auto">
          {/* Back to Campus */}
          <Link 
            href="/campus" 
            className="inline-flex items-center gap-1 text-sm font-normal tracking-tighter text-gray-400 hover:text-black transition-colors mb-8"
          >
            ← Back to Campus
          </Link>

          {/* Article Header */}
          <div className="relative mb-16">
            <p className="text-xs font-normal tracking-tighter text-gray-400 uppercase mb-4">
              Curriculum
            </p>

            <h1 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
              Foundations of AI and Practical Application
            </h1>
            <p className="text-sm font-normal tracking-tighter text-gray-400 mt-4">
              Modules 1.1–1.5 • Multi-module course
            </p>
            <div className="border-b border-gray-200 mt-8"></div>
          </div>

          {/* Article Content */}
          <div className="space-y-12">

            {/* Stage 1 Curriculum Overview */}
            <section className="bg-[#FAFAFA] p-6 md:p-8 -mx-4 md:-mx-8">
              <h2 className="text-2xl font-semibold tracking-tighter text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                Stage 1 Curriculum
              </h2>
              
              {/* Module 1.1 */}
              <div className="mb-6">
                <Link href="/campus/foundations-of-ai/module-1-1" className="group">
                  <h3 className="text-lg font-semibold tracking-tighter text-black group-hover:underline mb-2">
                    Module 1.1 — What is AI? History & Evolution
                  </h3>
                </Link>
                <ul className="space-y-1 text-sm text-gray-600 tracking-tighter">
                  <li>Section 1: What is Artificial Intelligence? <span className="text-gray-400">(Definition, narrow vs. general, why we build it)</span></li>
                  <li>Section 2: The Idea of 'Artificial' Intelligence <span className="text-gray-400">(Early concepts, Turing, symbolic systems)</span></li>
                  <li>Section 3: AI Winters and Comebacks (1970s–2010s) <span className="text-gray-400">(Cycles of hype, expert systems, the return of data)</span></li>
                  <li>Section 4: The Rise of Modern AI (2017–Today) <span className="text-gray-400">(Transformers, LLMs, generative capabilities)</span></li>
                  <li>Section 5: AI Today — and Tomorrow <span className="text-gray-400">(Ubiquity, benefits/boundaries, future of coordination)</span></li>
                  <li>Section 6: Tomorrow — The Decade Ahead <span className="text-gray-400">(Autonomous agents, multimodal AI, new frontiers)</span></li>
                  <li>Section 7: The Human Role in an AI Future <span className="text-gray-400">(New skills, continuous learning)</span></li>
                  <li>Bonus: Common Myths About AI <span className="text-gray-400">(Sentience, job replacement, objectivity)</span></li>
                </ul>
              </div>

              {/* Module 1.2 */}
              <div className="mb-6">
                <Link href="/campus/foundations-of-ai/module-1-2" className="group">
                  <h3 className="text-lg font-semibold tracking-tighter text-black group-hover:underline mb-2">
                    Module 1.2 — AI vs. ML vs. DL vs. Automation
                  </h3>
                </Link>
                <ul className="space-y-1 text-sm text-gray-600 tracking-tighter">
                  <li>Section 1: Understanding the Layers of Intelligence <span className="text-gray-400">(The stack from simple to complex)</span></li>
                  <li>Section 2: How Machines Learn <span className="text-gray-400">(Data, algorithms, feedback loops)</span></li>
                  <li>Section 3: Visualizing the Intelligence Stack <span className="text-gray-400">(Act, Decide, Learn, Understand)</span></li>
                  <li>Section 4: APIs: The Language That Lets AIs Talk <span className="text-gray-400">(REST, GraphQL, Webhooks)</span></li>
                  <li>Section 5: Everyday Patterns You Can Reuse <span className="text-gray-400">(Applying concepts to daily tasks)</span></li>
                  <li>Section 6: Guardrails for Safe and Responsible Use <span className="text-gray-400">(Privacy, verification, limits)</span></li>
                  <li>Section 7: Building Your Personal AI Practice <span className="text-gray-400">(Starting small, creating a playbook)</span></li>
                </ul>
              </div>

              {/* Module 1.3 */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold tracking-tighter text-black mb-2">
                  Module 1.3 — The Real-World Applications of AI Systems
                </h3>
                <ul className="space-y-1 text-sm text-gray-600 tracking-tighter">
                  <li>Section 1: How AI Transforms Work <span className="text-gray-400">(From tasks to systems, adaptive intelligence)</span></li>
                  <li>Section 2: Industry Applications <span className="text-gray-400">(Healthcare, Finance, Retail, Insurance, Logistics, Education)</span></li>
                  <li>Section 3: Human–AI Collaboration <span className="text-gray-400">(Building symbiotic intelligence, the future workforce)</span></li>
                </ul>
              </div>

              {/* Module 1.4 */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold tracking-tighter text-black mb-2">
                  Module 1.4 — Using AI in Your Own Work
                </h3>
                <ul className="space-y-1 text-sm text-gray-600 tracking-tighter">
                  <li>Section 1: Seeing Your Work as a System <span className="text-gray-400">(Breaking roles into repeatable tasks)</span></li>
                  <li>Section 2: Matching Tasks to Types of AI Tools <span className="text-gray-400">(Language, Data, Visual, Workflow)</span></li>
                  <li>Section 3: The "AI First Draft" Workflow <span className="text-gray-400">(Drafting, prompting patterns, editing)</span></li>
                  <li>Section 4: Using AI for Thinking, Not Only Writing <span className="text-gray-400">(Structured thinking, skill building)</span></li>
                  <li>Section 5: Everyday Patterns You Can Reuse <span className="text-gray-400">(Daily planning, email triage, meeting prep)</span></li>
                  <li>Section 6: Guardrails for Safe and Responsible Use <span className="text-gray-400">(Privacy, verification, ethics)</span></li>
                  <li>Section 7: Building Your Personal AI Practice <span className="text-gray-400">(Experiments, playbooks, learning habits)</span></li>
                </ul>
              </div>

              {/* Module 1.5 */}
              <div>
                <h3 className="text-lg font-semibold tracking-tighter text-black mb-2">
                  Module 1.5 — Prompt Engineering: The Language of Control
                </h3>
                <ul className="space-y-1 text-sm text-gray-600 tracking-tighter">
                  <li>Section 1: What Is a Prompt — and Why It's More Than a Question <span className="text-gray-400">(Definitions, context windows)</span></li>
                  <li>Section 2: Prompts Are Not Queries <span className="text-gray-400">(Structure, intent, avoiding vagueness)</span></li>
                  <li>Section 3: Levels of Prompting <span className="text-gray-400">(Simple, structured, few-shot, chain-of-thought, meta)</span></li>
                  <li>Section 4: Prompt Frameworks for Business and Creativity <span className="text-gray-400">(CREST, IDEA, SCQA, PESTEL, ARC, DEEP)</span></li>
                  <li>Section 5: The Science of Iteration and Refinement <span className="text-gray-400">(Feedback loops, incremental change)</span></li>
                  <li>Section 6: Prompt Chaining and Multi-Step Reasoning <span className="text-gray-400">(Stages, logic patterns, automation)</span></li>
                  <li>Section 7: The Psychology of Prompting <span className="text-gray-400">(Cognitive bias, trust, empathy, dialogue)</span></li>
                </ul>
              </div>
            </section>
            
            {/* Opening */}
            <section>
              <div className="space-y-4 text-base font-normal tracking-tighter text-black leading-relaxed">
                <p>
                  Welcome to the foundational module of this curriculum, spanning Modules 1.1 through 1.5. This stage is conceived as a rigorous investigation into the modern operational landscape of Artificial Intelligence (AI).
                </p>
                <p>
                  We are currently situated within a pivotal technological epoch—a systemic reconfiguration of intellectual labor and infrastructure comparable in disruptive potential to the Industrial Revolution or the mass adoption of digital networks. AI has transcended its origins in theoretical computation to become a core, embedded infrastructure shaping strategic decision-making across global finance, advanced healthcare, jurisprudence, and complex corporate operations. It functions not as a conceptual future but as a present-day operational necessity.
                </p>
                <p>
                  This initial phase of study is specifically engineered to elevate participants from a superficial awareness of AI's capabilities to a professional, systematic understanding. The pedagogical objective is not assimilation into computational science, but the establishment of robust mental models, precise terminology, and the critical-thinking framework necessary for effective, confident collaboration with intelligent systems.
                </p>
              </div>
            </section>

            {/* Core Conceptual Architecture */}
            <section>
              <h2 className="text-2xl font-semibold tracking-tighter text-black mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Core Conceptual Architecture (Modules 1.1–1.5)</h2>
              <div className="space-y-4 text-base font-normal tracking-tighter text-black leading-relaxed">
                <p>
                  The curriculum begins by deconstructing the contemporary AI construct, moving beyond its monolithic public perception to reveal a functionally stratified architecture:
                </p>
                <ul className="space-y-3 ml-6">
                  <li>
                    <span className="font-semibold">Automation (The Execution Layer):</span> The mechanism responsible for the reliable, systematic execution of defined, repetitive processes, establishing the bedrock of efficiency.
                  </li>
                  <li>
                    <span className="font-semibold">Artificial Intelligence (The Logic Layer):</span> The component that employs explicit rules, algorithms, and policies to interpret input and generate structured, decision-based output.
                  </li>
                  <li>
                    <span className="font-semibold">Machine Learning (The Adaptive Layer):</span> The paradigm shift allowing systems to inductively derive predictive models and patterns directly from large, empirical datasets, enabling adaptation without explicit programming.
                  </li>
                  <li>
                    <span className="font-semibold">Deep Learning (The Perception Layer):</span> The advanced subset of machine learning utilizing neural network architectures to perceive, interpret, and generate meaning from complex, unstructured data formats (e.g., natural language, imagery, audio).
                  </li>
                </ul>
                <p>
                  Participants will explore empirical case studies demonstrating how these stratified technologies are actively redefining sectoral dynamics—from the implementation of predictive maintenance protocols in complex supply chains to the deployment of precision diagnostics in medicine and autonomous risk-profiling in financial services.
                </p>
              </div>
            </section>

            {/* From Abstraction to Professional Praxis */}
            <section>
              <h2 className="text-2xl font-semibold tracking-tighter text-black mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>From Abstraction to Professional Praxis</h2>
              <div className="space-y-4 text-base font-normal tracking-tighter text-black leading-relaxed">
                <p>
                  Beyond theoretical grasp, the central intellectual challenge of Modules 1.1–1.5 lies in applied translation. Students will develop an analytical framework to audit and decompose their professional roles, isolating specific tasks amenable to AI augmentation. We introduce and critically analyze the "AI First Draft" paradigm—a workflow designed to leverage AI's speed to minimize the friction of initiation while structurally ensuring the human expert retains ultimate editorial control and intellectual ownership over the final product.
                </p>
                <p>
                  A significant focus is dedicated to the mastery of Prompt Engineering—the disciplined skill of controlling AI output through precise, systematic instruction. This includes moving beyond heuristic prompting toward the rigorous application of advanced structuring methodologies, such as CREST (Context, Role, Expectation, Structure, Tone) and SCQA (Situation, Complication, Question, Answer). These frameworks ensure participants can consistently control the reliability, quality, and contextual relevance of the generated results.
                </p>
              </div>
            </section>

            {/* The Imperative of Human Agency */}
            <section>
              <h2 className="text-2xl font-semibold tracking-tighter text-black mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>The Imperative of Human Agency</h2>
              <div className="space-y-4 text-base font-normal tracking-tighter text-black leading-relaxed">
                <p>
                  The entirety of this foundational stage is anchored by a single, non-negotiable principle: The Primacy of Human Agency. AI is posited as a potent cognitive augmentation tool that remains subordinate to human direction, ethical judgment, and contextual oversight. The curriculum integrates a study of the necessary guardrails for responsible deployment—including protocols for data privacy compliance, systematic fact-verification methodologies, and the mitigation of risks associated with algorithmic over-reliance.
                </p>
                <p>
                  Upon successful completion of Modules 1.1–1.5, the participant will possess a refined, personally-tailored strategy for integrating AI into their professional methodology. They will transition from being passive observers of the ongoing AI revolution to active, skilled participants equipped with the foundational knowledge required to lead, critically assess, and innovate within an increasingly AI-augmented global environment.
                </p>
              </div>
            </section>

          </div>

          {/* Article Footer */}
          <div className="border-t border-gray-200 mt-16 pt-8">
            <div className="flex items-center justify-between">
              <Link 
                href="/campus" 
                className="text-sm font-normal tracking-tighter text-gray-400 hover:text-black transition-colors"
              >
                ← Back to Campus
              </Link>
              <Link 
                href="/campus/foundations-of-ai/module-1-1" 
                className="inline-flex items-center gap-2 px-4 py-2 bg-black text-white text-sm font-normal tracking-tighter hover:bg-gray-800 transition-colors"
              >
                Start Module 1.1 →
              </Link>
            </div>
          </div>
        </div>
      </article>

      <LearnFooter />
    </div>
  );
}
