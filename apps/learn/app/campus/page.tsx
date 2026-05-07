import Link from 'next/link';
import LearnHeader from '@/components/layout/LearnHeader';
import LearnFooter from '@/components/layout/LearnFooter';
import { getAllProgrammes, getProgrammeStats } from '@/lib/programme';
import ResumeCard from '@/components/learn/ResumeCard';
import CourseProgressBadge from '@/components/learn/CourseProgressBadge';

export default function CampusPage() {
  const programmes = getAllProgrammes();

  return (
    <div className="bg-white flex flex-col min-h-screen">
      <LearnHeader />

      {/* Hero */}
      <div className="px-4 md:px-6 flex items-start pt-24 md:pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-2xl">
            <h1 className="text-3xl md:text-5xl lg:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
              Campus<br />
              <span className="text-gray-400">Learning Library</span>
            </h1>
            <p className="text-sm font-normal tracking-[-0.07em] text-gray-400 mt-6">
              Browse the programmes available on Cyrenza Campus.
            </p>
          </div>
          <div className="border-t border-gray-100 mt-10"></div>
        </div>
      </div>

      {/* Content */}
      <section className="w-full flex-1 py-12 md:py-24 bg-white">
        <div className="px-4 md:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="max-w-2xl mb-10 md:mb-16">
              <ResumeCard />
            </div>

            <div>
              <h2
                className="text-2xl font-normal tracking-[-0.07em] text-black mb-6"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Programmes
              </h2>

              <div className="grid grid-cols-1 gap-6">
                {programmes.map((programme) => {
                  const stats = getProgrammeStats(programme);
                  return (
                    <Link
                      key={programme.id}
                      href={`/campus/${programme.id}`}
                      className="block group"
                    >
                      <article className="bg-[#F5F5F5] border border-[#F5F5F5] p-8 md:p-12 hover:bg-[#ECECEC] transition-colors flex flex-col gap-8 md:gap-10">
                        <div className="flex items-start justify-between gap-4">
                          <span className="text-xs font-normal uppercase tracking-[-0.07em] text-gray-500">
                            Programme
                          </span>
                          <span className="text-xs font-normal tracking-[-0.07em] text-gray-400 text-right">
                            {stats.courses} stages · {stats.modules} modules · {stats.sections} sections{stats.duration ? ` · ${stats.duration}` : ''}
                          </span>
                        </div>

                        <div className="max-w-2xl">
                          <h3
                            className="text-3xl md:text-5xl font-normal tracking-[-0.07em] text-black leading-tight"
                            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                          >
                            {programme.title}
                          </h3>
                          <p className="text-sm tracking-[-0.07em] text-gray-500 mt-3">
                            {programme.tagline}
                          </p>
                          <p className="text-base md:text-lg font-normal tracking-[-0.07em] text-black leading-relaxed mt-6">
                            {programme.description}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-4 mt-auto pt-4 border-t border-gray-200">
                          <CourseProgressBadge sectionKeys={stats.sectionKeys} />
                          <span className="text-sm tracking-[-0.07em] text-black group-hover:translate-x-0.5 transition-transform">
                            Begin programme →
                          </span>
                        </div>
                      </article>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <LearnFooter />
    </div>
  );
}
