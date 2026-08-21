import { notFound } from 'next/navigation';
import { MDXRemote } from 'next-mdx-remote/rsc';
import Link from 'next/link';
import remarkGfm from 'remark-gfm';
import rehypePrettyCode from 'rehype-pretty-code';
import rehypeSlug from 'rehype-slug';
import {
  getContentBySlug,
  getAllContentSlugs,
  getModuleSections,
  getCourseById,
  getAllCourseIds,
  extractHeadings,
  getAdjacentCourses,
  getAllSectionKeysForCourse,
  hasSummary,
} from '@/lib/content';
import { getProgrammeForCourse } from '@/lib/programme';
import { useMDXComponents as getMDXComponents } from '../../../mdx-components';
import LearnHeader from '@/components/layout/LearnHeader';
import LearnFooter from '@/components/layout/LearnFooter';
import ProgressTracker from '@/components/learn/ProgressTracker';
import KeyboardNav from '@/components/learn/KeyboardNav';
import ReadingProgress from '@/components/learn/ReadingProgress';
import SectionToc from '@/components/learn/SectionToc';
import SectionStatus from '@/components/learn/SectionStatus';
import CourseProgressBadge from '@/components/learn/CourseProgressBadge';
import ResumeCard from '@/components/learn/ResumeCard';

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

  // ─── Module / Section / Summary pages ────────────────────────────────
  const content = getContentBySlug(resolvedParams.slug);

  if (!content) {
    notFound();
  }

  const components = getMDXComponents({});
  const isModuleIndex = resolvedParams.slug.length === 2 && resolvedParams.slug[1].startsWith('module-');
  const isSection = resolvedParams.slug.some(s => s.startsWith('section-') || s === 'bonus' || s === 'summary');
  const isStageSummary = resolvedParams.slug.length === 2 && resolvedParams.slug[1] === 'summary';

  // Get sections from frontmatter for module index pages
  const frontmatterSections = content.meta.sections || [];

  // Get sibling sections for sidebar navigation on section pages
  // slug structure: ['foundations-of-ai', 'module-1-1', 'section-1']
  const moduleSections = isSection && !isStageSummary && resolvedParams.slug.length >= 2
    ? getModuleSections(resolvedParams.slug[0], resolvedParams.slug[1])
    : [];

  // Current section slug (last part)
  const currentSectionSlug = resolvedParams.slug[resolvedParams.slug.length - 1];
  // Base path for module (e.g. /campus/foundations-of-ai/module-1-1)
  const moduleBasePath = `/campus/${resolvedParams.slug.slice(0, 2).join('/')}`;
  // Course path (e.g. /campus/foundations-of-ai)
  const courseBasePath = `/campus/${resolvedParams.slug[0]}`;

  // Get course data for inter-module navigation
  const courseId = resolvedParams.slug[0];
  const course = getCourseById(courseId);
  const currentModuleId = resolvedParams.slug.length >= 2 ? resolvedParams.slug[1] : null;
  const currentModuleIndex = course ? course.modules.findIndex(m => m.id === currentModuleId) : -1;
  const prevModule = currentModuleIndex > 0 ? course!.modules[currentModuleIndex - 1] : null;
  const nextModule = currentModuleIndex >= 0 && currentModuleIndex < (course?.modules.length || 0) - 1
    ? course!.modules[currentModuleIndex + 1] : null;
  const currentModule = currentModuleIndex >= 0 ? course!.modules[currentModuleIndex] : null;

  const { next: nextCourse } = getAdjacentCourses(courseId);
  const programme = getProgrammeForCourse(courseId);

  // Headings for in-section TOC (section pages only)
  const headings = isSection ? extractHeadings(content.content) : [];

  // Compute href for ProgressTracker / next-stage CTA
  const currentHref = `/campus/${resolvedParams.slug.join('/')}`;

  // For the bottom nav: if we're on the last section of the last module, prefer summary > next stage
  let computedNextHref: string | null = null;
  let computedNextLabel: string | null = null;
  if (isSection && !isStageSummary) {
    if (content.meta.next) {
      computedNextHref = content.meta.next;
      computedNextLabel = 'Next Section';
    } else if (nextModule) {
      computedNextHref = `${courseBasePath}/${nextModule.id}`;
      computedNextLabel = `Next Module: ${nextModule.title}`;
    } else if (course && hasSummary(course.id)) {
      computedNextHref = `${courseBasePath}/summary`;
      computedNextLabel = 'Stage Summary';
    } else if (nextCourse) {
      computedNextHref = `/campus/${nextCourse.id}`;
      computedNextLabel = `Stage ${nextCourse.stage}: ${nextCourse.title}`;
    }
  }
  if (isStageSummary) {
    if (nextCourse) {
      computedNextHref = `/campus/${nextCourse.id}`;
      computedNextLabel = `Stage ${nextCourse.stage}: ${nextCourse.title}`;
    } else {
      computedNextHref = '/campus';
      computedNextLabel = 'Back to Campus';
    }
  }

  return (
    <div className="bg-white flex flex-col min-h-screen">
      {isSection && <ReadingProgress />}
      <LearnHeader />

      {isSection && course && (
        <ProgressTracker
          slugParts={resolvedParams.slug}
          href={currentHref}
          courseId={course.id}
          courseTitle={course.title}
          moduleTitle={currentModule?.title}
          sectionTitle={content.meta.title}
        />
      )}
      {isSection && (
        <KeyboardNav
          prev={content.meta.prev || (isStageSummary ? null : moduleBasePath)}
          next={computedNextHref}
        />
      )}

      {/* Hero */}
      <div className="px-4 md:px-6 flex items-start pt-24 md:pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-2xl">
            {/* Breadcrumb */}
            <nav className="mb-4 md:mb-6">
              <ol className="flex items-center gap-1.5 md:gap-2 text-xs md:text-sm tracking-[-0.025em] text-gray-400 flex-wrap">
                <li>
                  <Link href="/campus" className="hover:text-black transition-colors">
                    Campus
                  </Link>
                </li>
                {programme && (
                  <li className="flex items-center gap-2">
                    <span>/</span>
                    <Link
                      href={`/campus/${programme.id}`}
                      className="hover:text-black transition-colors"
                    >
                      {programme.title}
                    </Link>
                  </li>
                )}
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
              <p className="text-sm tracking-[-0.025em] text-gray-400 mb-4">
                {content.meta.module}
              </p>
            )}

            {/* Title */}
            <h1 className="text-3xl md:text-5xl lg:text-7xl font-normal tracking-[-0.025em] text-black leading-tight">
              {content.meta.title}
            </h1>

            {/* Duration */}
            {content.meta.duration && (
              <p className="text-sm font-normal tracking-[-0.025em] text-gray-400 mt-6">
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
                  <div className="space-y-4 text-base md:text-lg font-normal tracking-[-0.025em] text-black leading-relaxed mb-10 md:mb-16">
                    <p>{content.meta.description}</p>
                  </div>
                )}

                {/* Sections list for module index pages */}
                {isModuleIndex && frontmatterSections.length > 0 && course && currentModule && (
                  <div className="mb-10 md:mb-16">
                    <div className="flex items-center justify-between mb-4 md:mb-6">
                      <h2 className="text-xl md:text-2xl font-normal tracking-[-0.025em] text-black">Sections</h2>
                      <CourseProgressBadge
                        sectionKeys={currentModule.sections.map(
                          (s) => `${course.id}/${currentModule.id}/${s.id}`
                        )}
                      />
                    </div>
                    <ul className="space-y-3 md:space-y-4 text-base md:text-lg font-normal tracking-[-0.025em] text-black leading-relaxed">
                      {frontmatterSections.map((section, index) => (
                        <li key={section.id} className="flex items-center gap-3">
                          <SectionStatus slugParts={[course.id, currentModule.id, section.id]} />
                          <Link
                            href={`/campus/${resolvedParams.slug.join('/')}/${section.id}`}
                            className="flex-1 min-w-0 hover:underline underline-offset-4"
                          >
                            {index + 1}. {section.title}
                          </Link>
                          {section.duration && (
                            <span className="text-sm text-gray-400 flex-shrink-0">{section.duration}</span>
                          )}
                        </li>
                      ))}
                    </ul>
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
                        rehypePlugins: [rehypeSlug, [rehypePrettyCode, { theme: 'github-dark', keepBackground: true }]],
                      },
                    }}
                  />
                </article>

                {/* Mobile section picker (only on section pages, sidebar hidden on mobile) */}
                {isSection && !isStageSummary && moduleSections.length > 0 && (
                  <div className="lg:hidden mt-12 pt-8 border-t border-gray-100">
                    <p className="text-xs font-normal tracking-[-0.025em] text-gray-400 uppercase mb-4">
                      Sections in this module
                    </p>
                    <ul className="space-y-2.5">
                      {moduleSections.map((s) => {
                        const sSlug = s.slug;
                        const isActive = sSlug === currentSectionSlug;
                        return (
                          <li key={sSlug} className="flex items-center gap-2.5">
                            {course && currentModule && (
                              <SectionStatus slugParts={[course.id, currentModule.id, sSlug]} />
                            )}
                            <Link
                              href={`${moduleBasePath}/${sSlug}`}
                              className={`text-sm tracking-[-0.025em] ${isActive ? 'text-black font-medium' : 'text-gray-500'}`}
                            >
                              {s.meta.title}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </div>

              {/* Right sidebar - Section navigation + in-page TOC */}
              {isSection && (moduleSections.length > 0 || headings.length > 0) && (
                <aside className="hidden lg:block w-56 flex-shrink-0">
                  <div className="sticky top-24 space-y-10">
                    {moduleSections.length > 0 && course && currentModule && (
                      <nav>
                        <p className="text-xs font-normal tracking-[-0.025em] text-gray-400 uppercase mb-4">
                          Sections
                        </p>
                        <ul className="space-y-3">
                          {moduleSections.map((s) => {
                            const sSlug = s.slug;
                            const isActive = sSlug === currentSectionSlug;
                            return (
                              <li key={sSlug} className="flex items-start gap-2.5">
                                <span className="mt-[3px]">
                                  <SectionStatus slugParts={[course.id, currentModule.id, sSlug]} />
                                </span>
                                <Link
                                  href={`${moduleBasePath}/${sSlug}`}
                                  className={`block text-sm tracking-[-0.025em] leading-snug transition-colors ${
                                    isActive
                                      ? 'text-black font-medium'
                                      : 'text-gray-400 hover:text-black'
                                  }`}
                                >
                                  {s.meta.title}
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      </nav>
                    )}
                    {headings.length > 0 && (
                      <SectionToc headings={headings} />
                    )}
                  </div>
                </aside>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Section bottom nav - prev/next section + next module/summary/stage at end */}
      {isSection && (
        <div className="border-t border-gray-100">
          <div className="px-4 md:px-6">
            <div className="max-w-6xl mx-auto py-6 md:py-8 flex items-center justify-between gap-4">
              {(content.meta.prev || (isSection && !isStageSummary)) ? (
                <Link
                  href={content.meta.prev || moduleBasePath}
                  className="text-sm tracking-[-0.025em] text-gray-400 hover:text-black transition-colors"
                >
                  ← {content.meta.prev ? 'Previous' : 'Back to Module'}
                </Link>
              ) : (
                <span />
              )}

              <span
                aria-hidden="true"
                title="Use arrow keys to navigate"
                className="hidden md:inline-flex items-center gap-1.5 text-[10px] font-normal tracking-[-0.025em] uppercase text-gray-300"
              >
                <kbd className="inline-flex items-center justify-center w-5 h-5 border border-gray-200 rounded text-gray-400 font-sans">
                  ←
                </kbd>
                <kbd className="inline-flex items-center justify-center w-5 h-5 border border-gray-200 rounded text-gray-400 font-sans">
                  →
                </kbd>
                <span className="ml-1">to navigate</span>
              </span>

              {computedNextHref && computedNextLabel ? (
                <Link
                  href={computedNextHref}
                  className="text-sm tracking-[-0.025em] text-black hover:opacity-60 transition-opacity text-right"
                >
                  {computedNextLabel} →
                </Link>
              ) : (
                <Link
                  href={courseBasePath}
                  className="text-sm tracking-[-0.025em] text-black hover:opacity-60 transition-opacity"
                >
                  Back to Course →
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Module index bottom nav - go to first section */}
      {isModuleIndex && course && (
        <div>
          <div className="px-4 md:px-6">
            <div className="max-w-6xl mx-auto py-8 flex items-center justify-between">
              {prevModule ? (
                <Link
                  href={`${courseBasePath}/${prevModule.id}`}
                  className="text-sm tracking-[-0.025em] text-gray-400 hover:text-black transition-colors"
                >
                  ← {prevModule.title}
                </Link>
              ) : (
                <Link
                  href={courseBasePath}
                  className="text-sm tracking-[-0.025em] text-gray-400 hover:text-black transition-colors"
                >
                  ← {course.title}
                </Link>
              )}
              {frontmatterSections.length > 0 ? (
                <Link
                  href={`/campus/${resolvedParams.slug.join('/')}/${frontmatterSections[0].id}`}
                  className="text-sm tracking-[-0.025em] text-black hover:opacity-60 transition-opacity"
                >
                  Start: {frontmatterSections[0].title} →
                </Link>
              ) : nextModule ? (
                <Link
                  href={`${courseBasePath}/${nextModule.id}`}
                  className="text-sm tracking-[-0.025em] text-gray-400 hover:text-black transition-colors"
                >
                  {nextModule.title} →
                </Link>
              ) : (
                <Link
                  href={courseBasePath}
                  className="text-sm tracking-[-0.025em] text-black hover:opacity-60 transition-opacity"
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
  const components = getMDXComponents({});
  const { prev: prevCourse } = getAdjacentCourses(courseId);
  const sectionKeys = getAllSectionKeysForCourse(courseId);
  const programme = getProgrammeForCourse(courseId);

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
            {/* Breadcrumb */}
            <nav className="mb-4 md:mb-6">
              <ol className="flex items-center gap-1.5 md:gap-2 text-xs md:text-sm tracking-[-0.025em] text-gray-400 flex-wrap">
                <li>
                  <Link href="/campus" className="hover:text-black transition-colors">
                    Campus
                  </Link>
                </li>
                {programme && (
                  <li className="flex items-center gap-2">
                    <span>/</span>
                    <Link
                      href={`/campus/${programme.id}`}
                      className="hover:text-black transition-colors"
                    >
                      {programme.title}
                    </Link>
                  </li>
                )}
                <li className="flex items-center gap-2">
                  <span>/</span>
                  <span className="text-black">{course.title}</span>
                </li>
              </ol>
            </nav>
            <p className="text-sm tracking-[-0.025em] text-gray-400 mb-2">Stage {course.stage}</p>
            <h1 className="text-3xl md:text-5xl lg:text-7xl font-normal tracking-[-0.025em] text-black leading-tight">
              {course.title}
            </h1>
            <p className="text-sm font-normal tracking-[-0.025em] text-gray-400 mt-6">
              Modules {moduleRange} · {course.modules.length} module{course.modules.length !== 1 ? 's' : ''} · {course.duration}
            </p>
            <div className="mt-4">
              <CourseProgressBadge sectionKeys={sectionKeys} className="" />
            </div>
          </div>
          <div className="border-t border-gray-100 mt-10"></div>
        </div>
      </div>

      {/* Content */}
      <section className="w-full flex-1 py-12 md:py-24 bg-white">
        <div className="px-4 md:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="max-w-2xl">
              <ResumeCard />

              {/* Course description */}
              <div className="space-y-4 text-base md:text-lg font-normal tracking-[-0.025em] text-black leading-relaxed mb-10 md:mb-16">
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
                          rehypePlugins: [rehypeSlug, [rehypePrettyCode, { theme: 'github-dark', keepBackground: true }]],
                        },
                      }}
                    />
                  </article>
                </div>
              )}

              {/* Module listing */}
              <div>
                <h2 className="text-2xl font-normal tracking-[-0.025em] text-black mb-6" style={{ fontFamily: "var(--font-editorial)" }}>
                  Stage {course.stage} Curriculum
                </h2>
                <div className="space-y-8 text-lg font-normal tracking-[-0.025em] text-black leading-relaxed">
                  {course.modules.map((mod) => {
                    const moduleSectionKeys = mod.sections.map(
                      (s) => `${courseId}/${mod.id}/${s.id}`
                    );
                    return (
                      <div key={mod.id}>
                        <div className="flex items-baseline justify-between gap-4 mb-3">
                          <h3 className="text-lg font-normal tracking-[-0.025em] text-black">
                            <Link
                              href={`/campus/${courseId}/${mod.id}`}
                              className="hover:underline underline-offset-4"
                            >
                              Module {mod.module} — {mod.title}
                            </Link>
                            <span className="text-sm font-normal text-gray-400 ml-3">{mod.duration}</span>
                          </h3>
                          <CourseProgressBadge sectionKeys={moduleSectionKeys} showText={false} className="flex-shrink-0" />
                        </div>
                        <ul className="list-none space-y-2 ml-0">
                          {mod.sections.map((s) => (
                            <li key={s.id} className="flex items-center gap-2.5">
                              <SectionStatus slugParts={[courseId, mod.id, s.id]} />
                              <Link
                                href={`/campus/${courseId}/${mod.id}/${s.id}`}
                                className="flex-1 min-w-0 hover:underline underline-offset-4"
                              >
                                {s.title}
                              </Link>
                              <span className="text-sm text-gray-400 flex-shrink-0">{s.duration}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>

                {hasSummary(courseId) && (
                  <div className="mt-8">
                    <Link
                      href={`/campus/${courseId}/summary`}
                      className="text-sm tracking-[-0.025em] text-gray-500 hover:text-black underline underline-offset-4"
                    >
                      Stage {course.stage} Summary →
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Footer nav - full width */}
            <div className="mt-16 pt-8 border-t border-gray-100">
              <div className="flex flex-wrap items-center justify-between gap-4">
                {prevCourse ? (
                  <Link
                    href={`/campus/${prevCourse.id}`}
                    className="text-sm tracking-[-0.025em] text-gray-400 hover:text-black transition-colors"
                  >
                    ← Stage {prevCourse.stage}: {prevCourse.title}
                  </Link>
                ) : programme ? (
                  <Link
                    href={`/campus/${programme.id}`}
                    className="text-sm tracking-[-0.025em] text-gray-400 hover:text-black transition-colors"
                  >
                    ← {programme.title}
                  </Link>
                ) : (
                  <Link
                    href="/campus"
                    className="text-sm tracking-[-0.025em] text-gray-400 hover:text-black transition-colors"
                  >
                    ← Back to Campus
                  </Link>
                )}
                <Link
                  href={`/campus/${courseId}/${firstModule.id}`}
                  className="text-sm font-normal tracking-[-0.025em] text-black hover:opacity-60 transition-opacity"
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
