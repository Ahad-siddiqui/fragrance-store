// One-off local dev seeder — populates an otherwise-empty database with an
// admin user, a test customer, brands/categories, a handful of products
// with variants + stock, a coupon, and homepage slider/banner content, so
// the storefront and admin dashboard aren't blank on first run.
//
// Run with: npm run seed --workspace=@fragrance/api
// (or from apps/api: npm run seed)
//
// Safe to re-run — every insert is an upsert keyed on a unique field
// (email/slug/sku/code), so running it twice never creates duplicates.
import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db';
import { env } from '../config/env';
import { logger } from '../utils/logger';
import {
  User,
  Brand,
  Category,
  Product,
  ProductVariant,
  Inventory,
  Coupon,
  Slider,
  Banner,
} from '../models';

async function seed() {
  await connectDatabase(env.mongodbUri);
  logger.info('Seeding database...');

  const admin = await User.findOneAndUpdate(
    { email: 'admin@maison.com' },
    {
      name: 'Maison Admin',
      email: 'admin@maison.com',
      password: 'Admin@12345',
      role: 'super_admin',
      isEmailVerified: true,
      status: 'active',
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );
  // findOneAndUpdate skips the pre('save') password-hashing hook, so hash
  // explicitly and re-save whenever the password field was (re)written.
  admin.password = 'Admin@12345';
  await admin.save();

  const customer = await User.findOneAndUpdate(
    { email: 'customer@maison.com' },
    {
      name: 'Test Customer',
      email: 'customer@maison.com',
      password: 'Customer@12345',
      role: 'customer',
      isEmailVerified: true,
      status: 'active',
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );
  customer.password = 'Customer@12345';
  await customer.save();

  const categoryDefs = [
    { name: 'For Him', slug: 'for-him' },
    { name: 'For Her', slug: 'for-her' },
    { name: 'Unisex', slug: 'unisex' },
  ];
  const categories = await Promise.all(
    categoryDefs.map((def) =>
      Category.findOneAndUpdate({ slug: def.slug }, { ...def, status: 'active' }, { upsert: true, new: true }),
    ),
  );

  const brandDefs = [
    { name: 'Maison Rare', slug: 'maison-rare' },
    { name: 'Ombre Atelier', slug: 'ombre-atelier' },
    { name: 'Velour & Co', slug: 'velour-co' },
  ];
  const brands = await Promise.all(
    brandDefs.map((def) => Brand.findOneAndUpdate({ slug: def.slug }, { ...def, status: 'active' }, { upsert: true, new: true })),
  );

  const productDefs = [
    { name: 'Noir Absolu', slug: 'noir-absolu', brand: 0, category: 0, base: 95 },
    { name: 'Santal Mirage', slug: 'santal-mirage', brand: 0, category: 2, base: 120 },
    { name: 'Rose Éclat', slug: 'rose-eclat', brand: 1, category: 1, base: 110 },
    { name: 'Iris Nocturne', slug: 'iris-nocturne', brand: 1, category: 1, base: 135 },
    { name: 'Cedre Sauvage', slug: 'cedre-sauvage', brand: 2, category: 0, base: 89 },
    { name: 'Ambre Doré', slug: 'ambre-dore', brand: 2, category: 2, base: 145 },
  ];

  for (const def of productDefs) {
    const product = await Product.findOneAndUpdate(
      { slug: def.slug },
      {
        name: def.name,
        slug: def.slug,
        description: `${def.name} is a signature composition from ${brandDefs[def.brand].name} — layered top notes give way to a warm, lingering base. Considered gifting, presented in the maison's signature bottle.`,
        images: [
          `https://picsum.photos/seed/${def.slug}-1/900/1125`,
          `https://picsum.photos/seed/${def.slug}-2/900/1125`,
        ],
        brand: brands[def.brand]._id,
        category: categories[def.category]._id,
        status: 'active',
      },
      { upsert: true, new: true },
    );

    const variantDefs = [
      { size: '50ml EDP', price: def.base, compareAtPrice: undefined, stock: 30 },
      { size: '100ml EDP', price: Math.round(def.base * 1.6), compareAtPrice: Math.round(def.base * 1.8), stock: 18 },
    ];

    for (const variantDef of variantDefs) {
      const sku = `${def.slug}-${variantDef.size.split('ml')[0]}`.toUpperCase();
      const variant = await ProductVariant.findOneAndUpdate(
        { sku },
        {
          product: product._id,
          sku,
          size: variantDef.size,
          price: variantDef.price,
          compareAtPrice: variantDef.compareAtPrice,
          status: 'active',
        },
        { upsert: true, new: true },
      );

      await Inventory.findOneAndUpdate(
        { variant: variant._id },
        { variant: variant._id, quantity: variantDef.stock, status: 'active' },
        { upsert: true, new: true },
      );
    }
  }

  await Coupon.findOneAndUpdate(
    { code: 'WELCOME10' },
    {
      code: 'WELCOME10',
      discountType: 'percentage',
      discountValue: 10,
      usageLimit: 0,
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 365),
      status: 'active',
    },
    { upsert: true, new: true },
  );

  await Slider.findOneAndUpdate(
    { title: 'The Winter Edit' },
    {
      title: 'The Winter Edit',
      imageUrl: 'https://picsum.photos/seed/maison-hero-1/1920/1080',
      order: 1,
      status: 'active',
    },
    { upsert: true, new: true },
  );
  await Slider.findOneAndUpdate(
    { title: 'Considered Gifting' },
    {
      title: 'Considered Gifting',
      imageUrl: 'https://picsum.photos/seed/maison-hero-2/1920/1080',
      order: 2,
      status: 'active',
    },
    { upsert: true, new: true },
  );

  await Banner.findOneAndUpdate(
    { title: 'New Season Arrivals' },
    {
      title: 'New Season Arrivals',
      imageUrl: 'https://picsum.photos/seed/maison-banner/1600/700',
      linkUrl: '/category/all',
      status: 'active',
    },
    { upsert: true, new: true },
  );

  logger.info('Seed complete.');
  logger.info('Admin login    -> admin@maison.com / Admin@12345');
  logger.info('Customer login -> customer@maison.com / Customer@12345');
  logger.info('Coupon code    -> WELCOME10 (10% off)');

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((error) => {
  logger.error('Seeding failed', { error: error instanceof Error ? error.message : error });
  process.exit(1);
});
