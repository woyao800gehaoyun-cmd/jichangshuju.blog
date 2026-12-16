---
title: "Clash订阅导入教程：YAML 配置文件拉取、节点组切换与失败修复"
description: "详解 Clash 生态客户端（Clash Verge Rev、FlClash、CMFA、Stash）的 YAML 订阅拉取流程、策略组嵌套切换逻辑、延迟测速与 YAML 语法/内核不兼容报错修复方案。"
slug: "clash-subscription-import-tutorial"
category: "guides"
categoryLabel: "使用与排障"
primaryKeyword: "Clash订阅"
secondaryKeywords: ["Clash订阅导入", "Clash YAML配置文件", "Clash节点组切换", "Clash订阅下载失败", "Clash Verge订阅教程"]
archiveCode: "ART-042"
publishedAt: "2026-12-16"
updatedAt: "2026-12-16"
answerFirst: "Clash 订阅导入的核心是确保「现代 mihomo（Clash.Meta）内核」与「合法 Clash YAML 配置文件」准确匹配。标准流程为：在机场后台复制 Clash 专属订阅链接 → 在 Clash Verge Rev / FlClash / CMFA / Stash 的订阅页拉取并激活配置 → 确认运行模式为「规则（Rule）」→ 在代理（Proxies）面板中按业务策略组（如节点选择、AI、流媒体）执行延迟测速并切换节点。若导入时频繁报 YAML 解析失败或不支持某协议，首要排查是否仍在使用早已停更的老旧原版 Clash 内核。"
featured: false
relatedSlugs: ["airport-subscription-import-tutorial", "airport-subscription-failure-troubleshooting", "stash-tutorial", "linux-airport-clients-guide"]
howToSteps:
  - name: "确认已安装基于 mihomo 内核的现代 Clash 客户端"
    text: "淘汰已停止维护的老版 Clash for Windows / Clash for Android，改用 Clash Verge Rev、FlClash、Clash Meta for Android（CMFA）或 iOS 端 Stash。"
  - name: "从机场后台获取 Clash 订阅链接并完成拉取"
    text: "复制机场提供的 Clash 订阅 URL，粘贴到客户端的「订阅（Profiles）」导入框中拉取 YAML 配置，并点击卡片将其设为当前激活配置。"
  - name: "设置配置定时更新与开启规则模式"
    text: "为该订阅设置 12–24 小时自动更新周期；确认客户端主模式处于「规则（Rule）」，并按需开启「系统代理」或「TUN 模式」。"
  - name: "理解策略组嵌套关系并完成测速与节点切换"
    text: "进入「代理（Proxies）」页面点击测速图标，分别核对最外层「节点选择」及「AI 服务」「流媒体」等子策略组的当前指向，避免切错分组导致出口不变。"
  - name: "遇到 YAML 拉取或校验报错时按根因逐项修复"
    text: "依次排查老旧内核协议不兼容、订阅链接格式误选（如误填 Base64）、本地网络阻断订阅域名以及系统代理残留冲突。"
faqs:
  - question: "为什么我用以前的 Clash for Windows（CFW）导入机场订阅会提示「unsupported proxy type: vless / hysteria2」？"
    answer: "原版 Clash 内核早已停止维护，原生不支持 VLESS、Reality、Hysteria2、TUIC 与 Shadowsocks 2022 等当前机场主流协议。只要机场下发的 YAML 配置中包含哪怕一条新协议节点，老版 CFW 就会直接报错拒绝加载。彻底解决方法是迁移至基于 mihomo（Clash.Meta）内核的 Clash Verge Rev 或 FlClash。"
  - question: "在 Clash 代理列表里明明点了美国节点，为什么打开网页查 IP 还是显示香港？"
    answer: "这是 Clash 策略组嵌套机制导致的典型现象。机场的 YAML 规则往往把常见网站拆分为多个独立业务分组（例如「国外媒体」「AI 服务」「Google」「节点选择」等）。如果目标网站命中了某个独立业务分组，而你只修改了「节点选择」分组，那么该网站的流量依然会按对应业务分组的旧指向发出。打开客户端的「连接（Connections）」页面，一眼就能查到该域名实际命中的规则与策略组。"
  - question: "Clash 导入订阅提示「yaml: unmarshal errors」或「invalid yaml」怎么办？"
    answer: "首先确认你复制的是「Clash 订阅」而不是纯 Base64 节点链接或网页 HTML 页面（如果订阅域名被跳转到登录页或拦截页，客户端下载下来的其实是 HTML 代码，必然触发 YAML 解析报错）。可在浏览器尝试访问或用 curl 查看返回内容是否以 port: / proxies: 等标准 YAML 字段开头。"
  - question: "Clash 开启系统代理后，浏览器能上网但命令行、游戏或某些桌面客户端依然直连怎么办？"
    answer: "系统代理仅通知遵守操作系统 HTTP 代理设置的软件（主要是浏览器）。如需接管所有应用流量，请在客户端设置中安装服务模式并开启「TUN 模式（虚拟网卡）」，即可在网络层统一接管全部软件流量。"
sources:
  - "mihomo (Clash.Meta) 官方配置文档与字段规范"
  - "Clash Verge Rev / FlClash / Stash 使用说明"
  - "机场数据 jichangshuju.blog Clash 生态排障指南"
---

如果把市面上所有代理客户端的订阅体验拉出来排个序，Clash 生态之所以能在 Windows、macOS、Android、Linux 甚至 iOS（Stash）上通吃，核心就一个字：**省心**。别人家的通用订阅只给你一串冷冰冰的服务器列表，国内直连怎么配、AI 走美国还是新加坡、流媒体走哪条线，全得用户自己在客户端里手搓规则；而一份标准的 Clash YAML 订阅，把**节点、自动测速策略组、业务分流规则和 DNS 防污染方案**全打包在了一个文件里，拉下来点一下激活就能直接跑。

但话又说回来，用 Clash 最容易踩的坑也恰恰藏在这份“大而全”的配置文件里。很多朋友找我排障，十次里有七次逃不出这四件事：电脑里还留着几年前停更的老版 Clash for Windows，一导新机场订阅就报协议不支持；明明在代理页切了美国节点，打开网页一查 IP 还是香港；开了系统代理结果终端、Steam 或聊天软件死活不走代理；或者好不容易自己手改了几条公司内网直连规则，第二天自动更新一跑全给冲没了。

