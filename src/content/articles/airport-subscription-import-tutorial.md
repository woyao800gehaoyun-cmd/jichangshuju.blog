---
title: "机场订阅导入教程：订阅链接格式识别、五端一键导入与定时更新配置"
description: "全平台机场订阅导入完全指南，详解通用 Base64、Clash YAML、sing-box JSON 与 Quantumult X 订阅格式识别、五端一键与手动导入流程、定时更新设置与订阅链接防泄露安全规范。"
slug: "airport-subscription-import-tutorial"
category: "guides"
categoryLabel: "使用与排障"
primaryKeyword: "机场订阅导入"
secondaryKeywords: ["机场订阅链接怎么用", "一键导入订阅", "Clash与V2Ray订阅区别", "订阅定时更新", "多设备导入订阅"]
archiveCode: "ART-041"
publishedAt: "2026-12-16"
updatedAt: "2026-12-16"
answerFirst: "机场订阅链接本质上是一个动态返回节点列表与分流配置的 HTTPS 地址。正确导入订阅的第一原则是「客户端与订阅格式精准匹配」：Clash Verge Rev、FlClash、CMFA 与 Stash 使用 Clash YAML 订阅；v2rayNG 与 Shadowrocket 优先使用通用 Base64/节点订阅；sing-box 使用原生 JSON 订阅；Quantumult X 使用 QX 专属订阅。导入时优先使用机场面板的一键导入或手动复制纯链接，导入后务必开启 12–24 小时的定时更新，并严禁将包含个人 Token 的订阅链接发给他人或粘贴到不明在线转换站。"
featured: false
relatedSlugs: ["clash-subscription-import-tutorial", "shadowrocket-subscription-import-tutorial", "airport-subscription-failure-troubleshooting", "airport-connection-failure-troubleshooting"]
howToSteps:
  - name: "在机场后台核对当前订阅链接格式"
    text: "登录机场用户面板，找到「一键订阅」或「复制订阅地址」区域，明确区分通用订阅（Base64）、Clash 订阅（YAML）、sing-box 订阅（JSON）或智能自适应订阅。"
  - name: "根据当前设备客户端选择一键导入或手动粘贴"
    text: "如果当前设备已安装目标客户端，可直接点击面板对应的一键导入按钮唤起软件；若唤起失败，则点击「复制订阅地址」后在客户端内手动新建订阅粘贴。"
  - name: "执行首次拉取并核对节点数量与流量信息"
    text: "点击更新/下载订阅，确认节点列表成功刷出且套餐剩余流量、到期时间显示正常，排除空列表或解析报错。"
  - name: "设置合理的自动定时更新频率"
    text: "在客户端订阅设置中开启定时更新（建议桌面端设为 12–24 小时，移动端开启「打开时更新」），确保机场更换入口 IP 时自动无感同步。"
  - name: "核对分流模式并保护订阅链接安全"
    text: "确认客户端处于「规则模式（Rule）」而非全局模式；切勿在公开群组截图暴露订阅链接中的 Token 参数，一旦疑似泄露立即前往机场后台重置订阅地址。"
faqs:
  - question: "机场后台只有一个「复制订阅地址」按钮，既没写 Clash 也没写小火箭，怎么知道它支持哪个客户端？"
    answer: "现代主流机场面板（如 V2Board、Xboard、SSPanel 等）普遍支持「UA（User-Agent）智能识别」技术：同一条订阅链接，当你把它粘贴进 Clash Verge 时，客户端发送 Clash 的 UA，服务器就会返回 Clash YAML 配置；当你粘贴进 Shadowrocket 或 v2rayNG 时，服务器会识别 UA 并返回通用 Base64 节点列表。因此遇到单链接面板直接复制粘贴进目标客户端测试即可。"
  - question: "同一条机场订阅链接可以同时导入到手机、平板和电脑多个设备上吗？"
    answer: "绝大多数机场允许在多台自有设备上导入同一条订阅链接，但服务商通常会在套餐条款中限制「同时在线设备数（或同时在线 IP 数）」，部分不限设备数的套餐则按总流量计费。使用前请核对套餐说明，避免超出同时在线限制触发限速或账号风控。"
  - question: "订阅链接导入后，机场以后新增了节点或更换了中转服务器，我需要重新复制导入吗？"
    answer: "不需要重新复制。只要机场没有重置你的订阅 Token，你只需在客户端点击「更新订阅」，或提前开启「自动定时更新」，客户端就会向原订阅 URL 重新拉取最新节点列表并自动替换失效线路。"
  - question: "可以把机场订阅链接放到网上的免费「在线订阅转换」工具里转换格式吗？"
    answer: "极不建议将订阅链接提交给来源不明的第三方公共在线转换网站。订阅链接自带你的账号认证 Token 与全部节点密码，提交给不可信的后端服务器等同于把你的套餐流量与节点密钥拱手相让，极易导致流量被恶意盗刷。若确需转换格式，应优先使用机场自带的格式参数或自己在本地/私有服务器部署开源转换工具。"
sources:
  - "Clash / mihomo / sing-box / SIP008 订阅规范文档"
  - "机场数据 jichangshuju.blog 全平台客户端导入指南"
---

买好机场套餐之后，后台弹出来一串长得像乱码一样的 `https://...` 链接，旁边摆着“一键导入”“复制订阅”“二维码”几个按钮。很多人第一次碰到这一步就卡住了：点了没反应、粘进去报红字、好不容易导进去了结果节点列表空空如也，或者明明有几十个节点却一条都连不上。

其实订阅链接本身一点也不神秘。它既不是什么加密安装包，也不是静态的节点备份文件，而是一个**带着你个人身份凭证的动态配置接口**。客户端每隔一段时间去这个网址拉一次数据，机场服务器就会把当下活着的节点 IP、端口、加密方式、分流规则打包发回来。你只要搞明白“不同客户端吃什么格式”“五个平台各自怎么导最稳”“怎么设自动更新才不掉线”“怎么防止链接泄露被人白嫖流量”，以后不管换新手机还是重装电脑，两分钟就能配好。

如果你还没想好每个设备该装哪款软件，可以先逛一遍 [客户端中心](/clients/)；如果你已经定死只用 Clash 生态或 iOS 小火箭，也可以直接看专项教程 [Clash订阅导入教程](/guides/clash-subscription-import-tutorial/) 和 [Shadowrocket订阅导入教程](/guides/shadowrocket-subscription-import-tutorial/)。

---

## 一、先拆开看看：订阅链接底层到底长什么样？

