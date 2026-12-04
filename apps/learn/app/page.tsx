import LearnHeader from '@/components/layout/LearnHeader';
import LearnFooter from '@/components/layout/LearnFooter';
import Link from 'next/link';
import { getAllCourses } from '@/lib/content';
import { getAllProgrammes } from '@/lib/programme';

export default function HomePage() {
  const courses = getAllCourses();
  const totalSections = courses.reduce(
    (acc, c) => acc + c.modules.reduce((m, mod) => m + mod.sections.length, 0),
    0
  );
  const totalModules = courses.reduce((acc, c) => acc + c.modules.length, 0);
  const programme = getAllProgrammes()[0];

  return (
    <div className="bg-white flex flex-col min-h-screen">
      <LearnHeader />

      {/* Hero */}
      <div className="px-4 md:px-6 flex items-start pt-24 md:pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-2xl">
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.025em] text-black leading-tight">
              AI Enablement<br />
              <span className="text-gray-400">for the work you put your name to</span>
            </h1>
            <p className="text-sm font-normal tracking-[-0.025em] text-gray-400 mt-6">
              {courses.length} stages · {totalModules} modules · {totalSections} sections
            </p>
          </div>
          <div className="border-t border-gray-100 mt-10"></div>
        </div>
      </div>

      {/* Content */}
      <section className="w-full flex-1 pt-8 pb-12 md:pt-12 md:pb-24 bg-white">
        <div className="px-4 md:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="max-w-2xl">
              <div className="space-y-4 text-lg font-normal tracking-[-0.025em] text-black leading-relaxed mb-12">
                <p>{programme.description}</p>
                <p>{programme.longDescription}</p>
              </div>

              <Link
                href="/campus"
                className="inline-flex items-center px-6 py-3 text-sm font-normal tracking-[-0.025em] text-white bg-black hover:opacity-80 transition-opacity"
              >
                Go to Campus →
              </Link>
            </div>
          </div>
        </div>
      </section>

      <LearnFooter />
    </div>
  );
}