下面我按从零上手到深度掌控的顺序，把现代 Clash（mihomo 内核）生态的订阅拉取、YAML 结构识别、策略组嵌套逻辑、TUN 与系统代理抉择、覆写技巧，以及报错日志逐行排障一次讲透。如果你还需要同时兼顾 v2rayNG、小火箭等非 Clash 客户端，可以先看全平台总览 [机场订阅导入教程](/guides/airport-subscription-import-tutorial/)；如果你是 iPhone 用户想原汁原味吃 Clash 订阅，可以顺手配合 [Stash使用教程](/guides/stash-tutorial/) 一起看。

---

## 一、动手前先验身：把停更的老版 Clash 彻底换掉

在往输入框里粘链接之前，先低头确认一下你装的是哪款软件。圈子里经常有人说“我用的就是 Clash 啊，怎么机场订阅导不进去”，凑近一看，界面还是三年前那个深蓝色图标的 **Clash for Windows（CFW）** 或者 **ClashX 原版**。

原版 Clash 内核（Dreamacro 仓库）早在几年前就已经彻底归档停更。它停更的时候，现在机场最常用的 **VLESS-XTLS-Vision-Reality**、**Hysteria2**、**TUIC v5**、**AnyTLS**、**Shadowsocks-2022** 这些协议要么还没诞生，要么压根没合进原版内核。现在机场下发的 Clash YAML 里，只要有一条节点写了 `type: hysteria2` 或者 `reality-opts:`，老版客户端解析到这一行就会直接甩脸子罢工，整份订阅连加载都不让你加载。

目前整个 Clash 生态的事实标准内核叫 **mihomo（原名 Clash.Meta）**。选客户端只要认准底层跑的是不是 mihomo 内核就行：

| 操作系统 | 已停更/该卸载的老客户端 | 推荐现代替代客户端 | 底层内核与特点 |
| :--- | :--- | :--- | :--- |
| **Windows / macOS** | Clash for Windows (CFW)、ClashX 原版 | **Clash Verge Rev**、**FlClash**、Mihomo Party | 活跃维护的 mihomo 内核，支持全协议、全局覆写与服务模式 TUN |
| **Android** | Clash for Android 原版 | **Clash Meta for Android (CMFA)**、**FlClash** | 原生兼容 Clash.Meta 配置，支持分应用代理与自动更新 |
| **iOS / iPadOS** | 各类早已下架或多年不更的套壳 App | **Stash** | iOS 平台最贴合 Clash.Meta 规则与覆写语法的原生客户端 |
| **Linux 桌面 / 无头主机** | 原版 Clash 二进制文件 | **Clash Verge Rev**（桌面）/ **mihomo**（命令行） | 支持 `systemd` 托管与透明代理，适合软路由与开发机 |

还没下载好对应版本的话，直接去 [客户端中心](/clients/) 核对各平台最新官方发布渠道，**切忌用搜索引擎随便点开来路不明的“中文汉化破解版下载站”**，那些假站里塞了木马和窃密后门的假 Clash 安装包坑过无数人。

---

## 二、先看懂 Clash YAML 长什么样：5 秒辨别真假配置

很多时候导入报红字，根本不是客户端的锅，而是你拉下来的文件压根就不是一份合法的 YAML。学会肉眼看懂一份标准 Clash 订阅的骨架，排障效率直接翻倍。

### 2.1 一份标准 Clash YAML 的五大核心区块

如果你把一份正常的机场 Clash 订阅用记事本打开，它自上而下通常长这样：

```yaml
mixed-port: 7897          # 本地混合代理端口（同时支持 HTTP 和 SOCKS5）
allow-lan: false          # 是否允许局域网其他设备连入本机代理
mode: rule                # 运行模式：rule(规则) / global(全局) / direct(直连)
log-level: info           # 日志等级：debug / info / warning / error
ipv6: false               # 是否开启 IPv6 解析与路由（宽带 IPv6 异常时建议 false）

dns:
  enable: true
  enhanced-mode: fake-ip  # 现代 Clash 标配，毫秒级响应并防本地 DNS 污染
  fake-ip-range: 198.18.0.1/16
  fake-ip-filter:
    - "*.lan"
    - "localhost.ptlogin2.qq.com"
  nameserver:
    - 223.5.5.5
    - 119.29.29.29

proxies:
  - name: "香港-IEPL-01"
    type: vless
    server: hk1.example.com
    port: 443
    uuid: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
    network: tcp
    tls: true
    flow: xtls-rprx-vision
    client-fingerprint: chrome
    reality-opts:
      public-key: xxxxxxxxxxxx
      short-id: 1234

proxy-groups:
  - name: "节点选择"
    type: select
    proxies:
      - "自动选择"
      - "故障转移"
      - "香港-IEPL-01"
  - name: "自动选择"
    type: url-test
    url: "https://www.gstatic.com/generate_204"
    interval: 300
    tolerance: 50
    proxies:
      - "香港-IEPL-01"
  - name: "AI 服务"
    type: select
    proxies:
      - "美国-01"
      - "日本-01"

rules:
  - DOMAIN-SUFFIX,openai.com,AI 服务
  - DOMAIN-SUFFIX,cn,DIRECT
  - GEOIP,CN,DIRECT
  - MATCH,节点选择
```

你不需要背会每一行语法，只要记住这五个顶层关键字的职责：
1. **基础端口与模式区（`mixed-port`、`mode`）**：决定客户端在本机监听哪个端口、默认走规则还是全局。注意 Clash Verge Rev 默认常用 `7897`，而以前 CFW 习惯用 `7890`，如果你在终端或 Git 里手配过代理端口，记得核对一下现在的实际端口号。
2. **`dns:` 区**：决定域名怎么解析。`enhanced-mode: fake-ip` 会先给浏览器返回一个 `198.18.x.x` 的保留地址让连接瞬间发起，再由代理节点在远端做真实解析，从而彻底绕开本地运营商的 DNS 污染。
3. **`proxies:` 区**：真正的节点清单。每一条以 `- name:` 开头，写明了协议类型（`ss`、`vmess`、`vless`、`trojan`、`hysteria2`、`tuic` 等）、服务器地址、端口和密码。
4. **`proxy-groups:` 区**：调度大脑。把几十个零散节点打包成“自动测速”“故障转移”“AI 服务”“流媒体”等逻辑分组。
5. **`rules:` 区（或搭配 `rule-providers:`）**：交通警察。从上往下逐条匹配你访问的域名和 IP，**谁排在前面就先听谁的**，最后一条 `MATCH` 是兜底规则。