平时大家习惯复制完就往客户端里粘，很少关心这串链接发出去之后，客户端和机场服务器之间到底聊了些什么。其实只要看懂它的一次完整请求，后面遇到九成报错你都能一眼反应过来。

### 1.1 一条订阅 URL 的结构拆解

拿一条最典型的机场订阅链接来举例（以下为结构示意，非真实地址）：

```text
https://sub.example-domain.com/api/v1/client/subscribe?token=9f8e7d6c5b4a3210fedcba9876543210
```

拆成三段看非常直白：
- **域名部分（`sub.example-domain.com`）**：机场专门用来下发订阅的服务器地址。注意，正规机场通常会把**官网登录域名**和**订阅下发域名**分开部署，哪怕官网偶尔打不开，订阅域名照样能拉节点；反过来，订阅域名如果被本地宽带拦截了，官网可能还能登，但客户端死活更新不了。
- **接口路径（`/api/v1/client/subscribe` 或 `/link/...`）**：不同机场面板的路径习惯不一样。看到 `/api/v1/client/subscribe` 基本是 V2Board 或 Xboard 系列面板；看到 `/link/xxx?sub=3` 或 `?clash=1` 通常是 SSPanel 系列；还有一些自研面板会用 `/sub/xxx` 或 `/s/xxx`。
- **认证凭证（`token=...` 或路径中的随机字符串）**：这就是你的“免密钥匙”。服务器不靠账号密码认你，只认这串 Token。谁手里有它，谁就能拉出你的全部节点和密钥。

### 1.2 客户端怎么知道你还剩多少流量？全靠响应头

很多人好奇：我只粘了一条链接，Clash Verge 和 Shadowrocket 怎么会自动在卡片上画出进度条，精确显示“已用 34.2 GB / 总计 200 GB，到期时间 2027-01-15”？

秘密藏在服务器返回的 **HTTP 响应头（Response Headers）** 里。只要客户端请求成功，服务器除了返回正文（节点列表），通常还会顺带塞进几个约定俗成的响应头字段：

```http
HTTP/2 200
content-type: text/plain; charset=utf-8
subscription-userinfo: upload=10737418240; download=25984550912; total=214748364800; expire=1799971200
profile-update-interval: 24
content-disposition: attachment; filename*=UTF-8''MyAirport
profile-web-page-url: https://portal.example-domain.com
```

这四个字段非常实用：
1. **`subscription-userinfo`**：用字节（Byte）记录已上传流量 `upload`、已下载流量 `download`、套餐总流量 `total`，以及 Unix 时间戳格式的到期时间 `expire`。客户端把它们换算成 GB 和日期，就画出了你看到的流量条。如果某个订阅导入后没有流量条，多半是机场没下发这个响应头，或者你套了第三方转换器把它过滤掉了，并不代表订阅不能用。
2. **`profile-update-interval`**：机场建议客户端每隔多少小时自动拉一次更新（单位是小时，上例为 24 小时）。
3. **`content-disposition`**：告诉客户端这张订阅卡片默认该叫什么名字。
4. **`profile-web-page-url`**：客户端里点击“打开官网/主页”按钮时跳转的地址。

---

## 二、四大底层订阅格式识别技巧：一眼看出有没有配错

导入订阅踩坑最多的原因，不是网络断了，而是**把 A 格式喂给了只认 B 格式的客户端**。比如把纯 Base64 节点列表塞进老版 Clash，或者把整份带分流规则的 Clash YAML 塞进只认节点链接的旧版工具，客户端当场就给你抛解析错误。

下面把市面上最常见的订阅格式全部摊开，连同它们的底层特征和肉眼识别技巧一起讲透。

| 订阅格式类型 | 返回正文特征 | 常见支持客户端 | 包含内容范围 |
| :--- | :--- | :--- | :--- |
| **通用 Base64 订阅** | 一大段连续的字母数字加 `+/=`，无换行；解码后是逐行的 `vmess://`、`vless://`、`trojan://`、`ss://`、`hysteria2://` | v2rayNG、Shadowrocket、v2rayN、NekoBox、Karing | 只有节点列表，分流规则由本地客户端自己管 |
| **SIP008 JSON 订阅** | 标准 JSON 对象，顶层包含 `"version": 1` 与 `"servers": [...]` 数组 | Shadowsocks 原生客户端、Shadowrocket、部分多核客户端 | Shadowsocks 家族专属的标准化节点与流量结构 |
| **Clash YAML 订阅** | 缩进整齐的 YAML 文本，开头常见 `mixed-port:`、`proxies:`、`proxy-groups:`、`rules:` | Clash Verge Rev、FlClash、Clash Meta for Android (CMFA)、Stash、Mihomo Party | 节点 + 自动测速/故障转移策略组 + 完整分流与 DNS 规则 |
| **sing-box JSON 订阅** | 标准 JSON 对象，顶层包含 `inbounds`、`outbounds`、`route`、`dns` | sing-box (SFA / SFI / Linux CLI)、部分现代多核客户端 | 全协议节点 + 原生路由与二进制规则集（`.srs`） |
| **Quantumult X 订阅** | 多行以 `vmess=`、`trojan=`、`shadowsocks=` 开头的等号键值语法 | Quantumult X（圈 X） | 圈 X 专用节点语法，常配合本地分流和重写使用 |
| **UA 智能自适应单链接** | 同一条 URL，服务端读取客户端发来的 `User-Agent` 后实时吐出对应格式 | 几乎所有现代主流客户端 | 面板自动判断，无需用户手动区分链接 |

### 2.1 通用 Base64 订阅怎么辨认与手拆验证？

如果你把一条通用订阅链接在终端里拉下来，看到的会是一大坨像下面这样的字符：

```text
dm1lc3M6Ly9leUoySWpvaU1pSXNJbkJ6SWpvaVMyOXVaeUF3TVNJc0ltRmtJam9p...
```

它其实就是把几十条单节点分享链接用换行符拼在一起，再整体做了一遍 Base64 编码。把它解码还原后，你会看到非常清晰的逐行节点：

```text
ss://YWVzLTI1Ni1nY206cGFzc3dvcmQ=@hk1.example.com:443#香港-01
vless://uuid-here@jp1.example.com:443?encryption=none&security=reality&sni=www.microsoft.com&fp=chrome&pbk=xxxx&sid=1234&type=tcp&flow=xtls-rprx-vision#日本-Reality
trojan://password-here@sg1.example.com:443?sni=sg1.example.com#新加坡-01
hysteria2://auth-here@us1.example.com:8443/?sni=us1.example.com#美国-Hy2
```

