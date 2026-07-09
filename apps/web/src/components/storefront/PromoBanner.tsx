// Single promotional banner strip — pure/server-renderable.
import Image from 'next/image';
import Link from 'next/link';

interface PromoBannerProps {
  title: string;
  imageUrl: string;
  linkUrl?: string;
}

export function PromoBanner({ title, imageUrl, linkUrl }: PromoBannerProps) {
  const content = (
    <div className="relative aspect-[21/9] w-full overflow-hidden rounded-md bg-secondary">
      <Image src={imageUrl} alt={title} fill sizes="100vw" className="object-cover" />
    </div>
  );

  return linkUrl ? (
    <Link href={linkUrl} aria-label={title}>
      {content}
    </Link>
  ) : (
    content
  );
}
