import { notFound } from 'next/navigation';
import { MDXRemote } from 'next-mdx-remote/rsc';
import Link from 'next/link';
import remarkGfm from 'remark-gfm';
import { getContentBySlug, getAllContentSlugs, getModuleSections, getCourseById, getAllCourseIds } from '@/lib/content';
import { useMDXComponents } from '../../../mdx-components';
import LearnHeader from '@/components/layout/LearnHeader';
import LearnFooter from '@/components/layout/LearnFooter';

interface PageProps {
  params: Promise<{
    slug: string[];
  }>;
}

export async function generateStaticParams() {
  const slugs = getAllContentSlugs();
  // Also generate params for course overview pages
  const courseIds = getAllCourseIds();
  const courseSlugs = courseIds.map(id => ({ slug: [id] }));
  return [...slugs.map((slug) => ({ slug })), ...courseSlugs];
}

export async function generateMetadata({ params }: PageProps) {
  const resolvedParams = await params;
  
  // Course overview page (single slug segment)
  if (resolvedParams.slug.length === 1) {
    const course = getCourseById(resolvedParams.slug[0]);
    if (course) {
      return {
        title: `${course.title} | Learn Cyrenza`,
        description: course.description,
      };
    }
  }

  const content = getContentBySlug(resolvedParams.slug);
  
  if (!content) {
    return { title: 'Not Found' };
  }
  
  return {
    title: `${content.meta.title} | Learn Cyrenza`,
    description: content.meta.description,
  };
}

