import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import { SITE_META } from '@data/navigation/siteNav';

export async function GET(context: APIContext) {
  const articles = (await getCollection('articles')).sort((a, b) =>
    b.data.updatedAt.localeCompare(a.data.updatedAt)
  );

  return rss({
    title: `${SITE_META.brandZh}｜${SITE_META.titleMain}`,
    description: `${SITE_META.slogan} 2026–2027年机场推荐、梯子推荐、品牌套餐数据库与五端客户端研究档案。`,
    site: context.site ?? SITE_META.domain,
    items: articles.map((post) => ({
      title: post.data.title,
      pubDate: new Date(post.data.publishedAt),
      description: post.data.description,
      link: `/guides/${post.data.slug ?? post.id}/`,
      categories: [post.data.categoryLabel, post.data.primaryKeyword],
    })),
    customData: `<language>zh-CN</language>`,
  });
}