### 2.2 怎么一眼识破“假 YAML”？

当你导入报错时，可以在本地终端用 `curl` 试探一下订阅链接到底吐出了什么（千万别发给网上的陌生调试网站）：

```bash
curl -fsSL -A "clash-verge/v2.2.0" "你的订阅URL" | head -n 15
```

看前 15 行就能立刻断案：
- 看到 `mixed-port:`、`proxies:`、`proxy-groups:` → **货真价实的 Clash YAML**。如果还报错，多半是里面某条新协议字段你的客户端内核太老不认识，或者你挂载了冲突的自定义覆写脚本。
- 看到一大串没有空格和换行的字母数字（如 `dm1lc3M6Ly9...`） → **这是通用 Base64 订阅，不是 YAML**。说明你复制错了链接，或者机场面板没认出你客户端的 User-Agent。
- 看到 `<!DOCTYPE html>`、`<title>Just a moment...</title>` 或 `403 Forbidden` → **拉下来的是网页 HTML 代码**。要么触发了 Cloudflare 盾，要么链接过期跳转到了官网登录页，要么机场拦了当前 UA。

### 2.3 Clash YAML 与 Base64 / SIP008 / sing-box JSON 的边界对照

很多人在多台设备间折腾时，最容易把四种订阅格式混在一起。把它们摆在一张表里对比，以后不管在机场后台看到哪种格式，你都能一秒判断 Clash 能不能吃：

| 订阅格式 | 文件开头长相 | Clash / mihomo 能否直接导入 | 正确处理方式 |
| :--- | :--- | :--- | :--- |
| **Clash YAML** | `mixed-port:` / `proxies:` / `proxy-groups:` | **原生完美支持** | 直接粘贴导入，激活即可 |
| **通用 Base64** | 一长串无换行字符（如 `dm1lc3M6Ly9...`） | 不能直接当完整配置加载（少数新客户端仅支持将其转为节点列表导入，但缺少策略组和分流规则） | 去机场后台改复制 Clash 订阅，或在客户端把 UA 设为 `clash-verge` / `mihomo` |
| **SIP008 JSON** | `{"version": 1, "servers": [...]}` | 不支持作为 Clash 配置文件直接加载 | 这是 Shadowsocks 专属标准，Clash 用户请改用 Clash YAML 订阅 |
| **sing-box JSON** | `{"inbounds": [...], "outbounds": [...]}` | 不支持（内核架构不同） | 留给 sing-box 客户端，Clash 系统一用 YAML 订阅 |

如果你的机场面板是单链接自适应模式，但在某款小众或刚更新的 Clash 客户端里拉下来却变成了 Base64，最快的土办法有两个：一是进客户端的订阅设置里把请求头 `User-Agent` 手动锁死为 `clash-verge` 或 `mihomo`；二是看机场面板的文档说明，确认是否支持在订阅链接末尾手动追加格式标识参数（例如 `&flag=clash` 或 `&flag=meta`），强制服务端吐出标准 YAML。

---

## 三、标准拉取、激活与定时更新实操流程

下面以桌面端最主流的 **Clash Verge Rev / FlClash** 和安卓端 **CMFA** 为例，走一遍零失误导入流程，顺带把新手最容易漏掉的动作标红提醒。

### 3.1 复制纯净订阅链接

登录机场后台，如果有单独的“复制 Clash 订阅”按钮就点它；如果面板只有一个通用的“复制订阅地址”按钮（现代 V2Board / Xboard / AirGo 面板大多如此），直接复制就行，客户端发请求时会自带 Clash 的 User-Agent 触发自适应返回。

**避坑动作**：复制完如果你怀疑剪贴板里沾了脏东西，先随手粘进地址栏或记事本瞄一眼，确保开头是 `https://`（或 `http://`），首尾没有空格、换行符，也没有混进“点击复制”之类的中文文字。

### 3.2 导入并“点击激活”（最容易漏的一步）

1. 打开 **Clash Verge Rev**（或 FlClash），点左侧栏 **订阅（Profiles）**。
2. 在顶部 URL 栏粘贴链接，点右侧 **导入（Import）**。
3. 稍等两三秒，下方会弹出绿色成功提示，并多出一张配置卡片，上面写着机场名、已用/总流量进度条和到期日期。
4. **千万别忘了这一步：左键单击这张刚导入的卡片**，让卡片边框亮起（在 CMFA 里是点选卡片左侧的单选圆圈，在 Stash 里是勾选激活）。我见过太多人导完之后直接切去开系统代理，结果上网全是直连，折腾半小时才发现刚才那张新订阅根本没点激活，内核跑的还是软件自带的空白默认配置。

### 3.3 配好定时更新周期

机场的中转入口 IP 隔三差五就会因为线路维护、扩容或抗封锁而轮换。右键点击刚激活的订阅卡片 → 选择 **编辑信息（Edit Info）**，找到 **更新间隔（Update Interval）**：
- 桌面端建议填 `720`（12 小时）或 `1440`（24 小时）。
- 安卓端 CMFA 在编辑配置页把自动更新设为 `1440` 分钟即可，别设成几分钟一次，既费电又容易触发机场频率限制。
- 如果机场订阅域名在你家宽带偶尔抽风，而你电脑里还备着第二家机场，可以在编辑信息里按需留意 **“使用代理更新（With Proxy）”** 开关——平时直连能刷出来就别勾，一旦本地宽带拦截了订阅域名再勾上借备用节点拉取。

### 3.4 四大主流 Clash 客户端导入差异与避坑实操

虽然底层都是 mihomo 内核、吃的都是同一份 Clash YAML，但不同平台客户端的按钮位置和系统权限脾气差别不小，下面把最容易卡壳的细节逐个点出来：

