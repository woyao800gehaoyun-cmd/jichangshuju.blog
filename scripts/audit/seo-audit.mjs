#!/usr/bin/env node
/**
 * jichangshuju.blog 自动化 SEO 与工程验收脚本
 * 检查 dist/ 产物中的 Title/Description/H1/Canonical/内链/Sitemap/Robots/JSON-LD/IndexNow/图片属性/Pagefind
 * 并自动更新 seo/indexing-log/indexing-registry.csv（未实测搜索引擎状态统一标记为「未知」）
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const INDEXNOW_CFG = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'scripts/indexing/indexnow.config.json'), 'utf-8')
);

if (!fs.existsSync(DIST)) {
  console.error('ERROR: dist/ 目录不存在，请先执行 npm run build');
  process.exit(1);
}

function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else acc.push(full);
  }
  return acc;
}

const allFiles = walk(DIST);
const htmlFiles = allFiles.filter((f) => f.endsWith('.html'));

const titles = new Map();
const descriptions = new Map();
const errors = [];
const warnings = [];
let totalInternalLinks = 0;
let jsonLdCount = 0;
let imgCount = 0;
let imgMissingAlt = 0;
let imgMissingSize = 0;
let canonicalCount = 0;

function routeFromHtml(filePath) {
  const rel = path.relative(DIST, filePath).replace(/\\/g, '/');
  if (rel === 'index.html') return '/';
  if (rel === '404.html' || rel === '404/index.html') return '/404/';
  if (rel.endsWith('/index.html')) return '/' + rel.slice(0, -'index.html'.length);
  return '/' + rel;
}

function distRouteExists(href) {
  const clean = href.split('#')[0].split('?')[0];
  if (!clean || clean === '/') return fs.existsSync(path.join(DIST, 'index.html'));
  if (clean.endsWith('.xml') || clean.endsWith('.txt') || clean.endsWith('.svg')) {
    return fs.existsSync(path.join(DIST, clean.slice(1)));
  }
  const trimmed = clean.replace(/^\/|\/$/g, '');
  return (
    fs.existsSync(path.join(DIST, trimmed, 'index.html')) ||
    fs.existsSync(path.join(DIST, `${trimmed}.html`)) ||
    fs.existsSync(path.join(DIST, trimmed))
  );
}

for (const file of htmlFiles) {
  const route = routeFromHtml(file);
  const html = fs.readFileSync(file, 'utf-8');
  const is404 = route === '/404/';

  // Title
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? titleMatch[1].trim() : '';
  if (!title) errors.push(`[Title缺失] ${route}`);
  else if (!is404) {
    if (titles.has(title)) errors.push(`[Title重复] "${title}" 同时出现在 ${titles.get(title)} 与 ${route}`);
    else titles.set(title, route);
  }

  // Description
  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  const desc = descMatch ? descMatch[1].trim() : '';
  if (!desc) errors.push(`[Description缺失] ${route}`);
  else if (!is404) {
    if (descriptions.has(desc)) errors.push(`[Description重复] ${descriptions.get(desc)} 与 ${route}`);
    else descriptions.set(desc, route);
  }

  // H1
  const h1Matches = html.match(/<h1[\s>]/gi) || [];
  if (h1Matches.length !== 1) {
    errors.push(`[H1数量异常=${h1Matches.length}] ${route}`);
  }

  // Canonical
  const canonMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i);
  if (!canonMatch) errors.push(`[Canonical缺失] ${route}`);
  else {
    canonicalCount++;
    if (!canonMatch[1].startsWith('https://jichangshuju.blog/')) {
      errors.push(`[Canonical域名异常] ${route} -> ${canonMatch[1]}`);
    }
  }

  // Robots noindex check
  const robotsMatch = html.match(/<meta\s+name="robots"\s+content="([^"]*)"/i);
  if (!is404 && robotsMatch && robotsMatch[1].includes('noindex')) {
    errors.push(`[正式页误设noindex] ${route}`);
  }

  // JSON-LD validation
  const ldRegex = /<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = ldRegex.exec(html)) !== null) {
    try {
      JSON.parse(m[1]);
      jsonLdCount++;
    } catch (e) {
      errors.push(`[JSON-LD语法错误] ${route}: ${e.message}`);
    }
  }

  // Internal links check (strip <script> blocks to avoid matching JS template literals)
  const htmlNoScript = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  const hrefRegex = /<a\s+[^>]*href="(\/[^"]*)"/gi;
  while ((m = hrefRegex.exec(htmlNoScript)) !== null) {
    const href = m[1];
    totalInternalLinks++;
    if (!distRouteExists(href)) {
      errors.push(`[死链] ${route} -> ${href}`);
    }
  }

  // Images alt + dimensions
  const imgRegex = /<img\s+([^>]*?)>/gi;
  while ((m = imgRegex.exec(html)) !== null) {
    imgCount++;
    const attrs = m[1];
    if (!/\balt="[^"]+"/i.test(attrs)) {
      imgMissingAlt++;
      errors.push(`[图片缺ALT] ${route}: <img ${attrs.slice(0, 60)}>`);
    }
    if (!/\bwidth=/i.test(attrs) || !/\bheight=/i.test(attrs)) {
      imgMissingSize++;
      warnings.push(`[图片缺宽高属性] ${route}: <img ${attrs.slice(0, 60)}>`);
    }
  }
}

// Check robots.txt
const robotsPath = path.join(DIST, 'robots.txt');
if (!fs.existsSync(robotsPath)) {
  errors.push('[robots.txt缺失]');
} else {
  const robotsTxt = fs.readFileSync(robotsPath, 'utf-8');
  if (/^Disallow:\s*\/\s*$/m.test(robotsTxt)) errors.push('[robots.txt包含危险的 Disallow: /]');
  if (!robotsTxt.includes('Sitemap: https://jichangshuju.blog/sitemap.xml')) {
    errors.push('[robots.txt缺少Sitemap声明]');
  }
}

// Check sitemap.xml
const sitemapPath = path.join(DIST, 'sitemap.xml');
const sitemapUrls = [];
if (!fs.existsSync(sitemapPath)) {
  errors.push('[sitemap.xml缺失]');
} else {
  const xml = fs.readFileSync(sitemapPath, 'utf-8');
  const urlBlockRegex = /<url>\s*<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g;
  let sm;
  while ((sm = urlBlockRegex.exec(xml)) !== null) {
    const loc = sm[1];
    const lastmod = sm[2];
    sitemapUrls.push({ loc, lastmod });
    if (loc.includes('/404')) errors.push(`[Sitemap误收404] ${loc}`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(lastmod)) errors.push(`[Sitemap lastmod格式异常] ${loc} -> ${lastmod}`);
    const relPath = loc.replace('https://jichangshuju.blog', '') || '/';
    if (!distRouteExists(relPath)) errors.push(`[Sitemap URL在dist中不存在] ${loc}`);
  }
}

// Check Pagefind
const pagefindJs = path.join(DIST, 'pagefind/pagefind.js');
if (!fs.existsSync(pagefindJs)) {
  errors.push('[Pagefind索引缺失] dist/pagefind/pagefind.js 未生成');
}

// Check IndexNow key file & verify no key leak in client assets
const keyFile = path.join(DIST, `${INDEXNOW_CFG.key}.txt`);
if (!fs.existsSync(keyFile)) {
  errors.push(`[IndexNow密钥文件缺失] dist/${INDEXNOW_CFG.key}.txt`);
}
const jsFiles = allFiles.filter((f) => f.endsWith('.js') && !f.includes('pagefind'));
for (const jf of jsFiles) {
  const content = fs.readFileSync(jf, 'utf-8');
  if (content.includes(INDEXNOW_CFG.key)) {
    errors.push(`[安全隐患] IndexNow 密钥泄露至客户端脚本: ${path.relative(DIST, jf)}`);
  }
}

// Generate seo/indexing-log/indexing-registry.csv
const logDir = path.join(ROOT, 'seo/indexing-log');
fs.mkdirSync(logDir, { recursive: true });
const csvLines = [
  'url,page_type,first_published,last_updated,canonical,sitemap_status,indexnow_submitted_at,indexnow_status,bing_status,google_status,notes',
];
for (const u of sitemapUrls) {
  const rel = u.loc.replace('https://jichangshuju.blog', '') || '/';
  let pageType = 'hub';
  if (rel === '/') pageType = 'home';
  else if (rel.startsWith('/airports/')) pageType = 'brand';
  else if (rel.startsWith('/guides/') && rel !== '/guides/') pageType = 'article';
  csvLines.push(
    `${u.loc},${pageType},2026-12-16,${u.lastmod},${u.loc},included,未提交,未提交,未知,未知,等待部署后接入Bing/Google站长平台核验`
  );
}
fs.writeFileSync(path.join(logDir, 'indexing-registry.csv'), csvLines.join('\n') + '\n', 'utf-8');

console.log('=== jichangshuju.blog 自动化 SEO 与工程验收报告 ===');
console.log(`HTML页面总数: ${htmlFiles.length} (含 404)`);
console.log(`唯一Title数: ${titles.size}`);
console.log(`唯一Description数: ${descriptions.size}`);
console.log(`Canonical数量: ${canonicalCount}`);
console.log(`Sitemap收录URL数: ${sitemapUrls.length}`);
console.log(`JSON-LD脚本总数: ${jsonLdCount}`);
console.log(`站内链接总引用次数: ${totalInternalLinks}`);
console.log(`图片总数: ${imgCount} (缺ALT: ${imgMissingAlt}, 缺尺寸: ${imgMissingSize})`);
console.log(`Pagefind索引: ${fs.existsSync(pagefindJs) ? 'PASS' : 'FAIL'}`);
console.log(`IndexNow密钥文件: ${fs.existsSync(keyFile) ? 'PASS' : 'FAIL'}`);
console.log(`错误数: ${errors.length}, 警告数: ${warnings.length}`);

if (warnings.length > 0) {
  console.log('\n--- 警告 ---');
  warnings.forEach((w) => console.log('WARN:', w));
}
if (errors.length > 0) {
  console.log('\n--- 错误 ---');
  errors.forEach((e) => console.log('ERR:', e));
  process.exit(1);
}
console.log('\n✅ 全部 SEO 与工程验收检查通过！');