**实用排查小技巧**：有时候你想确认一条订阅里到底有没有包含机场宣称的 Reality 或 Hysteria2 节点，或者怀疑拉回来的其实是空内容，可以在自己电脑终端里用一行命令直接验明正身（注意不要把链接贴到网上任何在线 Base64 解码网站，全部在本地做）：

- **macOS / Linux 终端**：
  ```bash
  curl -fsSL -A "v2rayNG/1.8.23" "你的订阅URL" | base64 -d | head -n 10
  ```
- **Windows PowerShell**：
  ```powershell
  $raw = (Invoke-WebRequest -Uri "你的订阅URL" -UserAgent "v2rayNG/1.8.23").Content.Trim()
  [System.Text.Encoding]::UTF8.GetString([System.Convert]::FromBase64String($raw)) -split "`n" | Select-Object -First 10
  ```

注意两个细节：一是部分面板返回的是 **URL-Safe Base64**（把 `+` 换成 `-`，把 `/` 换成 `_`，甚至省略末尾的 `=` 补位），如果本地脚本解码报错，补齐 `=` 并替换回标准字符就能解开；二是如果 `curl` 拉下来的是 `<!DOCTYPE html>` 开头的网页代码，说明你被 Cloudflare 盾拦了、或者订阅域名跳转到了官网登录页，客户端拿到 HTML 自然会直接报错。

### 2.2 SIP008 格式：容易被忽略的 Shadowsocks 官方标准

很多老用户习惯了 Base64，突然在某家主打 Shadowsocks 或 SS-2022 的机场后台看到一个“SIP008 订阅”选项，常常一头雾水。SIP008 是 Shadowsocks 社区定下来的官方 JSON 交付规范，比传统 Base64 规整得多，打开看是这样子的：

```json
{
  "version": 1,
  "servers": [
    {
      "id": "hk-01",
      "remarks": "香港-01",
      "server": "hk1.example.com",
      "server_port": 443,
      "password": "your-password",
      "method": "2022-blake3-aes-128-gcm"
    }
  ],
  "bytes_used": 1073741824,
  "bytes_remaining": 107374182400
}
```

它的好处是天然自带结构化的流量统计和插件参数，不会因为节点备注里带了 emoji 或特殊符号导致 URI 解析错位。Shadowrocket、Shadowsocks-Windows / Android 原生版以及部分现代客户端都能直接吃这种格式。但要注意：**SIP008 只覆盖 Shadowsocks 协议**，如果机场同时混着 VLESS、Trojan、Hysteria2 节点，SIP008 接口里只会吐出 SS 节点，其他协议节点会被自动过滤掉，所以全协议机场还是优先用通用订阅或 Clash/sing-box 订阅。

### 2.3 Clash YAML 格式：为什么它最省心也最挑内核？

Clash 订阅是把“节点 + 策略组 + 分流规则 + DNS”整套打包成一份 YAML 文件。正常拉下来的开头通常长这样：

```yaml
mixed-port: 7890
allow-lan: false
mode: rule
log-level: info
proxies:
  - name: "香港-01"
    type: vless
    server: hk1.example.com
    port: 443
    uuid: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
    network: tcp
    tls: true
    flow: xtls-rprx-vision
    reality-opts:
      public-key: xxxxx
      short-id: 1234
proxy-groups:
  - name: "节点选择"
    type: select
    proxies:
      - "自动选择"
      - "香港-01"
rules:
  - DOMAIN-SUFFIX,cn,DIRECT
  - GEOIP,CN,DIRECT
  - MATCH,节点选择