- **Windows / macOS 上的 Clash Verge Rev**：
  - 导入入口在左侧 **订阅（Profiles）**。很多人以为点完“导入”就结束了，忘了点击新生成的卡片激活；还有人装完软件第一次点开 TUN 模式时提示权限不足，Windows 下必须先进 **设置 → Clash 设置 → 服务模式** 点“管理 → 安装”，通过管理员弹窗后再重启内核；macOS 下则要到“系统设置 → 隐私与安全性”里放行系统扩展。
  - 如果你是从旧版 Clash for Windows 迁移过来的，注意 Clash Verge Rev 默认混合端口通常是 `7897`（旧版 CFW 是 `7890`）。之前在 Git、终端环境变量或者浏览器插件里写死过 `7890` 的话，要么去那些软件里改成 `7897`，要么直接在 Clash Verge Rev 设置里把混合端口改回 `7890`。
- **跨平台的 FlClash**：
  - 界面走现代卡片风，导入在 **配置（Profiles）** 页右下角 `+` 号，支持 URL 导入、扫码导入和本地文件导入。FlClash 对高分屏和安卓/桌面统一操作很友好，导入后同样要确认选中激活，并在“网络/常规”设置里核对是否开启了系统代理或虚拟网卡。
- **Android 端的 Clash Meta for Android（CMFA）**：
  - 导入入口在 **配置 → 右上角 `+` → 从 URL 导入**。安卓用户最容易踩的两个坑：第一，忘了在“设置 → 覆写 → 访问控制”里按需配置**分应用代理**（比如把国内银行 App、外卖打车软件或者公司考勤打卡软件放进黑名单排除代理，能彻底规避风控和定位漂移）；第二，没把 CMFA 加进手机系统的“电池无限制/后台白名单”，结果手机一锁屏，系统就把代理后台杀掉，亮屏后全网断流。
- **iOS / iPadOS 端的 Stash**：
  - 在首页“配置文件”右上角点 `+` → **从 URL 下载**。Stash 对 Clash.Meta 语法的兼容度在 iOS 里排第一，但它受限于苹果 iOS 系统给 Network Extension 划死的 **50MB 内存上限**。如果某家机场下发的 YAML 里硬塞了几十万条庞大的去广告规则集，在老款 iPhone 上打开 Stash 可能会出现隔十几分钟就自动断线的现象。解决办法是别开启多余的第三方超大去广告覆写，或者关闭不必要的 GeoIP 完整库加载，把内存稳稳压在红线以内。
- **Linux 无头服务器上的原生 mihomo 二进制**：
  - 没有图形界面，全靠命令行 `curl -fsSL -A "clash-verge/v2.2.0" "你的订阅URL" -o /tmp/config.yaml` 拉取。切记拉下来先跑一遍 `mihomo -t -f /tmp/config.yaml` 校验语法和非空，确认输出 `test is successful` 再覆盖正式配置并 `systemctl reload mihomo`，千万别没校验就直接覆盖正在跑的配置，否则一旦拉回来半截文件或 HTML 报错页，整台服务器的代理当场罢工。

### 3.5 开启规则模式与代理总开关

回到左侧 **代理（Proxies）** 页面，确认最顶部的模式选项卡停在 **规则（Rule）**，不要误点到 **全局（Global）**（国内网盘、微信、银行全绕海外既慢又烧流量），也不要停在 **直连（Direct）**。最后进入 **设置（Settings）** 打开 **系统代理（System Proxy）**，整个基础通路就搭好了。

导入完成后，建议顺手花半分钟做两件事验证：打开一个国内网站看加载速度和本地归属地 IP 是否正常，再打开一个海外站点确认能通且归属地和选中节点一致。只要这两边都对得上，就说明你的 Clash 配置已经跑顺了。

---

## 四、彻底搞懂策略组嵌套：为什么切了节点却没生效？

“我明明在 Clash 里点了美国节点，为什么打开 ChatGPT 还提示香港地区不可用？查 IP 也还是香港？”——这是 Clash 用户问得最多的问题，没有之一。

原因不是软件出 Bug，而是你还没摸清 Clash **多层策略组嵌套** 的路由逻辑。

### 4.1 四种常见策略组类型的真实脾气

打开 **代理（Proxies）** 页面，你会看到好几个横向折叠栏，它们的行为模式完全不同：

1. **`select`（手动选择组，如 `节点选择`、`AI 服务`、`国外媒体`）**：你点谁它就走谁。注意，它的选项里不仅可以放具体节点，还可以嵌套放另一个策略组（比如把 `节点选择` 指向 `自动选择`）。
2. **`url-test`（自动测速组，如 `自动选择`、`香港自动`）**：内核每隔 `interval` 秒（通常 300 秒）悄悄测一遍组内所有节点的延迟，自动挑延迟最低的那个走。只有当新节点比当前节点快出 `tolerance`（容差，比如 50ms）以上时才会切换。**优点是省心，缺点是晚高峰网络波动时它可能在几个节点间来回横跳，导致你正在登录的账号或者联机游戏频繁掉线重连。**
3. **`fallback`（故障转移组）**：按名单从上往下排好队，平时死磕排第一的节点，只有当第一个彻底超时连不上时，才自动顺延切到第二个。**如果你写代码、挂 SSH、登对风控极敏感的支付或 AI 账号，故障转移比自动测速稳得多。**
4. **`load-balance`（负载均衡组）**：把不同连接分摊到多个节点上并发出去。除非你明确知道自己在干什么（比如多线程下载），平时日常浏览尽量别选它，否则一个网页的图片走香港、登录接口走日本，风控系统分分钟把你弹出来做人机验证。

### 4.2 业务分流组优先级永远高于“节点选择”

假设机场给你的 `rules:` 里是这样排队的：

```yaml
rules:
  - DOMAIN-SUFFIX,openai.com,AI 服务
  - DOMAIN-SUFFIX,netflix.com,国外媒体
  - DOMAIN-SUFFIX,cn,DIRECT
  - MATCH,节点选择
```

当你访问 `chatgpt.com` 或 `openai.com` 时，流量从上往下匹配，第一条就命中了 **`AI 服务`** 策略组，根本轮不到最底下的 `MATCH,节点选择`。所以哪怕你在 `节点选择` 里把美国节点点烂了，只要 `AI 服务` 分组里还停在“自动选择（而自动选择刚好挑了延迟最低的香港节点）”，你的 AI 请求就依然会从香港出去！

