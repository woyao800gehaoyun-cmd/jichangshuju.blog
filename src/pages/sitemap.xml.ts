import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { getAllAirports } from '@utils/airports';
import { SITE_META } from '@data/navigation/siteNav';

interface UrlEntry {
  loc: string;
  lastmod: string;
  changefreq: string;
  priority: string;
}

export const GET: APIRoute = async () => {
  const brands = getAllAirports();
  const articles = await getCollection('articles');

  const latestBrandDate = brands
    .map((b) => b.updated_at)
    .sort()
    .reverse()[0] ?? SITE_META.established;

  const latestArticleDate = articles
    .map((a) => a.data.updatedAt)
    .sort()
    .reverse()[0] ?? SITE_META.established;

  const latestGlobalDate = [latestBrandDate, latestArticleDate].sort().reverse()[0];

  const urls: UrlEntry[] = [
    { loc: `${SITE_META.domain}/`, lastmod: latestGlobalDate, changefreq: 'weekly', priority: '1.0' },
    { loc: `${SITE_META.domain}/ranking/`, lastmod: latestBrandDate, changefreq: 'weekly', priority: '0.9' },
    { loc: `${SITE_META.domain}/brands/`, lastmod: latestBrandDate, changefreq: 'weekly', priority: '0.9' },
    { loc: `${SITE_META.domain}/packages/`, lastmod: latestBrandDate, changefreq: 'weekly', priority: '0.9' },
    { loc: `${SITE_META.domain}/routes/`, lastmod: latestArticleDate, changefreq: 'monthly', priority: '0.8' },
    { loc: `${SITE_META.domain}/protocols/`, lastmod: latestArticleDate, changefreq: 'monthly', priority: '0.8' },
    { loc: `${SITE_META.domain}/clients/`, lastmod: latestArticleDate, changefreq: 'monthly', priority: '0.8' },
    { loc: `${SITE_META.domain}/guides/`, lastmod: latestArticleDate, changefreq: 'weekly', priority: '0.9' },
    { loc: `${SITE_META.domain}/faq/`, lastmod: SITE_META.established, changefreq: 'monthly', priority: '0.7' },
  ];

  // Dynamic Brand Dossiers
  for (const b of brands) {
    urls.push({
      loc: `${SITE_META.domain}/airports/${b.slug}/`,
      lastmod: b.updated_at,
      changefreq: 'weekly',
      priority: '0.85',
    });
  }

  // Dynamic Articles (Exact genuine updatedAt from frontmatter)
  const sortedArticles = [...articles].sort((a, b) =>
    (a.data.slug ?? a.id).localeCompare(b.data.slug ?? b.id)
  );
  for (const art of sortedArticles) {
    const slug = art.data.slug ?? art.id;
    urls.push({
      loc: `${SITE_META.domain}/guides/${slug}/`,
      lastmod: art.data.updatedAt,
      changefreq: art.data.category === 'pillar' ? 'weekly' : 'monthly',
      priority: art.data.category === 'pillar' ? '0.9' : '0.8',
    });
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