```

肉眼判断是不是合法 Clash YAML，只要看正文里有没有 `proxies:`、`proxy-groups:`、`rules:` 这三个顶层关键字。它最大的优势是**开箱即用**：AI 分流、流媒体分流、国内直连、自动测速全由机场提前写好了，导入就能用。但它也有个硬门槛——**客户端底层内核必须是仍在维护的 mihomo（原 Clash.Meta）**。如果你电脑里还躺着几年前装的原版 Clash for Windows 或 ClashX，只要机场的 `proxies:` 里混进一条 `type: vless` 或 `type: hysteria2`，旧内核当场拒载，整份订阅都起不来。

### 2.4 sing-box JSON 格式：现代轻量化与服务器端的首选

近两年越来越多机场开始原生提供 sing-box 订阅。它的特征是一整份严格合法的 JSON，顶层结构通常是 `log`、`dns`、`inbounds`、`outbounds`、`route`、`experimental`。它对大小写、逗号、引号和版本号都非常敏感：比如 sing-box 1.11 与 1.12 之间对部分旧字段（如 legacy outbound 或某些 DNS 写法）做了废弃调整，如果机场下发的 JSON 版本和本地客户端版本差太远，启动时会直接报字段弃用或解析失败。

### 2.5 UA 智能自适应单链接：为什么同一个网址在不同软件里吐出不同东西？

现在绝大多数 V2Board、Xboard、AirGo 机场后台都只给你一条“订阅地址”，不再列七八个按钮。背后的原理叫 **User-Agent（UA）内容协商**：
- 你把链接粘进 Clash Verge Rev，它发请求时会带上 `clash-verge/v2.x.x` 或 `clash.meta` 的 UA，机场后台一看是 Clash 系，就实时渲染一份 Clash YAML 发给你；
- 你把同一条链接粘进 Shadowrocket，它带着 `Shadowrocket/2xxx` 的 UA 去敲门，机场后台就返回 Base64 节点列表；
- 你用 Chrome 浏览器直接点开这条链接，浏览器发的是 `Mozilla/5.0 ... Chrome/...`，有些机场为了防爬虫和防误点，看到浏览器 UA 会直接甩给你一个 `403 Forbidden` 或空白页，或者下载一个没有后缀的文件。

**这就是为什么千万别用“浏览器能不能直接打开订阅链接”来判断订阅死没死。** 很多时候浏览器报 403，粘进客户端里照样秒下成功。另外，某些面板也支持在 URL 末尾手动拼参数强制指定格式（例如 `&flag=clash`、`&flag=meta`、`&flag=shadowrocket`、`&flag=singbox`），具体参数名因面板版本而异，以机场后台说明为准。

---

## 三、五端（Windows / macOS / Android / iOS / Linux）导入实操与避坑细节

知道了格式怎么匹配，接下来落到五个平台的具体操作。每个系统都有自己独特的“小脾气”，下面把标准步骤和真实踩坑点放在一起说。

### 3.1 Windows 端（Clash Verge Rev / FlClash / v2rayN）

Windows 用户最常见的是用 Clash Verge Rev 或 FlClash 吃 Clash YAML，或者用 v2rayN 吃通用 Base64 订阅。

**以 Clash Verge Rev 为例的标准步骤**：
1. 登录机场面板，点击 **复制订阅地址**（优先手动复制，原因后面第四节细讲）。
2. 打开 Clash Verge Rev，点左侧菜单的 **订阅（Profiles）**。
3. 把链接粘贴到顶部输入框，点右侧 **导入（Import）**。
4. 导入后列表里会出现一张带机场名称和流量条的卡片。**关键一步：左键点一下这张卡片**，确认卡片高亮激活（很多人导完了没点选中，内核跑的还是空配置）。
5. 切到左侧 **代理（Proxies）**，确认顶部模式为 **规则（Rule）**，点一下闪电图标测速，挑一个低延迟绿色节点。
6. 切到 **设置（Settings）**，打开 **系统代理（System Proxy）**。

**Windows 端独有的四个坑**：
- **端口撞车**：以前装过老版 Clash、v2rayN 或别的代理工具没卸干净，开机自启霸占了 `7890` 或 `7897` 端口，新客户端启动后内核直接报错退出。任务管理器里把旧代理进程清掉，只保留一个主力客户端开机自启。
- **杀毒软件静默隔离内核**：火绒、360、迈克菲甚至 Windows Defender 偶尔会把刚解压的 `mihomo.exe` 或 `xray.exe` 当成风险程序删掉，导致界面能打开但一直连不上网、导入也超时。把客户端安装目录加进杀软白名单最省事。
- **TUN 模式没装服务模式**：想让终端命令行、游戏、Steam 或桌面软件全部走分流，只开系统代理不够，得开 **TUN 模式**。但在 Windows 上直接点 TUN 开关往往灰掉或弹权限报错，必须先在设置里点击安装 **服务模式（Service Mode）**，弹出 UAC 管理员授权点“是”，重启内核后再开 TUN。
- **浏览器插件反客为主**：Chrome / Edge 里如果以前装过 `SwitchyOmega`、`ZeroOmega` 或者某些免费 VPN 插件，哪怕你开了客户端的系统代理，浏览器依然会听插件的，结果就是“客户端测速几十毫秒，浏览器死活打不开网页”。把插件切回“系统代理”模式或直接禁用即可。

### 3.2 macOS 端（Clash Verge Rev / FlClash / Mihomo Party）

macOS 的图形化导入步骤和 Windows 基本一模一样，但苹果系统的安全机制和网络栈有几个需要特别留意的点：

1. **首次打开提示“已损坏，无法打开”或“无法验证开发者”**：这不是安装包坏了，而是 macOS Gatekeeper 对未公证开源软件的拦截。确认你是从官方 GitHub Release 下载的正版包后，拖进“应用程序”文件夹，在终端执行：
   ```bash
   sudo xattr -rd com.apple.quarantine "/Applications/Clash Verge.app"
   ```
   输入开机密码回车后就能正常打开。
2. **授权 TUN 虚拟网卡权限**：macOS 下开启 TUN 模式时，系统会弹窗要求授权安装系统扩展或输入管理员密码，同时可能需要在“系统设置 → 隐私与安全性”里手动点一次“允许”。
3. **关闭“iCloud 专用代理”**：如果你订阅了 iCloud+，系统默认可能会开着“iCloud 专用代理（Private Relay）”。它会接管 Safari 的流量，和本地 Clash 的规则分流互相打架，轻则 Safari 加载极慢，重则直接白屏。进“系统设置 → Apple 账户 → iCloud → 专用代理”把它关掉，体验立刻顺畅很多。
4. **分清芯片架构**：M1/M2/M3/M4 芯片的 Mac 务必下载 `aarch64` / `arm64` 版本，Intel 老款 Mac 下载 `x64` / `amd64` 版本。下错架构虽然靠 Rosetta 2 偶尔能勉强跑，但内存占用高且 TUN 扩展容易抽风。

### 3.3 Android 端（v2rayNG / Clash Meta for Android / FlClash）

安卓阵营客户端百花齐放，但最稳的主力就两条路线：轻量单选走 **v2rayNG**，规则策略组走 **Clash Meta for Android（CMFA）** 或 **FlClash**。

**v2rayNG 标准导入路径**：
1. 复制机场的 **通用订阅链接**（Base64）。
2. 打开 v2rayNG，点左上角 `≡` → **订阅分组设置** → 右上角 `+`。
3. 填个好记的备注（比如“主力机场”），把链接粘进 **可选地址（url）**，点右上角 `✓` 保存。
4. 返回主界面，点右上角 `⋮` → **更新订阅**（如果当前宽带拦截了订阅域名且你连着备用节点，就点 **通过代理更新订阅**）。
5. 节点刷出来后，再点右上角 `⋮` → **测试全部配置真连接**，点选延迟低、有真实毫秒数的节点，最后点右下角 `V` 字图标启动。更细的分流与防断流设置可以看 [v2rayNG使用教程](/guides/v2rayng-tutorial/)。

**Clash Meta for Android（CMFA）标准导入路径**：
1. 复制机场的 **Clash 订阅链接**。
2. 打开 CMFA → 点 **配置（Profiles）** → 右上角 `+` → **从 URL 导入**。
3. 填名称、粘 URL，在 **自动更新（分钟）** 里填 `1440`（即 24 小时），点右上角保存图标拉取。
4. 拉取成功后返回配置列表，**点选圆圈激活这份配置**，回首页点“已停止”栏即可启动。

**Android 端最容易踩的三个坑**：
- **后台杀进程导致断流**：国产定制系统（MIUI/HyperOS、ColorOS、OriginOS、HarmonyOS 等）的省电策略极其激进，锁屏十分钟就把代理后台杀了。务必在系统设置里给客户端开启 **允许后台高耗电 / 无限制省电策略** 和 **允许自启动**，并在多任务界面给它上锁。
- **“始终开启 VPN”和“阻断未经 VPN 的连接”的陷阱**：安卓系统设置里的 VPN 选项里有个“阻断未经 VPN 的连接”。千万别随便勾它——一旦你到了需要网页登录认证的酒店 Wi-Fi 或校园网，认证页被阻断弹不出来，手机就会陷入死循环彻底断网。
- **手机开了系统“私人 DNS”**：部分手机用户自己填了国外加密 DNS 地址（如 `dns.google`），在国内直连环境里这个地址本来就经常超时，结果连带代理客户端的机场入口域名都解析不出来。建议把安卓系统的私人 DNS 设为“关闭”或“自动”，把 DNS 分流交给客户端自己管。

### 3.4 iOS / iPadOS 端（Shadowrocket / Stash / Quantumult X）

苹果移动端受限于 App Store 分区，所有主流代理工具都需要用非国区 Apple ID 购买下载。客户端装好之后，导入订阅按下面两条路线走：

- **Shadowrocket（小火箭）**：复制通用订阅或小火箭订阅 → 打开首页点右上角 `+` → **务必把第一行“类型”从默认的 `Shadowsocks` 改成 `Subscribe`** → 粘贴 URL 和备注 → 点“完成”自动拉取 → 回首页把“全局路由”设为 **`配置`**。完整细节见 [Shadowrocket订阅导入教程](/guides/shadowrocket-subscription-import-tutorial/)。
- **Stash**：复制 Clash YAML 订阅 → 首页点“配置文件” → 右上角 `+` → **从 URL 下载** → 粘贴链接并勾选激活。详细玩法见 [Stash使用教程](/guides/stash-tutorial/)。

**iOS 端的两个隐形雷区**：
- **微信 / QQ 内置浏览器点一键导入必失效**：你在微信里点开机场网址，再点“一键导入小火箭”，十有八九没任何反应。苹果和腾讯的 WebView 都会拦截自定义 URL Scheme 跳转。把机场网址复制到系统自带的 **Safari 浏览器** 打开，或者直接点“复制订阅地址”切回 App 手动粘贴，一次搞定。
- **Network Extension 50MB 内存红线**：iOS 系统给所有 VPN 扩展进程划了一道死线——内存占用不能超过 **50MB**，一超线系统直接强杀扩展，表现就是代理开关莫名其妙自动掉线。如果你的 Clash/Stash 订阅里塞了几十万条臃肿的去广告规则或超大 Geo 数据库，老款 iPhone 特别容易撞内存墙。遇到频繁自动断开时，检查是不是挂了太多冗余的规则集，精简掉不用的去广告大规则往往立刻稳定。

### 3.5 Linux 端（桌面图形版与无头服务器 CLI）

Linux 桌面用户（Ubuntu / Arch / Fedora 等）直接用 Clash Verge Rev 或 FlClash 的 `.deb` / `.rpm` / `AppImage` 即可，流程和 Windows/macOS 完全一致，唯一区别是 `AppImage` 免安装包默认没向系统注册 `clash://` 协议，别指望网页一键导入，直接手动粘贴链接。