### 4.3 终极照妖镜：用“连接（Connections）”页面一秒查清真实出口

以后只要怀疑“某个网站怎么没走我选的节点”，别靠猜，直接点左侧菜单的 **连接（Connections）** 页面：
1. 在顶部搜索框输入你刚访问的域名（比如 `openai` 或 `github`）。
2. 找到对应那一行连接，看它的 **规则（Rule）** 和 **链路（Chains）** 两列。
3. 你会清清楚楚看到类似 `Rule: DOMAIN-SUFFIX(openai.com)`，以及 `Chains: AI 服务 :: 自动选择 :: 香港-01`。

链路是从右往左（或按客户端箭头方向）逐层展开的，一眼就能揪出是哪个业务分组截胡了你的流量。回到 **代理（Proxies）** 页面，点开 **`AI 服务`** 分组，把里面的指向手动改成美国或日本节点，再切回连接页把旧连接点一下“关闭（垃圾桶图标）”清掉长连接缓存，刷新网页，IP 瞬间就变过来了。

### 4.4 延迟测速的正确姿势

在策略组右侧点一下闪电图标，客户端会对组内所有节点并发请求测速 URL（推荐统一在设置里把测速接口设为 `https://www.gstatic.com/generate_204` 或 `https://cp.cloudflare.com`，超时设为 `5000ms`）。

两点经验之谈：
- **一次测速别太迷信几十毫秒的微小差距**：比如香港-01 是 `42ms`，香港-02 是 `58ms`，日常刷网页体感完全没区别，反而是落地机负载和带宽余量影响更大。如果发现延迟很低但看视频卡顿，直接顺手换同地区下一条节点。
- **偶尔出现“全组 Timeout”但其实能上网**：可能是机场当前节点屏蔽了某个特定的测速域名，或者刚才并发测了 80 个节点把本地路由器连接数瞬间打满。换一个测速 URL（例如从 `gstatic` 换成 `cp.cloudflare.com`）再测一次，或者只对你常用的地区分组单独点测速，准确度高得多。

---

## 五、系统代理 vs TUN 模式：什么时候该开哪个？

Clash Verge Rev 和 FlClash 的设置页里并排摆着两个开关：**系统代理（System Proxy）** 和 **TUN 模式（TUN Mode）**。新手经常问：“这两个都要开吗？开了 TUN 怎么感觉更慢了？”

其实它们干的是两件不同层级的活：

### 5.1 系统代理（应用层通知）

开启系统代理后，Clash 只是去修改操作系统的网络设置（Windows 下改注册表 Internet Options，macOS 下改网络服务代理），广播一条消息：“本机 `127.0.0.1:7897` 有个代理，大家想走代理的自觉把流量发过来。”
- **谁会听话**：Chrome、Edge、Safari、Firefox（默认使用系统代理时）以及大部分遵守系统规范的现代桌面软件。
- **谁会装听不见**：Windows PowerShell / CMD、macOS/Linux 终端里的 `git` / `curl` / `pip` / `npm` / `docker`、大部分 PC 客户端游戏、部分老旧桌面程序、以及 Windows 商店的 UWP 应用。
- **适用场景**：如果你平时只在浏览器里查资料、看视频、刷网页，**只开系统代理就够了**。它不碰系统底层路由表，CPU 和内存占用最低，也绝不会跟局域网打印机、NAS 或公司内网工具打架。

### 5.2 TUN 模式（网络层虚拟网卡接管）

开启 TUN 模式后，mihomo 内核会在系统里创建一块虚拟网卡（Windows 下叫 `Meta` / `Clash`，macOS 下叫 `utun`，Linux 下叫 `Meta`），并把系统默认路由接管过来。不管你的软件支不支持代理设置、配没配环境变量，只要它发 IP 数据包，全都会在操作系统三层网络栈里被强行拐进 Clash，再按你的 YAML 规则精准分流（国内照样直连，海外走节点）。
- **开启前置条件**：
  - **Windows**：先在设置里安装 **服务模式（Service Mode）**，授权管理员权限，重启内核后再开 TUN（如果不开服务模式，就必须每次右键“以管理员身份运行”客户端，非常麻烦）。另外，如果某些微软商店 UWP 应用（如微软商店本体、Xbox、OneNote）连不上，记得在工具栏点一下 **UWP 工具（解除回环限制）** 勾选放行。
  - **macOS**：首次开启按提示授权系统权限，输入开机密码即可。
  - **Linux**：确认内核启用了 `tun` 模块，且以具备 `CAP_NET_ADMIN` 权限的用户或 `systemd` 服务运行。
- **要不要和系统代理同时开？** 一般来说，**开了 TUN 模式后可以把系统代理关掉**，避免浏览器流量先走一遍 HTTP 代理再进虚拟网卡造成多余开销；不过如果你发现个别 Electron 应用或终端工具在纯 TUN 下因为本地代理环境变量残留行为怪异，两个同时开在现代 mihomo 客户端里也是兼容的，只是排障时建议先单独保留其一缩小排查范围。
- **什么时候必须先关 TUN？** 当你需要连公司内网 VPN（EasyConnect、AnyConnect、WireGuard、Tailscale）、开网易 UU / 雷神等游戏加速器，或者刚连上需要网页输入账号密码的校园网/酒店 Wi-Fi 时，**务必先关闭 TUN 模式**，等认证完成或关掉其他 VPN 后再开，否则两块虚拟网卡互相抢路由表，全网直接瘫痪。

### 5.3 看懂 DNS 的 `fake-ip` 与 `redir-host`：为什么部分内网和游戏会抽风？

打开一份现代 Clash 订阅，你会发现 `dns:` 区块里几乎清一色写着 `enhanced-mode: fake-ip`。这个机制听起来很玄乎，其实逻辑特别简单：

当你浏览器想访问 `google.com` 时，如果按传统 `redir-host` 方式，Clash 得先问 DNS 服务器拿到真实 IP，再拿 IP 去匹配规则、最后决定走哪条节点，既慢又容易在本地问 DNS 这一步被运营商塞进一个假 IP（也就是 DNS 污染）。而 `fake-ip` 模式极其干脆——Clash 根本不等真实解析结果，瞬间先编造一个 `198.18.x.x` 网段的“假 IP”塞给浏览器，等浏览器拿着这个假 IP 发起连接，Clash 在内存里反查出它对应的真实域名 `google.com`，直接把域名交给海外落地节点去解析和连接。

