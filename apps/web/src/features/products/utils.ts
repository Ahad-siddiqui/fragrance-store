// Product feature utilities — category tree flattening/lookup shared by the
// category listing page (resolves a URL slug to the category id the
// /storefront/products endpoint filters on).
import type { CategoryNode } from './types';

export interface FlatCategory {
  id: string;
  name: string;
  slug: string;
  depth: number;
}

export function flattenCategories(tree: CategoryNode[], depth = 0): FlatCategory[] {
  return tree.flatMap((node) => [
    { id: node.id, name: node.name, slug: node.slug, depth },
    ...flattenCategories(node.children, depth + 1),
  ]);
}

export function findCategoryBySlug(tree: CategoryNode[], slug: string): FlatCategory | undefined {
  return flattenCategories(tree).find((category) => category.slug === slug);
}