真正讲究门道的是 **Linux 无头服务器（VPS、软路由、开发机、树莓派）**。没有图形界面，全靠命令行拉取订阅。这里有两条铁律：

1. **拉取时必须用 `-A` 伪装对应客户端的 User-Agent**：直接 `curl "订阅URL"` 不带 UA，很多机场会给你吐 Base64 甚至直接返 403。
   - 拉取 Clash / mihomo YAML：
     ```bash
     curl -fsSL -A "clash-verge/v2.2.0" "你的订阅URL" -o /tmp/mihomo-config.yaml
     ```
   - 拉取原生 sing-box JSON：
     ```bash
     curl -fsSL -A "sing-box/1.11.0" "你的订阅URL" -o /tmp/singbox-config.json
     ```
2. **绝对禁止直接覆盖线上正在跑的配置文件**：万一拉取时网络闪断，下回来一个 0 字节空文件或者一段 Cloudflare 拦截 HTML，你直接覆盖 `/etc/mihomo/config.yaml` 再重启服务，整台服务器的代理就直接瘫痪了。标准运维写法是**“先下到临时文件 → 检查非空 → 用内核自带校验命令验语法 → 全部通过再原子替换并 reload”**：
   ```bash
   #!/usr/bin/env bash
   set -euo pipefail
   SUB_URL="你的订阅URL"
   TMP_FILE="/tmp/singbox-new.json"
   TARGET_FILE="/etc/sing-box/config.json"

   curl -fsSL --max-time 20 -A "sing-box/1.11.0" "$SUB_URL" -o "$TMP_FILE"
   [ -s "$TMP_FILE" ] || { echo "下载文件为空，放弃更新"; exit 1; }
   sing-box check -c "$TMP_FILE"
   install -m 600 "$TMP_FILE" "$TARGET_FILE"
   systemctl reload sing-box || systemctl restart sing-box
   rm -f "$TMP_FILE"
   ```
   如果是 mihomo 内核，把校验命令换成 `mihomo -t -f "$TMP_FILE"` 即可。想深入折腾 Linux 透明代理与服务化部署，可以看 [Linux机场客户端指南](/guides/linux-airport-clients-guide/) 和 [sing-box客户端教程](/guides/sing-box-client-tutorial/)。

---

## 四、一键导入 vs 手动复制：为什么老手最后都只用手动粘贴？

机场后台把“一键导入”按钮做得又大又显眼，新手第一反应肯定去点它。但用久了你会发现，老手清一色都是点“复制订阅地址”，切进客户端自己粘贴。这不是装极客，而是因为一键导入在底层有四个绕不开的硬伤。

### 4.1 一键导入的底层机制其实很脆弱

网页上那颗“一键导入 Clash”按钮，背后的 HTML 代码其实是拼了一条自定义协议链接（URL Scheme）：

```text
clash://install-config?url=https%3A%2F%2Fsub.example.com%2Fsubscribe%3Ftoken%3Dxxxx&name=MyAirport
```

小火箭的一键导入则是把订阅链接做一遍 Base64 编码后塞进 `shadowrocket://add/sub://...`。当你点击它时，浏览器只是向操作系统喊了一嗓子：“谁注册了 `clash://` 协议？赶紧出来接这个参数！”

只要中间任何一个环节掉链子，一键导入就会哑火：
1. **内置浏览器直接拦死**：微信、QQ、Telegram 内置浏览器、部分国产手机自带浏览器出于防恶意唤起策略，压根不放行非 `http/https` 的协议头。你点破屏幕也没反应。
2. **多客户端抢协议头**：你在电脑上先装了 Clash for Windows，后来改用 Clash Verge Rev，甚至又试了 FlClash。这三个软件都抢着往系统注册表里写 `clash://`。点网页一键导入时，系统很可能把你早就弃用的老软件给唤起来，新软件里啥也没有。
3. **URL 编码漏转义导致 Token 被截断**：如果订阅链接本身带了 `&`、`?`、`=` 等符号，机场前端模板写得糙一点、忘了对内层 `url=` 做 `encodeURIComponent` 转义，客户端收到的参数就会在第一个 `&` 处被拦腰截断。结果导进去的链接缺胳膊少腿，拉取时必报 `401` 或 `403`。
4. **参数过长或备注含特殊字符**：某些机场喜欢把 emoji、竖线、中文广告语塞进 `name=` 参数里，不同系统对自定义协议头的编码解码标准不统一，很容易把配置名搞成一堆 `%E6%9C%BA%E5%9C%BA` 乱码，甚至直接拒绝导入。