这招对绝大多数网页体验都是降维打击，但有四类软件天生和 `fake-ip` 八字不合：
1. **公司内网系统、局域网打印机、家庭 NAS**：这些设备依赖局域网真实 IP 通信，一旦被分到 `198.18.x.x` 就会彻底失联。
2. **校园网和酒店 Wi-Fi 的网页认证门户**：认证网关靠拦截真实 IP 弹出登录框，碰到假 IP 会直接卡死白屏。
3. **部分国产游戏反作弊程序和 P2P 联机软件**：反作弊驱动看到 `198.18.x.x` 往往会判定网络环境异常拒绝登录。
4. **NTP 时间同步服务与部分银行安全控件**：依赖真实底层连接校验。

遇到这类问题，完全不需要一刀切把整个配置改成 `redir-host`，只需要把对应域名加进覆写的 `fake-ip-filter` 白名单里（比如 `+.lan`、`+.local`、`+.corp.internal`、`time.windows.com`、`stun.*.*`），让这几个特例退回真实 IP 解析，其余网站继续享受 `fake-ip` 的防污染和毫秒级响应。此外，如果你家宽带虽然拿到了运营商分配的 IPv6 地址，但海外 IPv6 路由丢包严重甚至是个黑洞，记得在配置覆写里把顶层的 `ipv6: false` 和 `dns.ipv6: false` 设上，经常能把“间歇性转圈打不开网页”的顽疾直接治好。

### 5.4 顺手用好“允许局域网连接（Allow LAN）”给游戏机和电视借网

很多人买完 Clash 订阅，除了电脑和手机，还想让家里的 Switch、PS5、Apple TV 或者另一台没装客户端的设备临时走一下代理。其实不用折腾软路由，在电脑端 Clash Verge Rev 或 FlClash 设置里打开 **允许局域网连接（Allow LAN）**，然后查一下这台电脑在家里路由器下的内网 IP（例如 `192.168.1.105`），把游戏机或电视的 HTTP 代理手动填成 `192.168.1.105`、端口填 `7897`（你客户端的混合端口），就能直接借电脑的 Clash 规则上网。

用这个功能时只记住两点避坑：第一，Windows 防火墙必须放行 Clash 内核在“专用网络”下的入站连接，否则同局域网设备连 `7897` 端口会被直接拒在门外；第二，**在咖啡馆、酒店、公司或校园网等公共 Wi-Fi 下千万别开“允许局域网连接”**，否则同网段里的陌生人扫到你的代理端口就能免费蹭走你的机场流量，还可能带来内网安全隐患。在家用完或者带笔记本出门前，顺手把 Allow LAN 关掉最踏实。

---

## 六、进阶玩家必修课：多机场管理与“覆写（Override）”防冲刷

等你用顺手了，很快就会碰到两个进阶需求：一是同时买了两家机场（主力专线 + 备用按量）想丝滑切换；二是想给公司内网域名加直连、把某个网站强制锁死在美国节点，又不想每次订阅自动更新把自己改的东西全冲掉。

### 6.1 多机场怎么管最清爽、最安全？

在 Clash Verge Rev、FlClash 和 CMFA 里，完全不需要去网上找什么花里胡哨的“多机场合一转换站”。最干净的做法是：
1. 在 **订阅（Profiles）** 页面分别把两家机场的链接导成两张独立卡片，右键“编辑信息”改个一目了然的名字，比如 `主力-专线`、`备用-按量`。
2. 平时默认激活 `主力-专线`。万一某天主力维护或者晚高峰抽风，打开订阅页左键点一下 `备用-按量`，两秒钟完成全机无缝切换。
3. 如果你确实想在同一张配置里同时调用两家机场的节点，**绝对不要把两条含 Token 的订阅链接同时扔进陌生的免费在线转换站**！正确做法是用 mihomo 原生的 **`proxy-providers`（远程代理集合）** 机制在本地组合，或者自己在本地电脑/私有 VPS 跑开源的 Sub-Store，凭证绝不离开自己掌控的范围。

### 6.2 用“全局扩展覆写”永久保留个人规则

再次提醒：**千万不要直接点订阅卡片上的“编辑文件”去改机场原始 YAML**，定时更新一触发，你的改动就会被无情覆盖。

在 Clash Verge Rev 里，左侧订阅页底部（或全局扩展区域）提供了 **全局扩展覆写配置（Merge）** 和 **全局扩展脚本（Script）**。举个最实用的 YAML Merge 覆写例子：你想让公司内网 `*.corp.internal` 强制直连、解决公司登录页和某国产软件的 Fake-IP 冲突，同时把 `claude.ai` 强制指定走 `AI 服务` 分组，只需在 Merge 覆写文件里写这几行：

```yaml
prepend-rules:
  - DOMAIN-SUFFIX,corp.internal,DIRECT
  - DOMAIN-SUFFIX,claude.ai,AI 服务

dns:
  fake-ip-filter:
    - "+.corp.internal"
    - "+.lan"
    - "time.windows.com"
```

保存并启用后，哪怕机场每天自动更新十次订阅，Clash Verge Rev 每次都会先把机场的新 YAML 拉下来，再自动把你这份覆写叠加上去，既享受最新节点，又永不丢失个人规则。

**写覆写时唯一要防的坑**：如果你在 `prepend-rules` 里写了 `- DOMAIN-SUFFIX,claude.ai,AI 服务`，那么你的机场原配置里**必须存在一个一字不差叫 `AI 服务` 的策略组**。哪天你切换到另一家备用机场，人家那个分组叫 `OpenAI` 而不是 `AI 服务`，全局覆写就会因为找不到对应策略组名而报错 `proxy group [AI 服务] not found`！解决办法很简单：针对特定机场策略组名的规则，放在**单订阅专属覆写**里，而 `DIRECT`（直连）和 `REJECT`（拦截）这种所有配置都通用的动作才放进**全局覆写**。

### 6.3 进阶一点：YAML Merge 覆写 vs JavaScript Script 覆写怎么选？

