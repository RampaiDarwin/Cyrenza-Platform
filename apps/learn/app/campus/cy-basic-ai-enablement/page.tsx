import Link from 'next/link';
import { notFound } from 'next/navigation';
import LearnHeader from '@/components/layout/LearnHeader';
import LearnFooter from '@/components/layout/LearnFooter';
import ResumeCard from '@/components/learn/ResumeCard';
import CourseProgressBadge from '@/components/learn/CourseProgressBadge';
import { getProgrammeById, getProgrammeStats, getProgrammeCourses } from '@/lib/programme';
import { getAllSectionKeysForCourse } from '@/lib/content';

const PROGRAMME_ID = 'cy-basic-ai-enablement';

export const metadata = {
  title: 'Cy Basic AI Enablement | Learn Cyrenza',
  description:
    'A five-stage programme that takes a working professional from foundational AI literacy to confident, accountable AI-augmented practice.',
};

export default function ProgrammePage() {
  const programme = getProgrammeById(PROGRAMME_ID);
  if (!programme) return notFound();

  const stats = getProgrammeStats(programme);
  const courses = getProgrammeCourses(programme);
  const firstCourse = courses[0];

  return (
    <div className="bg-white flex flex-col min-h-screen">
      <LearnHeader />

      {/* Hero */}
      <div className="px-4 md:px-6 flex items-start pt-24 md:pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-2xl">
            {/* Breadcrumb */}
            <nav className="mb-4 md:mb-6">
              <ol className="flex items-center gap-1.5 md:gap-2 text-xs md:text-sm tracking-[-0.07em] text-gray-400 flex-wrap">
                <li>
                  <Link href="/campus" className="hover:text-black transition-colors">
                    Campus
                  </Link>
                </li>
                <li className="flex items-center gap-2">
                  <span>/</span>
                  <span className="text-black">{programme.title}</span>
                </li>
              </ol>
            </nav>

            <p className="text-xs font-normal uppercase tracking-[-0.07em] text-gray-400 mb-3">Programme</p>
            <h1 className="text-3xl md:text-5xl lg:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
              {programme.title}
            </h1>
            <p className="text-sm font-normal tracking-[-0.07em] text-gray-400 mt-6">
              {stats.courses} stages · {stats.modules} modules · {stats.sections} sections{stats.duration ? ` · ${stats.duration}` : ''}
            </p>
            <div className="mt-4">
              <CourseProgressBadge sectionKeys={stats.sectionKeys} />
            </div>
          </div>
          <div className="border-t border-gray-100 mt-10"></div>
        </div>
      </div>

      {/* Content */}
      <section className="w-full flex-1 py-12 md:py-24 bg-white">
        <div className="px-4 md:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="max-w-2xl mb-8 md:mb-10">
              <ResumeCard />
            </div>

            {/* Stages */}
            <div>
              <h2
                className="text-2xl font-normal tracking-[-0.07em] text-black mb-4 md:mb-6"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                The Five Stages
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {courses.map((course) => {
                  const sectionKeys = getAllSectionKeysForCourse(course.id);
                  const totalSections = sectionKeys.length;
                  return (
                    <Link key={course.id} href={`/campus/${course.id}`} className="block group">
                      <article className="bg-[#F5F5F5] border border-[#F5F5F5] p-5 md:p-6 hover:bg-[#ECECEC] transition-colors h-56 md:h-64 flex flex-col">
                        <div className="flex items-start justify-between gap-3">
                          <span className="text-xs font-normal tracking-[-0.07em] text-gray-500">
                            Stage {course.stage}
                          </span>
                          <span className="text-xs font-normal tracking-[-0.07em] text-gray-400 text-right">
                            {course.modules.length} module{course.modules.length !== 1 ? 's' : ''} · {totalSections} sections · {course.duration}
                          </span>
                        </div>

                        <div className="flex-1" />

                        <div>
                          <h3 className="text-base md:text-lg font-normal tracking-[-0.07em] text-black mb-2 text-left">
                            {course.title}
                          </h3>
                          <p className="text-xs md:text-sm font-normal tracking-[-0.07em] text-gray-500 leading-relaxed line-clamp-3">
                            {course.description}
                          </p>
                          <div className="mt-3">
                            <CourseProgressBadge sectionKeys={sectionKeys} />
                          </div>
                        </div>
                      </article>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Footer nav */}
            <div className="mt-16 pt-8 border-t border-gray-100">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <Link
                  href="/campus"
                  className="text-sm tracking-[-0.07em] text-gray-400 hover:text-black transition-colors"
                >
                  ← Back to Campus
                </Link>
                {firstCourse && (
                  <Link
                    href={`/campus/${firstCourse.id}`}
                    className="text-sm font-normal tracking-[-0.07em] text-black hover:opacity-60 transition-opacity"
                  >
                    Start with Stage {firstCourse.stage}: {firstCourse.title} →
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <LearnFooter />
    </div>
  );
}
