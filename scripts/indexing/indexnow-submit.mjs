#!/usr/bin/env node
/**
 * IndexNow 批量/增量推送脚本（仅限服务端/CI/维护终端执行，严禁引入前端）
 * 用法：
 *   node scripts/indexing/indexnow-submit.mjs --all-sitemap [--dry-run]
 *   node scripts/indexing/indexnow-submit.mjs [--dry-run] <url1> [url2 ...]
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CONFIG_PATH = path.join(ROOT, 'scripts/indexing/indexnow.config.json');
const SITEMAP_PATH = path.join(ROOT, 'dist/sitemap.xml');
const LOG_DIR = path.join(ROOT, 'seo/indexing-log');
const LOG_FILE = path.join(LOG_DIR, 'indexnow-submissions.jsonl');

const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8'));

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const allSitemap = args.includes('--all-sitemap');

let urls = args.filter((a) => a.startsWith('http://') || a.startsWith('https://'));

if (allSitemap) {
  if (!fs.existsSync(SITEMAP_PATH)) {
    console.error('ERROR: dist/sitemap.xml 不存在，请先运行 npm run build');
    process.exit(1);
  }
  const xml = fs.readFileSync(SITEMAP_PATH, 'utf-8');
  const locMatches = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  urls = Array.from(new Set([...urls, ...locMatches]));
}

if (urls.length === 0) {
  console.log('用法:');
  console.log('  node scripts/indexing/indexnow-submit.mjs --all-sitemap [--dry-run]');
  console.log('  node scripts/indexing/indexnow-submit.mjs [--dry-run] <url1> [url2 ...]');
  process.exit(0);
}

// 校验所有 URL 属于正式域名且不包含 404
urls = urls.filter((u) => u.startsWith(`https://${config.host}/`) && !u.includes('/404'));

const payload = {
  host: config.host,
  key: config.key,
  keyLocation: config.keyLocation,
  urlList: urls,
};

async function run() {
  fs.mkdirSync(LOG_DIR, { recursive: true });
  const timestamp = new Date().toISOString();

  if (dryRun) {
    console.log(
      `[DRY-RUN] IndexNow 校验通过：host=${payload.host}, keyLocation=${payload.keyLocation}, 待提交 URL 数量=${payload.urlList.length}`
    );
    console.log('  示例前 5 条:', payload.urlList.slice(0, 5));
    return;
  }

  for (const endpoint of config.endpoints) {
    let status = 0;
    let statusText = '';
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 15000);
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        signal: ctrl.signal,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify(payload),
      });
      status = res.status;
      statusText = res.statusText;
    } catch (err) {
      statusText = err instanceof Error ? err.message : String(err);
    } finally {
      clearTimeout(timer);
    }

    const record = {
      timestamp,
      endpoint,
      urlCount: urls.length,
      urls,
      httpStatus: status,
      statusText,
      note: 'IndexNow 提交成功（200/202）仅表示搜索引擎已收到通知，不代表页面已收录或获得排名。',
    };
    fs.appendFileSync(LOG_FILE, JSON.stringify(record) + '\n', 'utf-8');
    console.log(`[IndexNow] ${endpoint} -> HTTP ${status} (${statusText}) | 提交 ${urls.length} 条 URL`);
  }
}

run();
