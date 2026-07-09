// catalog routes — fully public storefront browsing surface. No
// `authenticate` middleware anywhere in this router by design.
import { Router } from 'express';
import { validate } from '../../middlewares/validate.middleware';
import { catalogProductsQuerySchema, slugParamSchema } from './catalog.validation';
import {
  listProducts,
  getProductBySlug,
  getCategoryTree,
  listBrands,
  getHomepage,
  getCmsPage,
  listBlogPosts,
  getBlogPostBySlug,
  listFaqs,
} from './catalog.controller';

const router = Router();

router.get('/homepage', getHomepage);
router.get('/products', validate(catalogProductsQuerySchema, 'query'), listProducts);
router.get('/products/:slug', validate(slugParamSchema, 'params'), getProductBySlug);
router.get('/categories', getCategoryTree);
router.get('/brands', listBrands);
router.get('/pages/:slug', validate(slugParamSchema, 'params'), getCmsPage);
router.get('/blog', listBlogPosts);
router.get('/blog/:slug', validate(slugParamSchema, 'params'), getBlogPostBySlug);
router.get('/faqs', listFaqs);

export default router;
