import { REGION_LIST } from './lib/grants';

export default function sitemap() {
  const baseUrl = 'https://boss-toolkit-eight.vercel.app';
  const now = new Date();

  const corePages = [
    { url: baseUrl, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: `${baseUrl}/ai-store`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/margin-calculator`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${baseUrl}/privacy`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
  ];

  const regionPages = REGION_LIST.map((r) => ({
    url: `${baseUrl}/grants/${r.slug}`,
    lastModified: now,
    changeFrequency: 'daily',
    priority: 0.85,
  }));

  return [...corePages, ...regionPages];
}
