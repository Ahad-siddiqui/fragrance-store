// Navigation config (navbar links, footer links, admin sidebar links).
export interface NavItem {
  title: string;
  href: string;
}

export const mainNav: NavItem[] = [
  { title: 'All Fragrances', href: '/category/all' },
  { title: 'Journal', href: '/blog' },
  { title: 'Contact', href: '/contact' },
];

export interface FooterLinkGroup {
  title: string;
  items: NavItem[];
}

export const footerNav: FooterLinkGroup[] = [
  {
    title: 'Shop',
    items: [
      { title: 'All Fragrances', href: '/category/all' },
      { title: 'New Arrivals', href: '/category/all?sort=newest' },
    ],
  },
  {
    title: 'Help',
    items: [
      { title: 'Contact Us', href: '/contact' },
      { title: 'FAQs', href: '/faqs' },
      { title: 'Order Tracking', href: '/account/orders' },
    ],
  },
  {
    title: 'Company',
    items: [
      { title: 'Our Journal', href: '/blog' },
      { title: 'Privacy Policy', href: '/pages/privacy-policy' },
      { title: 'Terms of Service', href: '/pages/terms-of-service' },
    ],
  },
];

export interface AdminNavGroup {
  section: string;
  items: NavItem[];
}

export const adminNav: AdminNavGroup[] = [
  {
    section: 'Overview',
    items: [
      { title: 'Dashboard', href: '/admin' },
      { title: 'Analytics', href: '/admin/analytics' },
      { title: 'Reports', href: '/admin/reports' },
    ],
  },
  {
    section: 'Catalog',
    items: [
      { title: 'Products', href: '/admin/products' },
      { title: 'Categories', href: '/admin/categories' },
      { title: 'Subcategories', href: '/admin/subcategories' },
      { title: 'Brands', href: '/admin/brands' },
      { title: 'Inventory', href: '/admin/inventory' },
    ],
  },
  {
    section: 'Sales',
    items: [
      { title: 'Orders', href: '/admin/orders' },
      { title: 'Customers', href: '/admin/customers' },
      { title: 'Coupons', href: '/admin/coupons' },
      { title: 'Gift Cards', href: '/admin/gift-cards' },
      { title: 'Reviews', href: '/admin/reviews' },
      { title: 'Returns & Refunds', href: '/admin/returns' },
      { title: 'Invoices', href: '/admin/invoices' },
    ],
  },
  {
    section: 'Growth',
    items: [
      { title: 'Loyalty Program', href: '/admin/loyalty' },
      { title: 'Referrals', href: '/admin/referrals' },
      { title: 'Shipping Zones', href: '/admin/shipping' },
      { title: 'Tax Rules', href: '/admin/tax' },
    ],
  },
  {
    section: 'Content',
    items: [
      { title: 'CMS Pages', href: '/admin/cms' },
      { title: 'Blog', href: '/admin/blog' },
      { title: 'FAQs', href: '/admin/faqs' },
      { title: 'Contact Messages', href: '/admin/contact' },
    ],
  },
  {
    section: 'Administration',
    items: [
      { title: 'Users', href: '/admin/users' },
      { title: 'Roles', href: '/admin/roles' },
      { title: 'Notifications', href: '/admin/notifications' },
      { title: 'Audit Logs', href: '/admin/audit-logs' },
      { title: 'Settings', href: '/admin/settings' },
    ],
  },
];
