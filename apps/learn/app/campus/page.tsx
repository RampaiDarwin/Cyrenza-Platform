import Link from 'next/link';
import LearnHeader from '@/components/layout/LearnHeader';
import LearnFooter from '@/components/layout/LearnFooter';
import { getAllCourses } from '@/lib/content';

const stageLabels: Record<number, string> = {
  1: 'Stage 1',
  2: 'Stage 2',
  3: 'Stage 3',
  4: 'Stage 4',
};

export default function CampusPage() {
  const courses = getAllCourses();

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
              Courses, guides, and learning resources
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
              <div className="space-y-4 text-base md:text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                <p>
                  Browse our complete collection of courses, guides, and learning resources. Cyrenza Campus is your learning destination for mastering the AI Knowledge Worker platform.
                </p>
              </div>
            </div>

            {/* Courses Section */}
            <div>
              <h2 className="text-2xl font-normal tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Courses</h2>

              {/* Course Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {courses.map((course) => (
                  <Link 
                    key={course.id}
                    href={`/campus/${course.id}`}
                    className="block group"
                  >
                    <article className="bg-[#F5F5F5] border border-[#F5F5F5] p-5 md:p-6 hover:bg-[#ECECEC] transition-colors h-48 md:h-64 flex flex-col">
                      {/* Top row - stage + module count */}
                      <div className="flex items-start justify-between">
                        <span className="text-xs font-normal tracking-[-0.07em] text-gray-500">
                          {stageLabels[course.stage] || 'Curriculum'}
                        </span>
                        <span className="text-xs font-normal tracking-[-0.07em] text-gray-400">
                          {course.modules.length} module{course.modules.length !== 1 ? 's' : ''} · {course.duration}
                        </span>
                      </div>

                      {/* Spacer */}
                      <div className="flex-1" />

                      {/* Title and description */}
                      <div>
                        <h3 className="text-sm font-normal tracking-[-0.07em] text-black mb-2 text-left">
                          {course.title}
                        </h3>
                        <p className="text-xs font-normal tracking-[-0.07em] text-gray-500 leading-relaxed line-clamp-3">
                          {course.description}
                        </p>
                      </div>
                    </article>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <LearnFooter />
    </div>
  );
}