所以记住一条最省事的原则：**一键导入能用就用，只要点一下没反应或者报错，别跟按钮较劲，立刻点“复制订阅地址”去客户端里手动粘贴**。

### 4.2 手动粘贴最容易犯的隐蔽低级错误

手动粘贴虽然稳，但也有两个肉眼极难察觉的坑：
- **首尾藏着空格或换行符**：尤其在手机微信聊天记录、备忘录里转发给自己再复制时，很容易多选一个末尾换行或前导空格，或者把面板上紧挨着的“复制成功”四个字一起粘进去。客户端校验 URL 合法性时非常死板，多一个看不见的空格就判你“无效 URL”。
- **把“官网首页网址”当成“订阅链接”粘进去了**：听起来离谱，但新手踩这个坑的比例高得惊人。浏览器地址栏里那个 `https://xxx.com/#/dashboard` 是你的网页后台地址，不是订阅接口！订阅链接一定要在后台专门的“一键订阅 / 复制订阅地址”按钮里点出来。

---

## 五、导入完成后的 30 秒体检：别只看节点列表刷出来

节点刷出来一长排香港、日本、新加坡、美国，并不代表你已经配好了。花 30 秒做完下面四项检查，能提前把绝大多数“看着能用、实际处处卡顿”的隐患掐灭。

### 5.1 核对节点总数与信息提示行

很多机场会在节点列表最上面放两三条假节点，名字叫“剩余流量：180 GB”“套餐到期：2027-01-01”“官网防失联地址：xxx”。这很正常，方便你在客户端里直接看余量。但如果整个列表**只剩下**这几条提示行，或者全是“套餐已到期”“请更新订阅”“维护中”，没有真正可用的地区节点，说明你的账号状态、流量配额或拉取环节出了问题，别去点那些提示行连接（它们指向的通常是无效占位 IP）。

### 5.2 做一次真连接延迟测试，别被假延迟骗了

代理客户端里通常有两种测速：
- **TCP Ping（伪延迟）**：只测你电脑到机场入口服务器端口的三次握手耗时。哪怕机场后面落地机彻底挂了、或者你的密码鉴权根本没过，只要入口服务器还开着端口，TCP Ping 照样能给你显示一个漂亮的 `35ms`。
- **真连接测试（URL-Test / CONNECT / Real Delay）**：客户端真正通过节点加密隧道，去请求一个海外轻量化测试接口（如 `https://www.gstatic.com/generate_204` 或 `https://cp.cloudflare.com`），收到 `204 No Content` 才算通。

体检时**一律以真连接测试为准**。确认香港、新加坡、日本、美国这几个常用地区至少各有几条绿色有效毫秒数（亚洲节点一般几十到一百多毫秒，美欧节点一百多到两百多毫秒都属正常范围，具体视本地物理距离与线路架构而定）。

### 5.3 验证国内外分流有没有跑偏

打开代理后，确认模式停在 **规则（Rule / 配置）**，然后同时做两件事：
1. 打开一个国内常用网站（比如百度、B 站或国内查 IP 网站），看加载是不是跟不开代理一样快，显示的 IP 归属地是不是你本地宽带运营商。如果国内网站显示成香港/美国 IP，说明你误开了 **全局模式（Global / 代理）**，不仅白烧机场流量，还容易触发国内银行、支付、网购 App 的异地风控。
2. 打开一个海外网站（比如 Google、GitHub 或海外查 IP 网站），确认能正常打开，且显示的 IP 归属地和你选中的节点地区一致。

### 5.4 顺手确认一下系统时间与 IPv6 状态

如果刚导入完发现所有节点真连接全是 `-1ms` 或 `Timeout`，先别急着骂机场，低头看一眼电脑右下角时间准不准（误差超过一分钟，VMess 和 TLS 握手都会直接失败）。另外如果你家宽带开了 IPv6 但海外路由不通，可以在客户端设置里把 IPv6 临时关掉再测一次。

---

## 六、定时更新配置与“覆写”防丢失规范

机场的中转入口 IP 和端口不是焊死在机房里的。运营商路线抖动、入口机房维护、高峰期扩容、防封换域名，都会让机场后台悄悄把旧入口换掉。如果你导入一次就再也不更新，过两周突然全节点超时，十有八九不是机场跑路了，而是你本地还捏着两周前的过期 IP 表。

### 6.1 五端定时更新推荐策略

| 设备平台 | 推荐更新方式 | 建议间隔 | 这样设的理由 |
| :--- | :--- | :--- | :--- |
| **Windows / macOS** | 开启订阅定时自动更新 | **12 – 24 小时** | 电脑插电运行无续航焦虑，每天自动拉一次足够紧跟入口变动，也不会给机场面板添负担 |
| **Android 手机** | 手动按需 + 低频自动 | **24 小时** | 设太短（比如 1 小时）会频繁唤醒后台掉电；平时一天一更，觉得节点变慢手动点一次更新最快 |
| **iOS / iPadOS** | 开启「打开时更新」+ 后台更新 | **打开 App 时 / 24 小时** | iOS 后台任务经常被系统推迟，开启「打开时更新」最稳，每次切进软件顺手就刷好了 |
| **Linux 无头服务器** | `systemd timer` 或 `cron` 定时脚本 | **每日凌晨拉取** | 务必配合“临时文件 + 语法校验 + 原子替换”脚本，切忌无校验直接覆盖线上配置 |

顺便提一句，**千万别把自动更新间隔设成 5 分钟或 10 分钟**。除了白白耗电，很多机场的 WAF 防火墙会对高频请求订阅接口的 IP 触发限流（返回 `429 Too Many Requests`），结果把你自己给暂时拉黑了。

### 6.2 血泪教训：自定义规则一定要放进“覆写”，别直接改订阅原文件

很多人用 Clash Verge Rev 或 Stash 时，发现公司内网域名走代理打不开，或者某个冷门小站想强制走美国节点，于是直接点开订阅的“编辑文件”，往 `rules:` 里手加了几行保存。当时确实生效了，可到了第二天定时更新一跑，客户端把机场最新的 YAML 原封不动覆盖下来，昨天辛辛苦苦加的规则瞬间清零。

