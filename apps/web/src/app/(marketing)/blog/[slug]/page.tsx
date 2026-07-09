// Blog post detail page — Server Component, SSR/ISR for SEO. Emits a JSON-LD
// Article schema so search engines can render rich results.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { serverGet } from '@/lib/server-fetch';
import { siteConfig } from '@/config/site';
import { Breadcrumbs } from '@/components/shared/Breadcrumbs';

interface BlogPostDetail {
  _id: string;
  title: string;
  slug: string;
  content: string;
  author: { name: string };
  createdAt: string;
  updatedAt: string;
}

interface BlogPostPageProps {
  // Next.js 15: `params` is a Promise in Server Components and must be awaited.
  params: Promise<{ slug: string }>;
}

async function getPost(slug: string): Promise<BlogPostDetail | null> {
  try {
    const { data } = await serverGet<BlogPostDetail>(`/storefront/blog/${slug}`, { revalidate: 120 });
    return data;
  } catch (error) {
    if (error instanceof Error && (error as Error & { status?: number }).status === 404) return null;
    throw error;
  }
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};

  const description = post.content.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 155);

  return {
    title: post.title,
    description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: { title: post.title, description, type: 'article' },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    author: { '@type': 'Person', name: post.author?.name ?? 'Maison' },
    datePublished: post.createdAt,
    dateModified: post.updatedAt,
    publisher: { '@type': 'Organization', name: siteConfig.name },
  };

  return (
    <div className="container max-w-3xl py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <Breadcrumbs items={[{ label: 'Journal', href: '/blog' }, { label: post.title }]} />

      <article>
        <header className="mb-8">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">
            {new Date(post.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })} · By{' '}
            {post.author?.name ?? 'Maison'}
          </p>
          <h1 className="mt-2 font-serif text-4xl leading-tight">{post.title}</h1>
        </header>

        <div
          className="prose prose-neutral max-w-none whitespace-pre-line text-base leading-relaxed text-foreground/90"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />
      </article>
    </div>
  );
}
