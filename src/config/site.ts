export const siteConfig = {
  name: 'Chitter',
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000'),
  description: 'A real-time community chat platform.'
};

export type SiteConfig = typeof siteConfig;