在 Clash Verge Rev 里你会看到两种覆写形式：一种是 **Merge（YAML 合并）**，另一种是 **Script（JavaScript 脚本）**。怎么选其实很简单：
- **日常加几条直连/代理域名、改改 DNS 或 `fake-ip-filter`**：无脑用 **Merge**。语法直观，写错顶多报一行 YAML 缩进错，非常好排查。
- **想批量过滤机场节点（比如屏蔽所有倍率超过 2 倍的节点，或者把“剩余流量”“官网地址”这类信息行彻底藏起来）、或者按关键词动态组装自定义地区分组**：用 **Script** 更灵活。Script 会接收解析好的 `config` 对象，你可以在函数里用正则筛掉不需要的节点，再把处理完的 `config` 返回给内核。

不过写 Script 也要克制：尽量不要去网上随便复制来路不明的几百行魔改脚本直接套在全局。很多老脚本写死了旧版规则源或者硬编码了特定策略组名，一旦你换机场或者升级 mihomo 内核，脚本报错往往比机场本身出故障还难查。

### 6.4 远离公共“在线订阅转换”，守住你的订阅 Token

很多刚接触 Clash 的朋友，看到别人的配置里有漂亮的国旗 emoji、详细的流媒体分组，就顺手去搜了一个免费“在线订阅转换网站”，把自己的机场订阅链接粘进去转换。这里必须泼一盆冷水：
1. **你的订阅链接就是你的明文凭证**：链接里带着 `token=...`，发给陌生人搭的公共转换后端，对方服务器日志分分钟就能把你的完整订阅地址存下来。过几天发现流量被莫名刷空、账号因为并发 IP 超限被封，根本无处申诉。
2. **免费转换后端经常落后时代**：大量老旧 `subconverter` 后端压根不认识 VLESS-Reality、Hysteria2 和 AnyTLS，转换的时候直接把这些新协议节点静默丢弃，结果你转完一看，几十个节点只剩下寥寥几条老协议。
3. **现代机场原厂 Clash 订阅已经足够好用**：绝大多数正规机场下发的原版 Clash YAML 本身就做好了常用地区分组、AI 分流和流媒体分流，再配合本地客户端自带的 Merge 覆写，99% 的场景根本用不上第三方转换。真有强需求合并多家机场，也在自己电脑或私有服务器上部署开源的 Sub-Store 或用本地 `proxy-providers` 处理。

顺带记住应急止损动作：无论什么时候怀疑订阅链接泄露（比如发排障截图忘了给 URL 打码、或者误粘进了不可信网站），**立刻登录机场官网后台点击「重置订阅信息」**，旧 Token 当场作废，再把新链接更新到自己手头的几台 Clash 设备上即可。

---

## 七、Clash 故障四层决策树与典型报错日志逐行解读

碰到导入失败、内核起不来或者连不上网，千万别闭着眼反复卸载重装。按照“**本地网络层 → 系统时间/DNS/证书层 → 插件/端口/防火墙/TUN 冲突层 → 订阅 YAML 与服务端层**”的顺序逐层收窄，再配合客户端左侧的 **日志（Logs）** 面板，几乎所有故障都能在几分钟内抓出真凶：

1. **先看本地网络层**：关掉代理，国内网站打得开吗？如果正连着校园网或酒店 Wi-Fi，先完成网页登录认证再开 Clash；如果家里宽带拉不动订阅或连不上节点，立刻切手机 5G 热点交叉测试，一秒分清是宽带运营商拦截还是机场问题。
2. **再看系统时间、DNS 与证书层**：核对电脑/手机系统时间误差是不是超过了 60 秒（超了会导致 TLS 和 VMess 握手全军覆没）；检查浏览器自带的安全 DNS（DoH）有没有抢在 Clash 前面解析国外域名导致卡死；检查是否需要把特定内网域名加进 `fake-ip-filter`。
3. **接着看本地冲突层**：浏览器里有没有装 SwitchyOmega / ZeroOmega / 去广告 VPN 插件把代理锁死在旧端口？电脑里有没有同时开着网易 UU、公司 VPN（EasyConnect / AnyConnect / Tailscale）或者第二个旧版 Clash 抢占了 `7890`/`7897` 端口？杀毒软件有没有悄悄删掉 `mihomo.exe`？
4. **最后看订阅与服务端层**：打开日志看报错关键词，确认是不是内核太老、YAML 格式错、覆写组名对不上、套餐过期流量清零，还是单节点落地挂了需要更新订阅换节点。

下面八段最高频的真实报错日志，逐行翻译给你看，直接照方抓药。

### 7.1 报错一：内核太老不认识新协议

```text
level=error msg="Parse config error: proxy 8: unsupported proxy type: hysteria2"
# 或：
level=error msg="Parse config error: proxy 3: unknown field 'client-fingerprint'"
```

- **原因**：原版 Clash 内核早已停更，不认识机场新加的 Hysteria2、VLESS-Reality、TUIC 或 uTLS 指纹字段。
- **恢复**：彻底卸载老版 CFW / ClashX / 旧版 Clash for Android，安装最新版 Clash Verge Rev、FlClash、CMFA 或 Stash；如果已经在用这些软件仍报错，去客户端设置页点击 **检查内核更新**，把 mihomo 内核升到最新版。

### 7.2 报错二：YAML 语法解析失败

```text
level=error msg="Parse config error: yaml: unmarshal errors:
  line 1: cannot unmarshal !!str `dm1lc3M6Ly9...` into config.RawConfig"
```

- **原因**：拉下来的不是 YAML 文件，而是通用 Base64 字符串（或者 `<!DOCTYPE html>` 网页拦截代码）。
- **恢复**：先确认机场后台复制的是 Clash 订阅；如果机场是单链接自适应，进客户端设置把订阅请求 `User-Agent` 改为 `clash-verge` 或 `mihomo`；如果是 HTML 页面，检查套餐是否到期或是否被 Cloudflare 拦截，换 5G 热点或挂备用代理拉取。

### 7.3 报错三：覆写里写了不存在的策略组名

```text
level=error msg="Parse config error: rule 0: proxy group [AI 服务] not found"
```

- **原因**：你启用了全局扩展覆写或合并脚本，里面引用的策略组名称和当前激活的机场配置对不上（比如多了空格、emoji 不一样，或者切到了另一家机场）。
- **恢复**：先暂时取消勾选所有全局/单订阅覆写，确认原始订阅能正常启动后，对照当前机场 `proxy-groups` 里的精确名称修正覆写规则。