export default async function ContentPage({ params }: PageProps) {
  const resolvedParams = await params;

  // ─── Course Overview Page ────────────────────────────────────────────
  if (resolvedParams.slug.length === 1) {
    const course = getCourseById(resolvedParams.slug[0]);
    if (course) {
      return <CourseOverviewPage courseId={course.id} />;
    }
  }

  // ─── Module / Section pages ──────────────────────────────────────────
  const content = getContentBySlug(resolvedParams.slug);
  
  if (!content) {
    notFound();
  }
  
  const components = useMDXComponents({});
  const isModuleIndex = resolvedParams.slug.length === 2 && resolvedParams.slug[1].startsWith('module-');
  const isSection = resolvedParams.slug.some(s => s.startsWith('section-') || s === 'bonus' || s === 'summary');
  
  // Get sections from frontmatter for module index pages
  const frontmatterSections = content.meta.sections || [];

  // Get sibling sections for sidebar navigation on section pages
  // slug structure: ['foundations-of-ai', 'module-1-1', 'section-1']
  const moduleSections = isSection && resolvedParams.slug.length >= 2
    ? getModuleSections(resolvedParams.slug[0], resolvedParams.slug[1])
    : [];

  // Current section slug (last part)
  const currentSectionSlug = resolvedParams.slug[resolvedParams.slug.length - 1];
  // Base path for module (e.g. /campus/foundations-of-ai/module-1-1)
  const moduleBasePath = `/campus/${resolvedParams.slug.slice(0, 2).join('/')}`;
  // Course path (e.g. /campus/foundations-of-ai)
  const courseBasePath = `/campus/${resolvedParams.slug[0]}`;

  // Get course data for inter-module navigation
  const course = getCourseById(resolvedParams.slug[0]);
  const currentModuleId = resolvedParams.slug.length >= 2 ? resolvedParams.slug[1] : null;
  const currentModuleIndex = course ? course.modules.findIndex(m => m.id === currentModuleId) : -1;
  const prevModule = currentModuleIndex > 0 ? course!.modules[currentModuleIndex - 1] : null;
  const nextModule = currentModuleIndex >= 0 && currentModuleIndex < (course?.modules.length || 0) - 1 
    ? course!.modules[currentModuleIndex + 1] : null;
  const currentModule = currentModuleIndex >= 0 ? course!.modules[currentModuleIndex] : null;

  return (
    <div className="bg-white flex flex-col min-h-screen">
      <LearnHeader />

      {/* Hero */}
      <div className="px-4 md:px-6 flex items-start pt-24 md:pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-2xl">
            {/* Breadcrumb */}
            <nav className="mb-4 md:mb-6">
              <ol className="flex items-center gap-1.5 md:gap-2 text-xs md:text-sm tracking-tighter text-gray-400 flex-wrap">
                <li>
                  <Link href="/campus" className="hover:text-black transition-colors">
                    Campus
                  </Link>
                </li>
                {resolvedParams.slug.map((part, index) => (
                  <li key={part} className="flex items-center gap-2">
                    <span>/</span>
                    {index === resolvedParams.slug.length - 1 ? (
                      <span className="text-black">{formatSlug(part)}</span>
                    ) : (
                      <Link 
                        href={`/campus/${resolvedParams.slug.slice(0, index + 1).join('/')}`}
                        className="hover:text-black transition-colors"
                      >
                        {formatSlug(part)}
                      </Link>
                    )}
                  </li>
                ))}
              </ol>
            </nav>

            {/* Module badge */}
            {content.meta.module && (
              <p className="text-sm tracking-tighter text-gray-400 mb-4">
                {content.meta.module}
              </p>
            )}

            {/* Title */}
            <h1 className="text-3xl md:text-5xl lg:text-7xl font-normal tracking-[-0.07em] text-black leading-tight">
              {content.meta.title}
            </h1>

            {/* Duration */}
            {content.meta.duration && (
              <p className="text-sm font-normal tracking-tighter text-gray-400 mt-6">
                {content.meta.duration}
              </p>
            )}
          </div>
          <div className="border-t border-gray-100 mt-10"></div>
        </div>
      </div>

      {/* Content */}
      <section className="w-full flex-1 py-12 md:py-24 bg-white">
        <div className="px-4 md:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="flex gap-16">
              {/* Main content */}
              <div className="max-w-2xl flex-1 min-w-0">
                {/* Description for module index */}
                {content.meta.description && isModuleIndex && (
                  <div className="space-y-4 text-base md:text-lg font-normal tracking-tighter text-black leading-relaxed mb-10 md:mb-16">
                    <p>{content.meta.description}</p>
                  </div>
                )}

                {/* Sections list for module index pages */}
                {isModuleIndex && frontmatterSections.length > 0 && (
                  <div className="mb-10 md:mb-16">
                    <h2 className="text-xl md:text-2xl font-normal tracking-tighter text-black mb-4 md:mb-6">Sections</h2>
                    <div className="space-y-3 md:space-y-4 text-base md:text-lg font-normal tracking-tighter text-black leading-relaxed">
                      {frontmatterSections.map((section, index) => (
                        <div key={section.id}>
                          <Link
                            href={`/campus/${resolvedParams.slug.join('/')}/${section.id}`}
                            className="hover:underline underline-offset-4"
                          >
                            <span className="font-normal">{index + 1}. {section.title}</span>
                          </Link>
                          {section.duration && (
                            <span className="text-sm text-gray-400 ml-3">{section.duration}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* MDX Content */}
                <article className="max-w-none">
                  <MDXRemote 
                    source={content.content} 
                    components={components} 
                    options={{
                      mdxOptions: {
                        remarkPlugins: [remarkGfm],
                      },
                    }}
                  />
                </article>

              </div>

              {/* Mobile section navigation - shown below content on small screens */}
              {isSection && (content.meta.prev || content.meta.next) && (
                <div className="lg:hidden mt-10 pt-6 border-t border-gray-100 flex items-center justify-between">
                  {content.meta.prev ? (
                    <Link
                      href={content.meta.prev}
                      className="text-sm tracking-tighter text-gray-400 hover:text-black transition-colors"
                    >
                      ← Previous Section
                    </Link>
                  ) : (
                    <Link
                      href={moduleBasePath}
                      className="text-sm tracking-tighter text-gray-400 hover:text-black transition-colors"
                    >
                      ← Back to Module
                    </Link>
                  )}
                  {content.meta.next ? (
                    <Link
                      href={content.meta.next}
                      className="text-sm tracking-tighter text-black hover:opacity-60 transition-opacity"
                    >
                      Next Section →
                    </Link>
                  ) : (
                    <Link
                      href={moduleBasePath}
                      className="text-sm tracking-tighter text-black hover:opacity-60 transition-opacity"
                    >
                      Back to Module →
                    </Link>
                  )}
                </div>
              )}

              {/* Right sidebar - Section navigation */}
              {isSection && moduleSections.length > 0 && (
                <aside className="hidden lg:block w-56 flex-shrink-0">
                  <div className="sticky top-32">
                    <p className="text-sm font-normal tracking-tighter text-gray-400 uppercase mb-6">
                      Sections
                    </p>
                    <nav className="space-y-3">
                      {moduleSections.map((s) => {
                        const sSlug = s.slug;
                        const isActive = sSlug === currentSectionSlug;
                        return (
                          <Link
                            key={sSlug}
                            href={`${moduleBasePath}/${sSlug}`}
                            className={`block text-lg font-normal tracking-tighter leading-snug transition-colors ${
                              isActive 
                                ? 'text-black' 
                                : 'text-gray-400 hover:text-black'
                            }`}
                          >
                            {s.meta.title}
                          </Link>
                        );
                      })}
                    </nav>

                    {/* Next / Previous Navigation */}
                    {(content.meta.prev || content.meta.next) && (
                      <div className="mt-8 pt-6 border-t border-gray-100 space-y-2">
                        {content.meta.next ? (
                          <Link
                            href={content.meta.next}
                            className="block text-lg font-normal tracking-tighter text-black hover:opacity-60 transition-opacity"
                          >
                            Next Section →
                          </Link>
                        ) : (
                          <Link
                            href={moduleBasePath}
                            className="block text-lg font-normal tracking-tighter text-black hover:opacity-60 transition-opacity"
                          >
                            Back to Module →
                          </Link>
                        )}
                        {content.meta.prev && (
                          <Link
                            href={content.meta.prev}
                            className="block text-lg font-normal tracking-tighter text-gray-400 hover:text-black transition-colors"
                          >
                            ← Previous Section
                          </Link>
                        )}
                      </div>
                    )}
                  </div>
                </aside>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Module index bottom nav - go to first section */}
      {isModuleIndex && course && (
        <div>
          <div className="px-4 md:px-6">
            <div className="max-w-6xl mx-auto py-8 flex items-center justify-between">
              {prevModule ? (
                <Link
                  href={`${courseBasePath}/${prevModule.id}`}
                  className="text-sm tracking-tighter text-gray-400 hover:text-black transition-colors"
                >
                  ← {prevModule.title}
                </Link>
              ) : (
                <Link
                  href={courseBasePath}
                  className="text-sm tracking-tighter text-gray-400 hover:text-black transition-colors"
                >
                  ← {course.title}
                </Link>
              )}
              {frontmatterSections.length > 0 ? (
                <Link
                  href={`/campus/${resolvedParams.slug.join('/')}/${frontmatterSections[0].id}`}
                  className="text-sm tracking-tighter text-black hover:opacity-60 transition-opacity"
                >
                  Start: {frontmatterSections[0].title} →
                </Link>
              ) : nextModule ? (
                <Link
                  href={`${courseBasePath}/${nextModule.id}`}
                  className="text-sm tracking-tighter text-gray-400 hover:text-black transition-colors"
                >
                  {nextModule.title} →
                </Link>
              ) : (
                <Link
                  href={courseBasePath}
                  className="text-sm tracking-tighter text-gray-400 hover:text-black transition-colors"
                >
                  Back to Course →
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      <LearnFooter />
    </div>
  );
}

function formatSlug(slug: string): string {
  return slug
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .replace(/\bAi\b/g, 'AI')
    .replace(/\bMl\b/g, 'ML')
    .replace(/\bDl\b/g, 'DL')
    .replace(/(\d)\s+(\d)/g, '$1.$2'); // "1 2" -> "1.2"
}

// ─── Course Overview Component ────────────────────────────────────────────────

function CourseOverviewPage({ courseId }: { courseId: string }) {
  const course = getCourseById(courseId);
  if (!course) return notFound();

  const content = getContentBySlug([courseId]);
  const components = useMDXComponents({});

  const firstModule = course.modules[0];
  const lastModule = course.modules[course.modules.length - 1];
  const moduleRange = `${firstModule.module}–${lastModule.module}`;

  return (
    <div className="bg-white flex flex-col min-h-screen">
      <LearnHeader />

      {/* Hero */}
      <div className="px-4 md:px-6 flex items-start pt-24 md:pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-2xl">
            <Link
              href="/campus"
              className="text-sm font-normal tracking-tighter text-gray-400 hover:text-black transition-colors"
            >
              Back to Campus
            </Link>
            <h1 className="text-3xl md:text-5xl lg:text-7xl font-normal tracking-[-0.07em] text-black leading-tight mt-4 md:mt-6">
              {course.title}
            </h1>
            <p className="text-sm font-normal tracking-tighter text-gray-400 mt-6">
              Modules {moduleRange} · {course.modules.length} module{course.modules.length !== 1 ? 's' : ''} · {course.duration}
            </p>
          </div>
          <div className="border-t border-gray-100 mt-10"></div>
        </div>
      </div>

      {/* Content */}
      <section className="w-full flex-1 py-12 md:py-24 bg-white">
        <div className="px-4 md:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="max-w-2xl">
              {/* Course description */}
              <div className="space-y-4 text-base md:text-lg font-normal tracking-tighter text-black leading-relaxed mb-10 md:mb-16">
                <p>{course.description}</p>
              </div>

              {/* MDX body content if it exists */}
              {content && content.content.trim() && (
                <div className="mb-16">
                  <article className="max-w-none">
                    <MDXRemote
                      source={content.content}
                      components={components}
                      options={{
                        mdxOptions: {
                          remarkPlugins: [remarkGfm],
                        },
                      }}
                    />
                  </article>
                </div>
              )}

              {/* Module listing */}
              <div>
                <h2 className="text-2xl font-normal tracking-tighter text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                  Stage {course.stage} Curriculum
                </h2>
                <div className="space-y-8 text-lg font-normal tracking-tighter text-black leading-relaxed">
                  {course.modules.map((mod) => (
                    <div key={mod.id}>
                      <h3 className="text-lg font-normal tracking-tighter text-black mb-3">
                        <Link
                          href={`/campus/${courseId}/${mod.id}`}
                          className="hover:underline underline-offset-4"
                        >
                          Module {mod.module} — {mod.title}
                        </Link>
                        <span className="text-sm font-normal text-gray-400 ml-3">{mod.duration}</span>
                      </h3>
                      <ul className="list-disc list-inside space-y-2">
                        {mod.sections.map((s) => (
                          <li key={s.id}>
                            <Link
                              href={`/campus/${courseId}/${mod.id}/${s.id}`}
                              className="hover:underline underline-offset-4"
                            >
                              {s.title}
                            </Link>
                            <span className="text-sm text-gray-400 ml-2">{s.duration}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer nav - full width */}
            <div className="mt-16 pt-8">
              <div className="flex items-center justify-between">
                <Link
                  href="/campus"
                  className="text-sm font-normal tracking-tighter text-gray-400 hover:text-black transition-colors"
                >
                  ← Back to Campus
                </Link>
                <Link
                  href={`/campus/${courseId}/${firstModule.id}`}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-black text-white text-sm font-normal tracking-tighter hover:opacity-80 transition-opacity"
                >
                  Start Module {firstModule.module} →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <LearnFooter />
    </div>
  );
}
