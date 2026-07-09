// Express app wiring — global middleware order matters:
// requestId -> security headers -> cors -> body parsing -> cookies ->
// sanitization -> compression -> logging -> rate limiting -> routes ->
// 404 handler -> centralized error handler.
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import compression from 'compression';
import mongoSanitize from 'express-mongo-sanitize';
import morgan from 'morgan';
import { env } from './config/env';
import { logger } from './utils/logger';
import { requestId } from './middlewares/requestId.middleware';
import { globalLimiter } from './middlewares/rateLimiter.middleware';
import { errorHandler } from './middlewares/errorHandler.middleware';
import authRoutes from './modules/auth/auth.routes';
import usersRoutes from './modules/users/users.routes';
import brandsRoutes from './modules/brands/brands.routes';
import categoriesRoutes from './modules/categories/categories.routes';
import productsRoutes from './modules/products/products.routes';
import ordersRoutes from './modules/orders/orders.routes';
import couponsRoutes from './modules/coupons/coupons.routes';
import cmsRoutes from './modules/cms/cms.routes';
import bannersRoutes from './modules/banners/banners.routes';
import blogRoutes from './modules/blog/blog.routes';
import reviewsRoutes from './modules/reviews/reviews.routes';
import inventoryRoutes from './modules/inventory/inventory.routes';
import rolesRoutes from './modules/roles/roles.routes';
import settingsRoutes from './modules/settings/settings.routes';
import analyticsRoutes from './modules/analytics/analytics.routes';
import catalogRoutes from './modules/catalog/catalog.routes';
import cartRoutes from './modules/cart/cart.routes';
import wishlistRoutes from './modules/wishlist/wishlist.routes';
import addressesRoutes from './modules/addresses/addresses.routes';
import checkoutRoutes from './modules/checkout/checkout.routes';
import paymentsRoutes from './modules/payments/payments.routes';
import { stripeWebhook } from './modules/payments/payments.controller';
import newsletterRoutes from './modules/newsletter/newsletter.routes';
import faqsRoutes from './modules/faqs/faqs.routes';
import contactRoutes from './modules/contact/contact.routes';
import subcategoriesRoutes from './modules/subcategories/subcategories.routes';
import notificationsRoutes from './modules/notifications/notifications.routes';
import invoicesRoutes from './modules/invoices/invoices.routes';
import returnsRoutes from './modules/returns/returns.routes';
import refundsRoutes from './modules/refunds/refunds.routes';
import shippingRoutes from './modules/shipping/shipping.routes';
import taxRoutes from './modules/tax/tax.routes';
import loyaltyRoutes from './modules/loyalty/loyalty.routes';
import giftCardsRoutes from './modules/gift-cards/gift-cards.routes';
import referralsRoutes from './modules/referrals/referrals.routes';
import auditLogsRoutes from './modules/audit-logs/audit-logs.routes';

const app = express();

app.use(requestId);
app.use(helmet());
app.use(
  cors({
    origin: env.allowedOrigins,
    credentials: true,
  }),
);

// Stripe webhook signature verification needs the untouched raw request
// body, so this exact route is registered with express.raw() BEFORE the
// global express.json() parser below — any other route on this path would
// receive an already-parsed (and therefore unverifiable) body.
app.post('/api/v1/payments/webhook/stripe', express.raw({ type: 'application/json' }), stripeWebhook);

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser(env.cookieSecret));
app.use(mongoSanitize());
app.use(compression());
app.use(
  morgan('combined', {
    stream: { write: (message: string) => logger.info(message.trim()) },
  }),
);
app.use(globalLimiter);

app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', usersRoutes);
app.use('/api/v1/brands', brandsRoutes);
app.use('/api/v1/categories', categoriesRoutes);
app.use('/api/v1/products', productsRoutes);
app.use('/api/v1/orders', ordersRoutes);
app.use('/api/v1/coupons', couponsRoutes);
app.use('/api/v1/cms', cmsRoutes);
app.use('/api/v1/banners', bannersRoutes);
app.use('/api/v1/blog', blogRoutes);
app.use('/api/v1/reviews', reviewsRoutes);
app.use('/api/v1/inventory', inventoryRoutes);
app.use('/api/v1/roles', rolesRoutes);
app.use('/api/v1/settings', settingsRoutes);
app.use('/api/v1/analytics', analyticsRoutes);
app.use('/api/v1/storefront', catalogRoutes);
app.use('/api/v1/cart', cartRoutes);
app.use('/api/v1/wishlist', wishlistRoutes);
app.use('/api/v1/addresses', addressesRoutes);
app.use('/api/v1/checkout', checkoutRoutes);
app.use('/api/v1/payments', paymentsRoutes);
app.use('/api/v1/newsletter', newsletterRoutes);
app.use('/api/v1/faqs', faqsRoutes);
app.use('/api/v1/contact', contactRoutes);
app.use('/api/v1/subcategories', subcategoriesRoutes);
app.use('/api/v1/notifications', notificationsRoutes);
app.use('/api/v1/invoices', invoicesRoutes);
app.use('/api/v1/returns', returnsRoutes);
app.use('/api/v1/refunds', refundsRoutes);
app.use('/api/v1/shipping', shippingRoutes);
app.use('/api/v1/tax', taxRoutes);
app.use('/api/v1/loyalty', loyaltyRoutes);
app.use('/api/v1/gift-cards', giftCardsRoutes);
app.use('/api/v1/referrals', referralsRoutes);
app.use('/api/v1/audit-logs', auditLogsRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
});

app.use(errorHandler);

export default app;