正确的做法是使用现代客户端自带的 **覆写（Override / 全局扩展配置 / Merge）** 机制：
- 在 Clash Verge Rev / FlClash 里，新建一个全局或单订阅专属的 Merge 扩展文件，把你个人的直连或代理规则写进 `prepend-rules`（置顶规则，优先级高于机场原规则）。
- 在 Stash 里，使用独立的“覆写（Override）”模块挂载到订阅上。
- 在 v2rayNG / Shadowrocket 里，本地路由规则本身就和节点订阅是解耦分开存的，更新订阅只会刷新节点列表，不会冲掉你本地写的自定义规则。

---

## 七、多设备协同与跨平台选型：怎么管最不费神？

现在很少有人只在单一设备上上网，常见标配都是“一台主力电脑 + 一台手机 + 一台平板，甚至家里还有软路由或开发机”。如果每台设备都瞎装不同体系的客户端，光记分流逻辑和导入格式就能把人绕晕。按自己的设备组合选定一套统一流派，日常维护成本能砍掉一大半：

1. **全平台 Clash 规则统一流派**（适合 Windows/macOS + Android + iPhone 混合持有者）：
   - 电脑端装 Clash Verge Rev 或 FlClash，安卓装 CMFA，iPhone 装 Stash。
   - 全部设备只用机场同一条 **Clash YAML 订阅**。不管切到哪台设备，策略组名字、AI/流媒体分组位置、国内外分流逻辑一模一样，彻底零切换成本。
2. **轻量省电通用流派**（适合偏好手动点选节点、追求低内存占用和长续航的用户）：
   - iPhone 用 Shadowrocket，安卓用 v2rayNG，Windows 用 v2rayN。
   - 全部设备统一导 **通用 Base64 订阅**。结构极简，没有层层嵌套的策略组，老手机跑起来也不发热，看哪个地区延迟低点哪个就行。
3. **运维与极客流派**（适合 Linux 服务器、树莓派、软路由与重度开发者）：
   - 统一采用 **sing-box** 原生 JSON 订阅配合 `.srs` 二进制规则集，内存占用极低，一条脚本就能在多台无头主机间标准化同步。

关于“一条订阅能不能同时导进三四台设备”：绝大多数机场对**导入设备数**本身不做限制，限制的是**同时在线设备数（或同时在线 IP 数）**。比如套餐写着“限制 3 台设备同时在线”，你可以把订阅同时导进手机、平板、家里的台式机、公司的笔记本，只要同一时间在线跑流量的终端不超过 3 台（或者出口 IP 不超过限制），就完全合规。如果不确定自己套餐的并发限制，买之前和导入前一定去面板的套餐详情页看一眼。

---

## 八、订阅链接安全规范：防泄露、防盗刷与应急重置

把这条单独拎出来讲，是因为几乎每个星期都能在社区和售后群里看到有人中招：发一张报错截图求助，忘了给顶部的订阅 URL 打码，几分钟后就被群里的爬虫脚本扫走，第二天一早起来，刚续费的 500GB 流量被刷得一干二净，账号还因为百人同时在线被机场风控封禁。

### 8.1 订阅链接的本质就是“明文密码”

再强调一遍：订阅 URL 里的 `token` 参数不需要配合你的邮箱、登录密码或二次验证码就能直接拉出全部节点和加密密钥。把订阅链接暴露给外人，和把家门钥匙拍照发朋友圈没有任何区别。

### 8.2 四条必须死守的安全红线

1. **截图求助先遮 URL 和 Token**：不管是发工单、进 Telegram 交流群还是问朋友排障，截图前务必把包含 `token=` 或 `/link/xxxx` 的完整地址栏彻底涂黑打码。其实排障只需要看清报错文字、HTTP 状态码和客户端版本，没人需要看你的完整链接。
2. **绝对远离来路不明的免费“在线订阅转换”**：搜索引擎一搜一大把免费在线转换站，号称能帮你把订阅转成各种格式、加各种豪华规则。但你想过没有：别人花钱买服务器、买带宽免费帮你做后端转换，图的什么？只要你的链接发到不可信的第三方转换后端，对方服务器日志里就能明文落盘你的完整 Token。今天不刷你，打包卖掉或者哪天顺手抽点流量，你连查都没处查。真有转换或合集需求，要么直接用机场后台自带的格式参数，要么在本地电脑或自己控制的 VPS 上跑开源的 Sub-Store / subconverter。
3. **不要把订阅链接明文存进公开网盘或多人协作文档**：个人备忘录同步记得开加密或仅存本地，不要随手粘贴到公司共享文档、公开 GitHub Gist 或未设权限的在线剪贴板里。
4. **发现异常第一时间“重置订阅”**：如果你发现流量在自己没用网的时段暴跌、机场后台在线 IP 数突然飙升，或者意识到刚才不小心把链接发错群了，别犹豫，**立刻登录机场后台点击「重置订阅信息 / Reset Subscription」**。点下去的瞬间，旧 Token 在服务端立刻作废，偷你链接的人马上断网；然后你把新生成的链接重新替换到自己手头的几台设备上，就能彻底止损。

---

## 九、典型导入报错日志逐行解读与恢复步骤

很多时候客户端弹出的红字其实已经把答案直接告诉你了，只是混着一堆英文术语，看着让人发怵。下面挑出日常导入订阅时最常撞见的五段典型报错日志，逐行翻译成人话，并给出立刻能落地的恢复步骤。

### 9.1 报错一：把 Base64 或 HTML 页面喂给了 Clash 客户端

```text
level=error msg="Parse config error: yaml: unmarshal errors:
  line 1: cannot unmarshal !!str `dm1lc3M6Ly9leUoy...` into config.RawConfig"
```

- **逐行解读**：`yaml: unmarshal errors` 说明客户端正在按 YAML 语法解析你拉下来的文件；`line 1: cannot unmarshal !!str` 意思是第一行拿到的是纯字符串，根本不是带缩进和冒号的 YAML 结构。后面的 `dm1lc3M6Ly9...` 一眼就能认出是 Base64 编码的 `vmess://...` 节点串。如果后面跟的是 `<!DOCTYPE html>` 或 `<html>`，那说明拉下来的是机场登录页或 Cloudflare 盾页面。
- **恢复步骤**：第一步，去机场后台确认自己复制的是 Clash 订阅，而不是通用 Base64 订阅；第二步，如果机场是单链接面板，进客户端的订阅设置里把 `User-Agent` 改成 `clash-verge` 或 `mihomo` 后重新拉取；第三步，如果内容是 HTML 拦截页，先切手机热点或挂备用代理再拉，看是不是当前宽带被跳转或触发了人机验证。

