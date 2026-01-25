import { Metadata } from 'next';
import KnowledgeWorkerPage from '@/views/knowledge-workers/KnowledgeWorkerPage';
import { industryAgents } from '@/data/industryAgents';
import { nameToSlug, findAgentBySlug } from '@/utils/knowledgeWorkerUtils';

// Generate static params for all 80 knowledge workers
export async function generateStaticParams() {
  return industryAgents.map((agent) => ({
    slug: nameToSlug(agent.name),
  }));
}

// Generate metadata for each page
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const agent = findAgentBySlug(slug);
  
  if (!agent) {
    return {
      title: 'Knowledge Worker Not Found | Cyrenza',
    };
  }

  return {
    title: `${agent.name} | AI Knowledge Worker | Cyrenza`,
    description: agent.description,
    openGraph: {
      title: `${agent.name} | AI Knowledge Worker | Cyrenza`,
      description: agent.description,
      type: 'website',
    },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <KnowledgeWorkerPage slug={slug} />;
}
