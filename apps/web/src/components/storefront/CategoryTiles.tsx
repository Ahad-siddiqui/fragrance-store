// Category tile grid — pure/server-renderable.
import Image from 'next/image';
import Link from 'next/link';

interface CategoryTile {
  _id: string;
  name: string;
  slug: string;
  imageUrl?: string;
}

export function CategoryTiles({ categories }: { categories: CategoryTile[] }) {
  if (categories.length === 0) return null;

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {categories.map((category) => (
        <Link
          key={category._id}
          href={`/category/${category.slug}`}
          className="group relative flex aspect-square items-end overflow-hidden rounded-md bg-secondary p-4"
        >
          {category.imageUrl && (
            <Image
              src={category.imageUrl}
              alt={category.name}
              fill
              sizes="(min-width: 768px) 22vw, 45vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          )}
          <span className="relative z-10 font-serif text-lg text-foreground group-hover:text-accent">
            {category.name}
          </span>
        </Link>
      ))}
    </div>
  );
}
