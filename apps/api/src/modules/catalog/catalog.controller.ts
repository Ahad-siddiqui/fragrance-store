// catalog controller — parses req/res, delegates to catalog.service.ts.
// Every route on this module is public (no authenticate middleware).
import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { catalogService } from './catalog.service';
import type { CatalogProductsQuery } from './catalog.validation';

export const listProducts = asyncHandler(async (req: Request, res: Response) => {
  const { items, meta } = await catalogService.listProducts(req.query as unknown as CatalogProductsQuery);
  sendSuccess(res, items, 'Products retrieved.', 200, meta);
});

export const getProductBySlug = asyncHandler(async (req: Request, res: Response) => {
  const product = await catalogService.getProductBySlug(req.params.slug);
  sendSuccess(res, product, 'Product retrieved.');
});

export const getCategoryTree = asyncHandler(async (_req: Request, res: Response) => {
  const tree = await catalogService.categoryTree();
  sendSuccess(res, tree, 'Categories retrieved.');
});

export const listBrands = asyncHandler(async (_req: Request, res: Response) => {
  const brands = await catalogService.listBrands();
  sendSuccess(res, brands, 'Brands retrieved.');
});

export const getHomepage = asyncHandler(async (_req: Request, res: Response) => {
  const data = await catalogService.homepage();
  sendSuccess(res, data, 'Homepage data retrieved.');
});

export const getCmsPage = asyncHandler(async (req: Request, res: Response) => {
  const page = await catalogService.getCmsPage(req.params.slug);
  sendSuccess(res, page, 'Page retrieved.');
});

export const listBlogPosts = asyncHandler(async (req: Request, res: Response) => {
  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 10);
  const { items, meta } = await catalogService.listBlogPosts(page, limit);
  sendSuccess(res, items, 'Blog posts retrieved.', 200, meta);
});

export const getBlogPostBySlug = asyncHandler(async (req: Request, res: Response) => {
  const post = await catalogService.getBlogPostBySlug(req.params.slug);
  sendSuccess(res, post, 'Blog post retrieved.');
});

export const listFaqs = asyncHandler(async (_req: Request, res: Response) => {
  const groups = await catalogService.listFaqs();
  sendSuccess(res, groups, 'FAQs retrieved.');
});
