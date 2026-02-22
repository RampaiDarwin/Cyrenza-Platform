import { notFound } from 'next/navigation';
import { MDXRemote } from 'next-mdx-remote/rsc';
import Link from 'next/link';
import remarkGfm from 'remark-gfm';
import { getContentBySlug, getAllContentSlugs } from '@/lib/content';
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
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps) {
  const resolvedParams = await params;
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
  const content = getContentBySlug(resolvedParams.slug);
  
  if (!content) {
    notFound();
  }
  
  const components = useMDXComponents({});
  const isModuleIndex = resolvedParams.slug.length === 2 && resolvedParams.slug[1].startsWith('module-');
  const isSection = resolvedParams.slug.some(s => s.startsWith('section-') || s === 'bonus' || s === 'summary');
  
  // Get sections from frontmatter for module index pages
  const frontmatterSections = content.meta.sections || [];

  return (
    <div className="bg-white flex flex-col">
      <LearnHeader />
      <main className="px-4 md:px-6 min-h-[calc(100vh-4rem)] flex items-start pt-40">
        <div className="max-w-6xl mx-auto w-full">
          <div className="max-w-3xl">
          {/* Breadcrumb */}
          <nav className="mb-8">
            <ol className="flex items-center gap-2 text-sm tracking-tighter text-gray-500">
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
            <div className="mb-4">
              <span className="text-sm tracking-tighter text-gray-500">
                {content.meta.module}
              </span>
            </div>
          )}

          {/* Title */}
          <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black mb-4">
            {content.meta.title}
          </h1>

          {/* Duration */}
          {content.meta.duration && (
            <p className="text-gray-500 tracking-tighter mb-8">
              {content.meta.duration}
            </p>
          )}

          {/* Description for module index */}
          {content.meta.description && isModuleIndex && (
            <p 
              className="mt-8 text-2xl md:text-3xl font-normal tracking-tighter leading-snug max-w-2xl mb-12 text-black"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              {content.meta.description}
            </p>
          )}

          {/* Sections list for module index pages */}
          {isModuleIndex && frontmatterSections.length > 0 && (
            <div className="mb-12">
              <h2 className="w-fit text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight mb-4">
                Sections
              </h2>
              <div className="divide-y divide-gray-200 border-y border-gray-200">
                {frontmatterSections.map((section, index) => (
                  <Link
                    key={section.id}
                    href={`/campus/${resolvedParams.slug.join('/')}/${section.id}`}
                    className="flex items-center justify-between py-3 hover:bg-gray-50 transition-colors group"
                  >
                    <span className="tracking-tighter text-black group-hover:underline">
                      {index + 1}. {section.title}
                    </span>
                    <span className="text-sm text-gray-400 tracking-tighter">
                      {section.duration}
                    </span>
                  </Link>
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

          {/* Navigation */}
          {isSection && (
            <div className="mt-16 pt-8 border-t border-gray-200">
              <div className="flex justify-between items-center">
                {content.meta.prev ? (
                  <Link
                    href={content.meta.prev}
                    className="flex items-center gap-2 text-gray-600 hover:text-black tracking-tighter transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    Previous Section
                  </Link>
                ) : (
                  <div />
                )}
                {content.meta.next ? (
                  <Link
                    href={content.meta.next}
                    className="flex items-center gap-2 text-gray-600 hover:text-black tracking-tighter transition-colors"
                  >
                    Next Section
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                ) : (
                  <div />
                )}
              </div>
            </div>
          )}

          {/* Back to module link for sections */}
          {isSection && (
            <div className="mt-8">
              <Link
                href={`/campus/${resolvedParams.slug.slice(0, -1).join('/')}`}
                className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-black tracking-tighter transition-colors"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Back to Module Overview
              </Link>
            </div>
          )}
          </div>
        </div>
        </div>
      </main>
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
