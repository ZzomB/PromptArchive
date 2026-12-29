import type { Metadata } from 'next';
import { getPromptById, getPrompts } from '@/lib/notion';
import { PromptDetailModal } from '@/components/PromptDetailModal';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export async function generateStaticParams() {
  const prompts = await getPrompts();
  return prompts.map((p) => ({ id: p.id }));
}

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const prompt = await getPromptById(id);

  if (!prompt) {
    return {
      title: "Prompt Not Found | Prompt Archive",
    };
  }

  const title = `${prompt.title} | Prompt Archive - WeDoDare`;
  const description = prompt.description || `${prompt.title} 프롬프트 상세 정보 및 인터랙티브 파싱 도구`;
  const path = `/function/PromptArchive/prompt/${id}`;

  return {
    title,
    description,
    alternates: {
      canonical: path,
    },
    robots: {
      index: false,
      follow: true,
    },
    openGraph: {
      title,
      description,
      url: `https://www.wedodare.com${path}`,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function DirectPromptPage({ params }: Props) {
  const { id } = await params;
  const prompt = await getPromptById(id);

  if (!prompt) {
    notFound();
  }

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-8 flex flex-col gap-6">
      {/* Back to list button */}
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-primary transition-colors w-fit"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>전체 목록으로 돌아가기</span>
      </Link>

      {/* Main Full-Page Content Card */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
        <PromptDetailModal prompt={prompt} isModal={false} />
      </div>
    </div>
  );
}
