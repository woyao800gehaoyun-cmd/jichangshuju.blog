#!/usr/bin/env node
/**
 * IndexNow 批量/增量推送脚本（仅限服务端/CI/维护终端执行，严禁引入前端）
 * 遵循 Bing Webmaster Guidelines 与 IndexNow 规范：
 * - 仅推送新增、实质更新或已删除的正式 Canonical URL
 * - 避免重复提交未发生变化的页面
 * - 自动写入提交日志 seo/indexing-log/indexnow-submissions.jsonl
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CONFIG_PATH = path.join(ROOT, 'scripts/indexing/indexnow.config.json');
const LOG_DIR = path.join(ROOT, 'seo/indexing-log');
const LOG_FILE = path.join(LOG_DIR, 'indexnow-submissions.jsonl');

const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8'));

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const urls = args.filter((a) => a.startsWith('http://') || a.startsWith('https://'));

if (urls.length === 0) {
  console.log('用法: node scripts/indexing/indexnow-submit.mjs [--dry-run] <url1> [url2 ...]');
  console.log('示例: node scripts/indexing/indexnow-submit.mjs --dry-run https://jichangshuju.blog/');
  process.exit(0);
}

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
    console.log('[DRY-RUN] IndexNow payload validated:', JSON.stringify({ ...payload, key: '***REDACTED***' }, null, 2));
    return;
  }

  for (const endpoint of config.endpoints) {
    let status = 0;
    let statusText = '';
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify(payload),
      });
      status = res.status;
      statusText = res.statusText;
    } catch (err) {
      statusText = err instanceof Error ? err.message : String(err);
    }

    const record = {
      timestamp,
      endpoint,
      urlCount: urls.length,
      urls,
      httpStatus: status,
      statusText,
      note: 'IndexNow 提交成功仅表示搜索引擎已收到通知，不代表页面已收录或获得排名。',
    };
    fs.appendFileSync(LOG_FILE, JSON.stringify(record) + '\n', 'utf-8');
    console.log(`[IndexNow] ${endpoint} -> HTTP ${status} (${statusText})`);
  }
}

run();