### 9.2 报错二：客户端内核过老，不认识机场新上的协议

```text
level=error msg="Parse config error: proxy 12: unsupported proxy type: hysteria2"
# 或者：
level=error msg="Parse config error: proxy 5: unknown field 'reality-opts'"
```

- **逐行解读**：`proxy 12` 指的是节点列表里的第 12 条节点（从 0 开始数），`unsupported proxy type: hysteria2` 直白地告诉你，你现在用的内核压根不认识 Hysteria2 协议；第二条 `unknown field 'reality-opts'` 说明内核不认识 VLESS-Reality 的参数块。
- **恢复步骤**：别在订阅链接上折腾，也别去网上找什么免费转换站把新协议洗掉。直接卸载早已停更的原版 Clash for Windows / ClashX / 旧版 Clash for Android，换成基于 mihomo 内核的 Clash Verge Rev、FlClash、CMFA 或最新版 Stash；如果是 iOS 小火箭或安卓 v2rayNG 报类似不识别，直接去应用商店或 GitHub 发布页把软件升到最新版即可。

### 9.3 报错三：拉取订阅时直接被本地网络掐断或超时

```text
Get "https://sub.example-domain.com/api/v1/client/subscribe?token=***":
  read tcp 192.168.1.10:54321->104.21.xx.xx:443: wsarecv: An existing connection was forcibly closed by the remote host.
# macOS / Linux 下常见写法：
  EOF / connection reset by peer / net/http: TLS handshake timeout
```

- **逐行解读**：客户端已经解析出了订阅域名，但在发起 HTTPS 握手（443 端口）的瞬间，连接被中间网络设备强行发了一个 TCP RST 复位包掐断，或者发出去的握手包石沉大海直到超时。这属于最典型的本地运营商 SNI 阻断或域名污染。
- **恢复步骤**：不要原地狂点十次刷新。先拿手机切 5G 流量或开热点给电脑试一次；如果家里有第二家备用机场，先连上备用节点，再把当前这条订阅的“通过代理更新（With Proxy）”勾上点刷新；实在没有任何备用节点，就去机场官网或防失联发布页看看是不是换了新的防屏蔽订阅域名。

### 9.4 报错四：HTTPS 证书校验失败

```text
Get "https://sub.example-domain.com/...":
  tls: failed to verify certificate: x509: certificate has expired or is not yet valid:
  current time 2024-01-01T00:12:34Z is before 2026-08-01T00:00:00Z
```

- **逐行解读**：重点看最后一行 `current time ... is before ...`。客户端发现你电脑的系统时间跑到了 2024 年，而机场订阅域名的 SSL 证书是 2026 年才签发启用的，TLS 安全机制判定这张证书“尚未生效”，直接拒绝建立加密连接。另一种常见变体是 `certificate signed by unknown authority`，多半是公司内网防火墙在做 HTTPS 中间人审计，或者你连着需要网页登录认证的公共 Wi-Fi，认证网关把所有 HTTPS 请求劫持到了自己的自签名证书上。
- **恢复步骤**：先去系统日期和时间设置里打开“自动同步时间（NTP）”并点立即同步；如果正连着酒店/校园网/公司 Wi-Fi，先关掉代理完成网页登录认证再重试。

### 9.5 报错五：状态码 200 拉回来了，但有效节点数为 0

```text
HTTP/2 200 OK
content-length: 0
# 或者客户端提示：
Import succeeded, but 0 valid proxies found.
```

- **逐行解读**：网络完全没问题，客户端也顺利收到了服务器回复，但正眼里一条有效节点都没有。常见原因就三个：套餐已过期或流量归零、你在后台点过重置订阅导致旧 Token 失效、或者机场正在全线维护临时下架了节点。
- **恢复步骤**：登录机场官网后台看一眼套餐到期时间和剩余流量，顺便扫一眼顶部公告栏；如果流量和期限都正常，把订阅链接重新完整复制一遍覆盖导入即可。

---

## 十、导入失败快速排障索引

如果按上面的步骤操作完，还是卡在导入或更新阶段，先对照下面六种典型现象快速锁定方向：

| 看到的现象 / 报错 | 最大可能的原因 | 第一步先做什么 |
| :--- | :--- | :--- |
| **点击导入秒报“无效 URL”** | 复制时首尾带了空格、换行或中文提示字，或者误粘了机场官网登录网址 | 粘进纯文本记事本检查，只留干净的 `https://...` 订阅接口地址 |
| **转圈十几秒报 `Timeout` / `Connection Reset`** | 订阅域名在当前本地宽带/运营商网络下被 DNS 污染或 SNI 拦截 | 切手机 5G 热点重试；或者先连一个备用节点，勾选“通过代理更新订阅” |
| **报 `401` / `404` 或导入成功但节点为 0** | 套餐到期、流量用光、订阅 Token 已被重置，或机场换了新订阅域名 | 登录机场官网核对套餐余量与公告，重新复制后台最新订阅地址 |
| **报 `403 Forbidden` 或下回来一段网页 HTML** | 服务端开启了 UA 校验拦了当前客户端，或订阅域名触发了 Cloudflare 防护 | 在客户端设置里把 User-Agent 改成标准值（如 `clash-verge` / `mihomo`） |
| **报 `YAML parse error` / `unsupported proxy type`** | 把 Base64 填进了 Clash 客户端，或者客户端内核太老不支持 Reality/Hysteria2 | 核对订阅格式是否选对；卸载停更旧客户端，升级到最新 mihomo/Xray/sing-box 生态 |
| **订阅导进去了、测速也有延迟，但网页打不开** | 浏览器代理插件冲突、系统时间误差大、多 VPN 抢路由或 DNS 污染 | 关掉浏览器代理扩展、同步系统 NTP 时间、检查是否误开冲突 VPN |

遇到前五类“订阅本身拉不下来或解析报错”的棘手问题，请直接进专项排障文档 [机场订阅失效排查：链接过期、网络拦截、UA 校验与订阅转换问题修复](/guides/airport-subscription-failure-troubleshooting/) 逐项深挖；如果订阅已经顺利更新、节点全都在，但就是连不上网或频繁断流，请转到 [机场连接失败排查](/guides/airport-connection-failure-troubleshooting/) 和 [常见问题](/faq/) 按四层诊断树定位。
