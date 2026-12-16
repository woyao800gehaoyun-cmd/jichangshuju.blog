# Bing Webmaster Tools 与 IndexNow 接入操作手册（jichangshuju.blog）

> **合规声明**：当前工作区未绑定用户的 Bing Webmaster Tools / Google Search Console 账号授权，因此本文档为**上线前就绪方案与人工接入指引**，不声称已完成实际站点验证或已获得收录。

## 1. 站点所有权验证步骤（Bing Webmaster Tools）

1. 登录 [Bing Webmaster Tools](https://www.bing.com/webmasters/)，点击「添加网站」，输入正式域名：`https://jichangshuju.blog/`。
2. 推荐使用 **DNS TXT 记录验证**（在 Cloudflare DNS 面板添加 Bing 提供的 TXT 记录）或 **HTML Meta 标签验证**（将 `<meta name="msvalidate.01" content="..." />` 添加至 `src/layouts/BaseLayout.astro` 的 `<head>` 中并重新部署）。
3. 验证通过后，在「站点地图（Sitemaps）」中提交正式 Sitemap 地址：
   `https://jichangshuju.blog/sitemap.xml`

## 2. IndexNow 配置状态

- **密钥文件位置**：`public/8f3c9a2e7b414d60a5e1f2c8d9b04763.txt`（构建后输出为 `https://jichangshuju.blog/8f3c9a2e7b414d60a5e1f2c8d9b04763.txt`）。
- **脚本配置文件**：`scripts/indexing/indexnow.config.json`（仅限维护脚本读取，未泄露至任何客户端 JS 包）。
- **推送命令**（仅在新增页面、实质内容更新或删除页面后执行）：
  ```bash
  node scripts/indexing/indexnow-submit.mjs https://jichangshuju.blog/ https://jichangshuju.blog/guides/2026-2027-airport-recommendation-guide/
  ```
- **提交日志**：自动追加至 `seo/indexing-log/indexnow-submissions.jsonl`。

## 3. URL 检查与抓取错误监测流程

1. 站点部署至 Cloudflare Pages 并绑定 `jichangshuju.blog` 后，在 Bing Webmaster Tools「URL 检查」中抽检首页、排行榜、品牌档案页与核心支柱文章。
2. 核对返回的 Canonical、HTTP 200 状态、索引许可状态与移动可用性，并将真实查询结果登记到 `seo/indexing-log/indexing-registry.csv`（未查询前一律保持 `未知`）。
3. 切记：**IndexNow 返回 200/202 不代表已收录；Sitemap 存在不代表已收录；页面被抓取不代表已获得排名。**