### 7.4 报错四：本地监听端口被占用

```text
level=error msg="Start Mixed(http+socks) server error: listen tcp 127.0.0.1:7897: bind: address already in use"
```

- **原因**：电脑上同时开着另一个 Clash、v2rayN 或别的软件占死了 `7897`（或 `7890`）端口。Windows 下也偶发 Hyper-V / WSL 动态保留端口区间撞车。
- **恢复**：打开任务管理器结束所有多余的代理客户端进程；若仍报占用，直接在设置里把 **混合端口（Mixed Port）** 改成一个冷门高位端口（比如 `17897` 或 `27890`）后重启内核。

### 7.5 报错五：规则集（rule-provider）拉取超时卡住

```text
level=warning msg="Initial rule provider [Reject] error: Get \"https://raw.githubusercontent.com/...\": dial tcp: i/o timeout"
```

- **原因**：部分机场的 YAML 里引用了托管在 GitHub Raw 上的外部远程规则集，国内直连 GitHub Raw 经常超时，导致首次启动配置卡顿甚至规则不全。
- **恢复**：不要慌，通常内核会在后台重试，或者先切到一个可用节点后点击“更新全部规则集”，一旦缓存到本地后续就能秒启。如果某条外部去广告规则集长期 404 或卡死，可通过覆写删掉该无效 `rule-provider`。

### 7.6 报错六：订阅域名被本地宽带掐断

```text
Get "https://sub.example.com/...": read tcp ...: connection reset by peer
# 或：
net/http: TLS handshake timeout
```

- **原因**：订阅域名在当前宽带下被 SNI 阻断或 DNS 污染。
- **恢复**：切手机 5G 热点拉取；或者先切到备用机场节点，勾选该订阅的 **“使用代理更新（With Proxy）”** 后点刷新。更系统的拉取故障排障见 [机场订阅失效排查](/guides/airport-subscription-failure-troubleshooting/)。

### 7.7 报错七：证书校验或时钟偏移导致的 TLS 握手失败

```text
level=warning msg="[TCP] dial AI 服务 (match DomainSuffix/openai.com) 198.18.0.12:443 --> ... error: tls: failed to verify certificate: x509: certificate has expired or is not yet valid"
```

- **原因**：这条日志清清楚楚写着流量命中了 `AI 服务` 规则，但在与节点或目标站点建立 TLS 加密通道时，系统判定证书过期或尚未生效。如果你刚切过 Windows/Linux 双系统，或者电脑主板电池亏电导致时间慢了几小时甚至几年，所有基于 TLS 的 Trojan、Reality、Hysteria2 节点都会瞬间全灭。
- **恢复**：立刻进入操作系统日期和时间设置，打开“自动设置时间（NTP 同步）”并手动点一次立即同步；如果确认时间分秒不差，说明是当前这条机场节点自身的服务端证书过期没续签，换同地区另一条节点或点一次“更新订阅”即可。

### 7.8 报错八：订阅正常、测速有延迟，但网页就是打不开

日志里压根没有连接记录，或者浏览器报 `ERR_PROXY_CONNECTION_FAILED` / `ERR_CONNECTION_TIMED_OUT`：
- **原因**：浏览器装了 SwitchyOmega 等代理插件把流量锁死在了旧端口；或者之前异常强退旧客户端导致 Windows 注册表里残留了错误的代理端口；或者 Windows 杀毒软件拦了 `mihomo.exe`。
- **恢复**：禁掉浏览器第三方代理插件、同步操作系统自动时间、在设置里把系统代理开关关闭再重新打开一次（或改开 TUN），完整四层排查流程请移步 [机场连接失败排查](/guides/airport-connection-failure-troubleshooting/)。

### 7.9 实战判断：怎么区分“单个节点抽风”和“整家机场入口挂了”？

平时用着好好的突然网页转圈，别一上来就怀疑自己配置坏了。在 Clash 面板里用 15 秒就能做出准确判断：
1. 在 **代理（Proxies）** 页面点一次全局测速。如果只是你正在用的“香港-01”变红超时，旁边的“香港-02”“新加坡-01”“日本-01”全是绿色低延迟，那纯粹是那一台落地机临时重启或被上游限流，鼠标点一下切到绿色节点立刻恢复，根本不用动任何配置。
2. 如果所有香港节点全红，但日本、美国节点全绿，多半是机场的香港区域中转入口在维护，临时切去新加坡或日本顶一阵子就行。
3. 如果所有地区、所有协议节点清一色全是 `Timeout`，先看一眼国内网站能不能打开（确认不是家里断网），再点一次订阅卡片上的刷新图标更新订阅（很多时候是机场刚换了新入口 IP），同时切手机 5G 热点交叉测一下。要是宽带和 5G 下更新完订阅依然全线超时，再去机场官网或公告群看维护通知，或者直接点一下你在订阅页备好的那张“备用按量机场”卡片无缝切换。

---

## 八、日常稳如泰山的四条维护习惯

把 Clash 订阅用顺手其实不需要天天折腾参数，养成这四个小习惯，一年到头基本碰不到什么幺蛾子：

1. **定期更新内核与 Geo 数据库**：每隔两三个月在设置页点一次更新 mihomo 内核，顺手更新一下 `GeoIP` 和 `GeoSite` 数据库，既能兼容机场上线的新协议，也能防止国内新站点被误分流到代理里白跑流量。
2. **开机自启只留一个客户端**：桌面端只给主力 Clash 客户端开“开机自启”和“静默启动”，彻底杜绝多软件抢端口。
3. **保护好你的订阅 Token**：截图问人排障前，一定把 URL 栏和订阅链接彻底打码，不要往不明在线转换站里粘链接；万一疑似泄露，立刻去机场后台点“重置订阅”止损。
4. **永远留一份干净的兜底思路**：折腾覆写脚本或高级 DNS 参数之前，心里清楚怎么一键关掉覆写退回机场原版配置；手里备一条轻量按量付费的备用订阅卡片，主机场临时维护时点一下无缝顶上，完全不耽误干活。更多高频疑问和跨平台技巧，欢迎继续查阅 [常见问题](/faq/)。
