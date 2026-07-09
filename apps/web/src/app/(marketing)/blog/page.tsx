// Blog listing page — Server Component, SSR/ISR for SEO.
import type { Metadata } from 'next';
import Link from 'next/link';
import { serverGet } from '@/lib/server-fetch';
import { siteConfig } from '@/config/site';
import { StorefrontPagination } from '@/components/storefront/StorefrontPagination';
import type { ApiResponse } from '@/types';

interface BlogPostSummary {
  _id: string;
  title: string;
  slug: string;
  content: string;
  author: { name: string };
  createdAt: string;
}

interface BlogPageProps {
  searchParams: Promise<{ page?: string }>;
}

export const metadata: Metadata = {
  title: 'The Journal',
  description: `Fragrance guides, scent stories, and news from ${siteConfig.name}.`,
  alternates: { canonical: '/blog' },
};

function excerpt(content: string, length = 180) {
  const plain = content.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return plain.length > length ? `${plain.slice(0, length).trimEnd()}…` : plain;
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const { page: pageParam } = await searchParams;
  const page = Number(pageParam ?? 1);
  const limit = 9;

  const response = (await serverGet<BlogPostSummary[]>('/storefront/blog', {
    params: { page, limit },
    revalidate: 120,
  })) as ApiResponse<BlogPostSummary[]>;

  const posts = response.data;
  const meta = response.meta ?? { page, limit, total: posts.length };

  return (
    <div className="container py-12">
      <div className="mb-10 text-center">
        <h1 className="font-serif text-4xl">The Journal</h1>
        <p className="mt-3 text-muted-foreground">Scent stories, guides, and news from {siteConfig.name}.</p>
      </div>

      {posts.length === 0 ? (
        <p className="py-16 text-center text-muted-foreground">No journal entries yet — check back soon.</p>
      ) : (
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <article key={post._id} className="group flex flex-col border border-border p-6 transition hover:border-accent">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                {new Date(post.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
              <h2 className="mt-2 font-serif text-xl leading-snug">
                <Link href={`/blog/${post.slug}`} className="transition group-hover:text-accent">
                  {post.title}
                </Link>
              </h2>
              <p className="mt-3 flex-1 text-sm text-muted-foreground">{excerpt(post.content)}</p>
              <p className="mt-4 text-xs text-muted-foreground">By {post.author?.name ?? 'Maison'}</p>
              <Link
                href={`/blog/${post.slug}`}
                className="mt-4 text-sm font-medium uppercase tracking-wide text-accent underline underline-offset-4"
              >
                Read more
              </Link>
            </article>
          ))}
        </div>
      )}

      <StorefrontPagination
        page={meta.page}
        limit={meta.limit}
        total={meta.total}
        searchParams={{ page: pageParam }}
        basePath="/blog"
      />
    </div>
  );
}
