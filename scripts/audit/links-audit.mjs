#!/usr/bin/env node
/**
 * 跳转链接实时连通性 & 全站 51 篇文章外部链接一致性审计脚本
 */
import fs from 'node:fs';
import path from 'node:path';

const expected = {
  guangnianti: { url: 'https://gnt001.gntvipaff.cc/#/?code=3Nq3FpHu', code: 'GNT80', name: '光年梯' },
  jilianyun: { url: 'https://haozevpn02.jlyvipaff.com/#/?code=6aTAi9bW', code: 'JLY888', name: '极连云' },
  kuaili: { url: 'https://aolaiyun01.kuailiaff.com/#/?code=AFR8PsiY', code: 'kl888', name: '快狸' },
  sujie: { url: 'https://pygllc.speedworldaff.cc/#/?code=7s0EsI7w', code: 'sujie888', name: '速界' },
  'bianyuan-jiedian': { url: 'https://wep.edgenovaaff.com/#/?code=4wmwcLDL', code: 'xk808', name: '边缘节点' },
  kexinyun: { url: 'https://everett7623.kosingaff.com//#/?code=4PQnpXx6', code: 'kxy80', name: '可信云' },
};

async function checkUrl(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 12000);
  const start = Date.now();
  try {
    const res = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      signal: ctrl.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
    });
    return { ok: res.ok, status: res.status, ms: Date.now() - start, finalUrl: res.url };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      ms: Date.now() - start,
      error: err instanceof Error ? err.message : String(err),
    };
  } finally {
    clearTimeout(timer);
  }
}

async function main() {
  console.log('=== 1. JSON 品牌档案链接与优惠码核对 ===');
  let hasError = false;
  for (const [slug, exp] of Object.entries(expected)) {
    const data = JSON.parse(fs.readFileSync(path.join('src/data/airports', `${slug}.json`), 'utf-8'));
    const okUrl = data.register_url === exp.url && data.official_url === exp.url;
    const okCode = data.promo_code === exp.code;
    if (!okUrl || !okCode) hasError = true;
    console.log(
      `  [${exp.display_order ?? data.display_order}] ${exp.name} (${slug}) | URL一致: ${okUrl} | 优惠码一致: ${okCode} | 套餐数: ${data.packages.length}`
    );
  }

  console.log('\n=== 2. 6 个推广跳转链接实时 HTTP 连通性检测 ===');
  for (const [slug, exp] of Object.entries(expected)) {
    const r = await checkUrl(exp.url);
    if (r.status > 0) {
      console.log(`  ${exp.name} | HTTP ${r.status} | ${r.ms}ms | ${exp.url}`);
    } else {
      console.log(`  ${exp.name} | ERROR (${r.error}) | ${r.ms}ms | ${exp.url}`);
    }
  }

  console.log('\n=== 3. 全站 51 篇文章外部链接一致性检查 ===');
  const artDir = 'src/content/articles';
  const files = fs.readdirSync(artDir).filter((f) => f.endsWith('.md')).sort();
  const affCounts = new Map();
  const validUrls = new Set(Object.values(expected).map((x) => x.url));
  const badUrls = [];
  let bomCount = 0;

  for (const f of files) {
    const buf = fs.readFileSync(path.join(artDir, f));
    if (buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) bomCount++;
    const text = buf.toString('utf-8');
    const matches = text.match(/https?:\/\/[^\s)"'>\]`]+/g) || [];
    for (const rawUrl of matches) {
      const u = rawUrl.replace(/[.,;，。；]+$/, '');
      if (u.includes('aff.') || u.includes('code=')) {
        affCounts.set(u, (affCounts.get(u) || 0) + 1);
        if (!validUrls.has(u)) {
          badUrls.push({ file: f, url: u });
        }
      }
    }
  }

  console.log(`  扫描文章数: ${files.length} | 含 UTF-8 BOM 文件数: ${bomCount}`);
  console.log('  文章中出现的推广链接频次:');
  for (const [u, cnt] of affCounts.entries()) {
    console.log(`    - ${String(cnt).padStart(2, ' ')} 次 -> ${u}`);
  }
  console.log(`  异常/不匹配推广链接数: ${badUrls.length}`);
  if (badUrls.length > 0) {
    for (const b of badUrls) console.log(`    WARN: ${b.file} -> ${b.url}`);
  }

  console.log('\n=== 4. dist/ 构建产物中 6 个推广链接覆盖检测 ===');
  const distIndex = fs.readFileSync('dist/index.html', 'utf-8');
  for (const [slug, exp] of Object.entries(expected)) {
    const inHome = distIndex.includes(exp.url);
    const inBrand = fs.readFileSync(path.join('dist/airports', slug, 'index.html'), 'utf-8').includes(exp.url);
    const inReview = fs
      .readFileSync(path.join('dist/guides', `review-${slug}`, 'index.html'), 'utf-8')
      .includes(exp.url);
    console.log(`  ${exp.name} | 首页:${inHome} | 品牌档案页:${inBrand} | 评测文章页:${inReview}`);
    if (!inHome || !inBrand) hasError = true;
  }

  if (hasError) process.exit(1);
}

main();
