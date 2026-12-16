#!/usr/bin/env node
/**
 * 内容字数与质量统计脚本：精确统计 src/content/articles/*.md 的有效正文中文字符数、FAQ数与内链数
 */
import fs from 'node:fs';
import path from 'node:path';

const ART_DIR = path.join(process.cwd(), 'src/content/articles');
if (!fs.existsSync(ART_DIR)) {
  console.error('文章目录不存在');
  process.exit(1);
}

const files = fs.readdirSync(ART_DIR).filter((f) => f.endsWith('.md')).sort();
const targets = {
  pillar: [9500, 12000],
  reviews: [4800, 6500],
  routes: [9500, 12000],
  ip: [9500, 12000],
  protocols: [9500, 12000],
  windows: [9500, 12000],
  mac: [9500, 12000],
  android: [9500, 12000],
  ios: [9500, 12000],
  linux: [9500, 12000],
  guides: [9500, 12000],
};

let totalZhChars = 0;
let totalFaqs = 0;
let totalLinks = 0;
const byCategory = {};
const underMin = [];

for (const file of files) {
  const raw = fs.readFileSync(path.join(ART_DIR, file), 'utf-8').replace(/^\uFEFF/, '');
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) {
    console.error(`[Frontmatter解析失败] ${file}`);
    continue;
  }
  const fm = match[1];
  const body = match[2];

  const catMatch = fm.match(/^category:\s*["']?([a-z]+)["']?/m);
  const category = catMatch ? catMatch[1] : 'unknown';

  // Count effective Chinese characters in body (excluding markdown syntax / whitespace)
  const zhMatches = body.match(/[\u4e00-\u9fff]/g) || [];
  const zhCount = zhMatches.length;

  // Count FAQs in frontmatter
  const faqMatches = fm.match(/^\s*-\s*question:/gm) || [];
  const faqCount = faqMatches.length;

  // Count internal markdown links in body
  const linkMatches = body.match(/\]\(\/[^)]+\)/g) || [];
  const linkCount = linkMatches.length;

  totalZhChars += zhCount;
  totalFaqs += faqCount;
  totalLinks += linkCount;

  if (!byCategory[category]) byCategory[category] = { count: 0, chars: 0 };
  byCategory[category].count += 1;
  byCategory[category].chars += zhCount;

  const [minTarget] = targets[category] || [3000, 6000];
  if (zhCount < minTarget) {
    underMin.push({ file, category, zhCount, minTarget });
  }
}

console.log('=== jichangshuju.blog 内容字数与质量审计 ===');
console.log(`总文章数: ${files.length}`);
console.log(`有效正文总中文字符数: ${totalZhChars.toLocaleString()}`);
console.log(`文章内置 FAQ 总数: ${totalFaqs}`);
console.log(`正文内链总数: ${totalLinks}`);
console.log('\n按分类统计:');
for (const [cat, stat] of Object.entries(byCategory)) {
  console.log(`  - ${cat}: ${stat.count} 篇 | 总字数 ${stat.chars.toLocaleString()} | 篇均 ${Math.round(stat.chars / stat.count).toLocaleString()} 字`);
}

if (underMin.length > 0) {
  console.log(`\n⚠️ 低于目标字数下限的文章 (${underMin.length} 篇):`);
  for (const item of underMin) {
    console.log(`  - ${item.file} (${item.category}): ${item.zhCount} 字 < 目标 ${item.minTarget} 字`);
  }
  process.exit(2);
} else {
  console.log('\n✅ 全部文章达到有效中文字符数标准！');
}
