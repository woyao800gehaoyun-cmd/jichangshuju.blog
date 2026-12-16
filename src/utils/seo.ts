import { SITE_META } from '@data/navigation/siteNav';

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export function buildCanonical(pathname: string): string {
  const clean = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const withSlash = clean.endsWith('/') || clean.includes('.') ? clean : `${clean}/`;
  return `${SITE_META.domain}${withSlash}`;
}

export function buildOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_META.brandZh,
    alternateName: SITE_META.brandEn,
    url: `${SITE_META.domain}/`,
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_META.domain}/images/logo.svg`,
      width: 240,
      height: 64,
    },
    description: `${SITE_META.slogan} 独立机场品牌资料、套餐核验数据库与跨境网络技术研究档案馆。`,
  };
}

export function buildWebSiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: `${SITE_META.brandZh}｜${SITE_META.titleMain}`,
    alternateName: SITE_META.host,
    url: `${SITE_META.domain}/`,
    inLanguage: 'zh-CN',
    description: SITE_META.slogan,
  };
}

export function buildBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url.startsWith('http') ? item.url : buildCanonical(item.url),
    })),
  };
}

export function buildArticleSchema(opts: {
  title: string;
  description: string;
  url: string;
  publishedAt: string;
  updatedAt: string;
  categoryLabel: string;
  keywords?: string[];
  type?: 'Article' | 'BlogPosting';
}) {
  return {
    '@context': 'https://schema.org',
    '@type': opts.type ?? 'Article',
    headline: opts.title,
    description: opts.description,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': opts.url,
    },
    datePublished: opts.publishedAt,
    dateModified: opts.updatedAt,
    articleSection: opts.categoryLabel,
    inLanguage: 'zh-CN',
    ...(opts.keywords && opts.keywords.length ? { keywords: opts.keywords.join(', ') } : {}),
    author: {
      '@type': 'Organization',
      name: `${SITE_META.brandZh}研究编辑部`,
      url: `${SITE_META.domain}/`,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_META.brandZh,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_META.domain}/images/logo.svg`,
      },
    },
  };
}

export function buildFAQSchema(faqs: { question: string; answer: string }[]) {
  if (!faqs || faqs.length === 0) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function buildItemListSchema(
  name: string,
  items: { name: string; url: string; description?: string }[]
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      url: item.url.startsWith('http') ? item.url : buildCanonical(item.url),
      ...(item.description ? { description: item.description } : {}),
    })),
  };
}

export function buildHowToSchema(opts: {
  name: string;
  description: string;
  steps: { name: string; text: string }[];
}) {
  if (!opts.steps || opts.steps.length === 0) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: opts.name,
    description: opts.description,
    step: opts.steps.map((s, idx) => ({
      '@type': 'HowToStep',
      position: idx + 1,
      name: s.name,
      text: s.text,
    })),
  };
}
