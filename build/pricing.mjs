// Pricing data (USD base). Converted to the visitor's local currency in the browser.
export const P = (usd, per = '') => `<span data-p="${usd}"${per ? ` data-per="${per}"` : ''}>$${usd.toLocaleString('en-US')}${per}</span>`;

export const TYPES = [
  ['website', 'Business website', 1500, 2, 'Pages', 'Website', 'Up to 8 pages, motion design, contact forms, admin panel & CMS.'],
  ['booking', 'Booking website', 2500, 3, 'Pages', 'Website', 'Website + online booking / reservations with an admin calendar.'],
  ['shop', 'Online store', 3500, 4, 'Products', 'Website', 'Catalogue, cart, checkout, payments, orders & stock admin.'],
  ['crm', 'CRM system', 6000, 8, 'Modules', 'CRM', 'Leads, pipeline, customers, tasks, reports, roles.'],
  ['erp', 'ERP system', 7500, 10, 'Modules', 'ERP', 'Inventory, sales, purchasing, production / HR, finance, reports.'],
  ['tool', 'Internal tool', 4000, 6, 'Modules', 'Internal tool', 'Storage, dispatch, asset or approval system for your team.'],
  ['app', 'Mobile app', 8000, 10, 'Screens', 'Mobile app', 'iOS + Android app with admin dashboard.']
];
export const SIZES = [['Starter', 1, 'Small business, core features'], ['Growth', 1.6, 'More pages / modules, multiple roles'], ['Large', 2.5, 'Multi-branch, complex workflows']];
export const FEATURES = [
  ['pay', 'Online payments', 500], ['book', 'Booking & calendar', 600], ['acct', 'Customer accounts / login', 500], ['lang', 'Multi-language', 400],
  ['wa', 'WhatsApp / SMS / email alerts', 400], ['rep', 'Reports & dashboards', 700], ['imp', 'Import data from Excel', 300], ['seo', 'SEO & speed pack', 300],
  ['int', 'Third-party integrations (Tally, Stripe, Zoho…)', 900], ['appx', 'Companion mobile app', 5000]
];
// hosting / backup / data plans (monthly)
export const CARE = [
  ['none', 'Self-hosted', 0, ['You host it on your own server', 'Full source code handed over', '30 days free support']],
  ['start', 'Starter Cloud', 29, ['Hosting + SSL + domain setup', 'Weekly backups (4 kept)', '10 GB data storage', 'Security updates']],
  ['biz', 'Business Cloud', 79, ['Daily backups (30 kept)', '50 GB data storage', 'Uptime monitoring 24/7', '2 hrs changes / month']],
  ['ent', 'Enterprise Cloud', 199, ['Hourly backups + off-site copy', '250 GB data, dedicated server', 'Priority support (4h response)', '6 hrs changes / month']]
];
export const EXAMPLES = [
  ['restaurant', 'Restaurant with table booking', 'booking', 0, ['pay'], 'biz', 'Menu, reservations, private-dining enquiries — staff confirm bookings from the admin.'],
  ['gym', 'Gym with class booking & plans', 'booking', 1, ['pay', 'acct'], 'biz', 'Class schedule, memberships, payments and a member list for coaches.'],
  ['retail', 'Fashion / retail online store', 'shop', 0, ['seo'], 'start', 'Products, cart, checkout and an orders & stock dashboard.'],
  ['@forgeos-steel-erp', 'Steel factory ERP', 'erp', 1, ['rep', 'imp'], 'ent', 'Production orders, raw-material stock, purchasing, dispatch and finance.'],
  ['@estatedesk-realestate-crm', 'Real-estate agency CRM', 'crm', 0, ['wa'], 'biz', 'Leads, viewings, deal pipeline and agent performance.'],
  ['@munch-food-delivery-app', 'Food delivery app', 'app', 0, ['pay', 'wa'], 'biz', 'Customer app for ordering + restaurant admin dashboard.']
];
export const est = (t, s, f, c) => {
  const T = TYPES.find(x => x[0] === t), S = SIZES[s][1];
  return { one: Math.round((T[2] * S + f.reduce((a, k) => a + FEATURES.find(x => x[0] === k)[2], 0)) / 50) * 50, mo: CARE.find(x => x[0] === c)[2], wk: Math.round(T[3] * (0.6 + S * 0.5) + f.length * .5) };
};
