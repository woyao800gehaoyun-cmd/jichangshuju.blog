---
title: "Windows机场客户端指南：2026–2027 主流代理工具选型、内核差异与系统配置"
description: "面向 Windows 10/11 用户的 2026–2027 代理客户端选型与系统配置手册，对比 Clash Verge Rev、V2RayN、FlClash、Hiddify 等工具的内核差异、TUN 虚拟网卡机制、权限配置与安全校验要点。"
slug: "windows-airport-clients-guide"
category: "windows"
categoryLabel: "Windows客户端"
primaryKeyword: "Windows机场"
secondaryKeywords: ["Windows代理客户端", "Windows翻墙软件选型", "Clash Verge Rev", "V2RayN", "WinTUN配置", "系统代理与TUN模式"]
archiveCode: "ART-025"
publishedAt: "2026-12-16"
updatedAt: "2026-12-16"
answerFirst: "2026–2027 年 Windows 平台接入机场服务，主流方案已全面收敛至支持 Mihomo（原 Clash.Meta）、Xray-core 与 sing-box 的开源客户端。日常办公与规则分流首选 Clash Verge Rev 或 FlClash，多协议调试与自定义路由首选 V2RayN，开箱即用多平台同步可考虑 Hiddify。无论选择哪款工具，均应仅从官方 GitHub Releases 下载安装包，并根据是否需要代理 UWP、终端与游戏流量决定启用系统代理还是 TUN 虚拟网卡模式。"
featured: false
relatedSlugs: ["clash-verge-complete-tutorial", "v2rayn-airport-tutorial", "clash-airport-guide", "clash-for-windows-compatibility-guide"]
howToSteps:
  - name: "确认机场订阅协议与格式"
    text: "登录服务商后台查看所提供的订阅类型（Clash/Mihomo YAML、V2Ray/Xray Base64 或 sing-box JSON）及节点协议（VLESS Reality、Hysteria2、AnyTLS、Trojan、Shadowsocks 等），据此锁定支持的代理内核。"
  - name: "从官方开源仓库下载并校验安装包"
    text: "前往客户端官方 GitHub Releases 页面下载对应系统架构（x64 或 ARM64）的安装程序或便携压缩包，通过 PowerShell 计算 SHA-256 哈希值并与发布页比对。"
  - name: "选择安装路径并配置安全白名单"
    text: "优先将程序安装至不含中文与空格的路径，若使用便携版解压至独立目录；必要时在 Windows 安全中心为内核可执行文件核对数字签名或建立排除项，防止核心被误删。"
  - name: "导入订阅链接并验证配置解析"
    text: "在客户端中粘贴机场提供的托管订阅 URL，触发首次拉取并检查节点数量、到期时间与规则集下载状态，避免直接手动拼接高风险明文配置。"
  - name: "按场景启用系统代理或 TUN 模式"
    text: "仅需浏览器访问时开启系统代理（System Proxy）即可；若需接管终端命令行、WSL2、UWP 应用或 UDP 流量，则安装系统服务并开启 TUN 虚拟网卡模式。"
  - name: "完成 DNS 防泄漏与开机自启校验"
    text: "在规则模式（Rule）下验证国内直连与海外代理分流是否生效，检查是否开启 Fake-IP 或 Redir-Host DNS 接管，再按需启用静默启动与关闭冲突代理扩展。"
faqs:
  - question: "Windows 上选择系统代理模式还是 TUN 模式更好？"
    answer: "系统代理仅通过修改 Windows Internet 选项（注册表代理项）生效，资源占用低、兼容性好，适合仅在浏览器与支持系统代理的软件中使用；TUN 模式通过 WinTUN 创建虚拟网卡接管三层 IP 流量，能覆盖命令行、游戏、UWP 与不读取系统代理的程序，但需要管理员权限或系统服务支持。"
  - question: "为什么导入机场订阅后节点全部超时，但浏览器提示能解析域名？"
    answer: "常见原因包括客户端内核过旧不支持 Hysteria2 或 VLESS Reality 等新协议、Windows 系统时间偏差超过 90 秒导致 TLS/VMess 校验失败、本地防火墙拦截核心出站，或订阅中混用了旧版 Clash 原版内核无法识别的新字段。"
  - question: "便携版（Portable）和安装版（Setup）在 Windows 上有什么区别？"
    answer: "安装版通常会自动注册卸载信息、桌面快捷方式以及系统服务依赖，适合长期固定设备使用；便携版将配置目录保存在程序所在文件夹内，便于备份迁移或放入加密盘，但开启 TUN 服务模式时仍需手动以管理员身份提权安装服务。"
  - question: "Windows ARM64 设备（如骁龙 X 系列笔记本）可以使用主流代理客户端吗？"
    answer: "可以。Clash Verge Rev、V2RayN、FlClash 等主流客户端在 2026 年均已提供原生 Windows ARM64 构建版本；若个别旧版核心未提供 ARM64 版本，虽可通过系统转译运行，但开启 TUN 驱动时必须匹配 ARM64 版 WinTUN 驱动，否则虚拟网卡无法启动。"
sources:
  - "https://github.com/clash-verge-rev/clash-verge-rev"
  - "https://github.com/2dust/v2rayN"
  - "https://github.com/MetaCubeX/mihomo"
  - "https://github.com/SagerNet/sing-box"
---

刚买好机场订阅、准备在 Windows 电脑上配通代理时，很多人第一反应是去搜“最好用的电脑代理软件”，结果搜出一堆名字长得差不多、界面看着也差不多的工具，下回来装上之后，要么杀毒软件直接把核心文件吞了，要么浏览器能开网页但终端里的 Git、pip、WSL2 死活连不上，甚至不小心强制关了软件导致整个电脑断网。

把话说透：在 2026–2027 年的 Windows 10/11 环境下，挑机场客户端本质上不是挑皮肤好看，而是挑两件底层东西——**后台跑的代理内核（Mihomo / Xray-core / sing-box）**，以及**接管系统流量的方式（系统代理 / TUN 虚拟网卡）**。如果你主力用支持 Clash 订阅的机场、希望国内外分流自动化且省心，优先装 **Clash Verge Rev** 或 **FlClash**；如果你手里捏着好几家机场加自建节点、喜欢批量测延迟和自己掌控路由细节，直接上 **V2RayN**；如果你追求装完就能用、手机电脑界面尽量一致，可以看基于 sing-box 的 **Hiddify**。至于早已归档停更的旧版 Clash for Windows，新机器就别再折腾了。

这篇指南不讲空泛概念，咱们就像熟人远程帮你把电脑网络调顺一样，把 Windows 端从挑内核、官方下载校验、防杀软误杀、系统代理与 TUN 虚拟网卡的底层差异，一直到覆写分流、命令行/WSL2/Docker/UWP/游戏代理实战、多订阅合并和断网排错清单，一步步交代清楚——顺带讲明白每个关键勾选背后的原因，以及勾错了会出现什么症状。想看全平台工具总览，可以先翻一下 [客户端中心](/clients/)；想补一下协议基础知识，可以对照 [代理协议专题](/protocols/)。

## 一、先搞懂内核：Windows 代理软件到底是怎么分工的

很多新手装完软件，看到设置里写着什么 Mihomo、Xray-core、sing-box，一头雾水。其实 Windows 上的主流代理客户端几乎都采用“**前端界面（GUI）+ 代理内核（Core）**”分离的设计。

你在屏幕上点来点去的窗口只是个外壳，负责拉取订阅、给你画节点延迟条、帮你改 Windows 系统代理开关、展示实时日志；真正躲在后台干脏活累活的，是那个同目录下几兆到几十兆的 `.exe` 内核进程（比如 `mihomo.exe`、`xray.exe`、`sing-box.exe`）。加密握手、域名嗅探、规则分流、DNS 解析全靠它。明白了这层关系，你就能理解为什么有时候前端界面好好的，一连就超时——多半是内核版本太老，或者内核进程被杀毒软件直接隔离了。

目前 Windows 平台上真正值得托付日常使用的底层内核，已经收敛到三家：

1. **Mihomo（原 Clash.Meta）**：原版 Clash 归档后，社区接棒并持续迭代的主力内核。它把整个 Clash 规则体系延续了下来，同时补齐了 VLESS Reality、Hysteria2、TUIC v5、AnyTLS、WireGuard、Shadowsocks-2022 等现代协议。它的杀手锏是 `rule-providers`（特别是二进制 `.mrs` 规则集）、域名嗅探（Sniffer）以及极其灵活的分层 DNS。绝大多数提供“Clash 订阅”的机场，现在默认都是按 Mihomo 的语法来下发配置的。想深挖这套内核的玩法，后面可以专门看 [Clash Meta 使用教程](/guides/clash-meta-tutorial/)。
2. **Xray-core**：从经典 V2Ray 演进出来的高性能内核，也是 VLESS、XTLS-Vision 和 Reality 协议的诞生地。它的特点是协议实现极其严谨、长时间后台挂机内存占用很低、CPU 消耗克制，是 V2RayN 里跑 VLESS/VMess/Trojan 节点时的默认主力。缺点是对部分基于 QUIC 的新兴协议（例如 Hysteria2、TUIC）并非主打方向，所以在 V2RayN 里往往需要搭配 sing-box 一起干活。
3. **sing-box**：新一代通用代理平台内核，用一套统一的 JSON 配置结构通吃几乎所有主流协议，对 TUN 虚拟网卡、多路复用（Multiplex）、Hysteria2、AnyTLS 和现代 `.srs` 规则集都有非常干净的工程实现。Hiddify、GUI.for.SingBox 把它当唯一核心，而 V2RayN 也直接用它来做 Hysteria2 节点承载和全局 TUN 模式底座。

**选型第一条铁律**：别先下软件再看机场，反过来——先登进你的机场后台，看它给的是什么订阅格式、节点里有没有 VLESS Reality / Hysteria2 / AnyTLS。如果机场给的是 Clash/Mihomo YAML 托管订阅，你偏要硬塞给一个老旧原版 Clash 内核，导入时就会直接报错或者所有节点延迟显示 `-1`（超时）。内核和协议栈对上了，后面才不会步步踩坑。

## 二、2026–2027 Windows 主流机场客户端深度横评

光说内核有点抽象，咱们把目前 Windows 10/11 上最常用的五款客户端拉到同一张表里，按实际使用感受摊开来对比：

| 客户端名称 | 默认/支持内核 | 支持订阅格式 | TUN 虚拟网卡机制 | 内存占用与界面体验 | 最适合谁 / 劝退点 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Clash Verge Rev** | Mihomo（可切 Alpha） | Clash/Mihomo YAML | WinTUN + 后台服务模式 | 中等（Rust + Tauri + WebView2），响应利落 | 绝大多数日常办公与进阶分流用户的首选；服务模式免去了每次开 TUN 弹 UAC 的麻烦。缺点是不直接吃裸 V2Ray Base64 订阅 |
| **V2RayN** | Xray-core / sing-box / Mihomo | Base64、sing-box、Clash 节点、单链接 | 内置 sing-box 接管 WinTUN | 较低（原生 .NET 桌面窗体），启动快 | 多机场+自建节点玩家、喜欢批量真连接测速和手调路由的开发者首选。缺点是界面偏工具风，没有 Clash 现成的多级策略组体验 |
| **FlClash** | Mihomo | Clash/Mihomo YAML | WinTUN 提权或服务模式 | 中等（Flutter 桌面端），动画丝滑 | 追求现代 UI、并且手机（Android）和电脑想用同一套操作逻辑的用户。缺点是高阶覆写脚本社区现成模板略少于 Verge Rev |
| **Hiddify** | sing-box | 通用订阅、sing-box、Clash 自动识别 | sing-box 原生 TUN | 中低（Flutter 前端），极简风格 | 不想研究 YAML 和规则集、希望复制链接粘贴进去就能用的新手，以及跨多端同步用户。缺点是细粒度自定义规则的自由度不如前两者 |
| **Clash for Windows（历史）** | Clash Premium（已停更） | 旧版 Clash YAML | 旧版 TAP / WinTUN | 较高（旧版 Electron），久挂易膨胀 | 已彻底停更且存在历史漏洞与假官网风险，不支持新协议。老机器如果还在用，尽快按 [CFW 迁移指南](/guides/clash-for-windows-compatibility-guide/) 搬家 |

这几年 Windows 客户端有一个特别明显的趋势：早年动不动吃掉三五百兆内存的 Electron 套壳正在退出舞台，取而代之的是 Tauri（Clash Verge Rev）、原生 .NET（V2RayN）和 Flutter（FlClash / Hiddify）。安装包体积从上百兆缩到二三十兆，后台挂一整周也不容易把内存撑爆。

如果你拿不定主意，我给你一个最直接的决策法：
- **只想稳稳当当刷网页、看视频、写文档，同时偶尔开个终端或游戏**：装 **Clash Verge Rev**，详细手把手步骤看 [Clash Verge 完整教程](/guides/clash-verge-complete-tutorial/)。
- **手里有三四家机场外加自己买的小鸡（VPS），经常要挑节点、看真实握手延迟、做链式转发**：装 **V2RayN**，具体玩法见 [V2RayN 机场使用教程](/guides/v2rayn-airport-tutorial/)。
- **完全不想折腾复杂配置，只要跨设备省心**：试 **Hiddify** 或 **FlClash**。

## 三、下载校验、路径规划与杀毒软件误报处理

在 Windows 上折腾代理软件，**一半的安全事故和莫名其妙的报错，都发生在“还没导入订阅”之前**。下面这三步看着啰嗦，但每一步都能帮你避开一个真实的大坑。

### 1. 只认官方 GitHub Releases，千万别信搜索引擎“中文官网”

代理客户端在中文互联网里是木马投毒的重灾区。你去搜索引擎搜“Clash Verge 下载”或者“V2RayN 官网”，排在最前面的往往是花钱买广告位或者靠 SEO 堆上去的高仿站点，界面做得跟真的一模一样，下载下来的安装包也能正常上网——但里面悄悄捆绑了窃取浏览器 Cookie、替换剪贴板钱包地址或者远控后门的模块。

认准官方开源仓库作者名，只从 GitHub Releases 页面下载：
- Clash Verge Rev：`github.com/clash-verge-rev/clash-verge-rev`
- V2RayN：`github.com/2dust/v2rayN`
- FlClash：`github.com/chen08209/FlClash`
- Hiddify：`github.com/hiddify/hiddify-app`

下完之后，别急着双击。打开 PowerShell，用系统自带的 `Get-FileHash` 算一下安装包的 SHA-256 校验值，跟发布页的 `checksums.txt` 或者说明里的哈希核对一下。哪怕只核对前八位和后八位，也能确保文件在下载链路里没有被劫持或二次打包：

```powershell
Get-FileHash -Path "$env:USERPROFILE\Downloads\Clash.Verge_x64-setup.exe" -Algorithm SHA256
```

同时务必核对你的 **CPU 架构**。打开 Windows“设置 → 系统 → 系统信息”，看“系统类型”那一栏：
- 绝大多数 Intel / AMD 电脑是“基于 x64 的处理器”，下载带 `x64` 或 `windows-64` 字样的包。
- 如果你用的是搭载骁龙 X 系列芯片的 Windows ARM64 笔记本，一定要下载明确标注 `arm64` 的原生构建包。很多人以为 Windows 11 的 ARM64 转译能跑 x64 软件就随便装了个 x64 版，结果软件界面能打开，一开 TUN 虚拟网卡直接报错失败——因为系统内核层的 **WinTUN 驱动是不支持跨架构转译的**，ARM64 机器必须配 ARM64 的驱动和内核。

### 2. 安装版 vs 便携版，以及目录权限的隐形坑

很多工具同时提供安装版（`.exe` / `.msi`）和便携压缩包（`portable.zip`）：
- **安装版（Setup）**：自动注册卸载入口、开始菜单图标，对 Clash Verge Rev 这种需要装系统后台服务（Service Mode）的工具来说最省心，覆盖升级也顺滑。安装路径保持默认的英文目录（如 `C:\Program Files\Clash Verge`）即可，切忌强行改到带中文、表情符号或奇怪空格的文件夹里，某些内核在解析外部规则集路径时遇到中文字符会直接抛错。
- **便携版（Portable / V2RayN 压缩包）**：所有配置、订阅和内核都在同一个文件夹里，重装系统或者换电脑直接打包带走，非常清爽。但这里有一个**极高频的坑**：千万别把便携版解压到 `C:\Program Files` 或者 `C:\Windows` 下面！Windows 的 UAC 机制默认禁止普通权限程序往 `Program Files` 里写文件，你一旦解压到那里，客户端更新订阅、保存配置文件、自动下载 `geosite.dat` 都会静默失败或者直接弹出“拒绝访问”。正确做法是专门建一个无中文、普通用户完全可读写的目录，比如 `D:\Tools\v2rayN` 或 `C:\Users\<你的用户名>\Apps\ClashVerge`。

另外，如果用的是 Windows 10 精简版系统，安装基于 Tauri 的 Clash Verge Rev 时若弹出白屏或提示缺少组件，是因为系统里没有 **Microsoft Edge WebView2 Runtime**，去微软官方补装一个 Evergreen Standalone 安装包就能解决。

### 3. 杀毒软件误报与内核被静默删除怎么处理

不少用户明明刚把 V2RayN 或 Clash Verge Rev 装好，连着上了十分钟网，突然发现网页全打不开了，客户端日志里刷屏提示 `The system cannot find the file specified` 或“无法启动核心进程”。打开安装目录一看，里面的 `mihomo.exe`、`xray.exe` 或 `sing-box.exe` 凭空消失了。

这不是电脑中了毒，而是典型的**安全软件启发式误报**。代理内核大多用 Go 语言编译，行为特征本身就是“在本地开监听端口、接管网络流量、向远端加密发包”，在 Windows Defender、火绒或 360 的行为引擎眼里，这和某些木马代理模块长得太像了。

**千万不要为了省事直接把整个 Windows Defender 实时保护关掉**——那相当于嫌门锁太紧把家门拆了。规范、安全的处理流程是：
1. 第一步先确认文件来源绝对干净（从官方 GitHub Releases 下载并核对过 SHA-256，切勿给来历不明的“绿色整合包”加白名单）。
2. 打开“Windows 安全中心 → 病毒和威胁防护 → 保护历史记录”，看看刚刚是不是拦截了某个内核可执行文件，确认路径正是你的客户端目录后点击“操作 → 还原”。
3. 回到“病毒和威胁防护设置 → 管理设置”，往下拉找到 **“排除项 → 添加或删除排除项”**，选择“文件夹”，把你的客户端主目录（以及 Clash Verge Rev 存放内核和配置的 `%APPDATA%\io.github.clash-verge-rev.clash-verge-rev` 目录）加进去。
4. 如果装了火绒或 360，也在对应的“信任区”里只放行客户端目录，并在弹窗询问内核访问公网权限时勾选“允许出站”。

还要顺手提一句 **Windows 防火墙弹窗**：首次启动内核或者开启局域网共享时，Windows Defender 防火墙通常会弹出一个询问框，让你选“专用网络”还是“公用网络”。如果你只是本机自己用，其实两个都不勾或者只勾“专用网络”都没问题（Windows 防火墙默认放行出站连接，只拦截入站）；只有在你明确需要同一 Wi-Fi 下的手机、PS5/Switch 连这台电脑的代理端口时，才勾选“专用网络”，**绝对不要在咖啡馆、酒店这种公共 Wi-Fi 下勾选“公用网络”放行入站**。

## 四、系统代理 vs TUN 虚拟网卡：底层原理、差异与避坑

这是 Windows 用户最容易迷糊、也最容易配出奇葩故障的环节。很多人看到客户端里有两个开关——一个叫“系统代理（System Proxy）”，一个叫“TUN 模式（虚拟网卡）”——不知道该开哪个，干脆两个全打开，结果电脑网速变慢、公司内网失联，甚至出现回环卡死。

咱们把这两个开关背后的原理剥开来看，你就彻底通透了。

### 1. 系统代理模式：温柔但“管不宽”的应用层登记簿

当你打开客户端的“系统代理”开关时，它干的事情其实非常简单：修改 Windows 注册表里的一处键值：
`HKCU\Software\Microsoft\Windows\CurrentVersion\Internet Settings`

它会把 `ProxyEnable` 改成 `1`，把 `ProxyServer` 写成客户端本地监听的地址和端口（比如 Clash Verge Rev 默认的 `127.0.0.1:7897`，或 V2RayN 默认的 `127.0.0.1:10808`），同时在 `ProxyOverride` 里写入一串绕过列表（比如 `localhost;127.*;10.*;172.16.*;192.168.*;<local>`），告诉系统访问这些本地和内网地址时别走代理。

**为什么要优先在纯浏览器办公场景用它？**
因为它足够“轻”。不需要管理员权限，不动你的网卡驱动，不改系统路由表。你电脑上哪怕同时装着企业零信任客户端、校园网锐捷认证、VMware 虚拟网卡，系统代理也几乎不会和它们打架。

**但它的局限也非常致命**：它本质上只是一张“贴在公告栏上的通知单”，**看或不看，全凭应用程序自己自觉**。
- Chrome、Edge、国产浏览器、微信桌面版、Telegram（设置使用系统代理时）很乖，会主动去读这张注册表通知单，所以它们能正常走代理。
- PowerShell、CMD、Git、`curl`、Python `pip`、Node.js `npm`、Docker、WSL2 虚拟机、Steam 里的绝大多数联机游戏、甚至微软商店里下载的不少 UWP 应用，根本不看这张注册表通知单！它们会直接往公网硬连。所以你经常会遇到这种诡异现象：**Edge 浏览器刷 GitHub 飞快，切到旁边 PowerShell 里敲一句 `git clone`，直接报错 `Failed to connect to github.com port 443: Timed out`**。

### 2. TUN 虚拟网卡模式：霸道但省心的网络层总闸

当你打开 TUN 模式时，客户端会在操作系统内核层干一件大事：调用由 WireGuard 团队开源的高性能驱动 **WinTUN**，在 Windows 的“网络连接”里凭空变出一张虚拟以太网适配器（通常叫 `Mihomo`、`Meta` 或 `sing-box`）。

紧接着，客户端会修改 Windows 的系统路由表，把默认网关的高优先级路由指向这张虚拟网卡，并把系统 DNS 劫持到代理内核内部的 DNS 引擎。于是，你电脑上**不管是什么程序**——哪怕是完全不懂代理概念的老游戏、终端命令、杀毒软件更新器还是 UWP 商店应用——只要往外发 TCP 或 UDP 数据包，在操作系统内核层就会被这张虚拟网卡一把截住，原封不动送进 Mihomo 或 sing-box 内核里，按你的分流规则决定是直连还是送往海外节点。

咱们用一张表把两者的核心差异彻底对齐：

| 对比维度 | 系统代理模式（System Proxy） | TUN 虚拟网卡模式（WinTUN） |
| :--- | :--- | :--- |
| **工作层级** | 应用层（HTTP / SOCKS5 协议） | 网络层（三层 IP 数据包全接管） |
| **系统权限要求** | 普通用户权限即可，无需提权 | 必须管理员权限，或预先安装后台系统服务（Service Mode） |
| **UDP 流量支持** | 弱（HTTP 代理不支持 UDP，多数应用也不走 SOCKS5 UDP） | 完整支持（游戏语音、联机、DNS、QUIC 均可透明转发） |
| **终端 / 游戏 / UWP 覆盖** | 默认不覆盖，需逐个配环境变量或额外工具 | 全透明接管，上层软件无需任何配置 |
| **常见冲突风险** | 极低，主要怕和浏览器代理插件（如 SwitchyOmega）端口打架 | 中等，可能与企业 VPN、校园网认证、部分 Hyper-V/WSL2 路由表竞争 |
| **性能与资源开销** | 极低 | 略高于系统代理（涉及虚拟网卡封包与协议栈转换），现代电脑基本无感 |

### 3. 开启 TUN 时最容易勾错的三个参数

在 Clash Verge Rev 或 V2RayN 的 TUN 设置里，有三个关键选项经常让人纠结：

- **协议栈（Stack：`System` / `gVisor` / `Mixed`）**：
  - `System` 直接调用操作系统底层网络栈，吞吐最高，但在部分装了第三方安全驱动或特殊无线网卡的 Windows 机器上，偶尔会出现蓝屏或 UDP 丢包。
  - `gVisor` 在用户态独立实现了一套网络协议栈，兼容性最稳，几乎不挑网卡驱动，但高带宽下载时 CPU 占用稍高。
  - **`Mixed`（推荐默认）**：TCP 走 `System` 栈保速度，UDP 走 `gVisor` 栈保兼容，是 Windows 10/11 下最均衡的甜点选项。如果你开了 `Mixed` 之后发现特定软件断流或游戏疯狂掉线，第一时间切回 `gVisor` 测试。
- **严格路由（Strict Route）**：
  - 开启后，内核会尽量堵住系统里绕过虚拟网卡的旁路流量，防 DNS 泄漏和防分流逃逸效果最好。
  - **勾错现象**：如果你在公司内网或者家里连着 NAS、局域网打印机、或者同时挂着公司内网 VPN，开了 `Strict Route` 有可能发现内网 IP Ping 不通、打印机脱机。遇到这种情况，要么把内网网段加进路由排除列表（`route-exclude-address`），要么先关掉 `Strict Route` 观察是否立刻恢复。
- **能不能同时打开“系统代理”和“TUN 模式”？**
  - 技术上多数时候不会直接炸，但**强烈建议不要同时开**。TUN 已经把整台机器的三层流量接管了，你再开系统代理，浏览器就会先把请求发给本地端口 `127.0.0.1:7897`（应用层绕一圈），再进内核，不仅白白多了一层本地环回开销，等会儿你去“连接（Connections）”日志里排障时，会发现来源进程和目标域名混作一团，极难排查。**黄金法则：日常纯浏览用“仅系统代理”；全系统接管用“仅 TUN 模式 + 关闭系统代理”。**

## 五、分流规则与覆写脚本思路：别让好订阅毁在乱改上

不管你选 Clash 系还是 V2RayN，装完客户端导入订阅只是第一步，真正决定“上网丝不丝滑”的是**分流规则**。

很多新手刚上手容易犯两个极端错误：一个是直接切到 `Global（全局模式）`，结果刷个国内视频、打开微信传文件、打个国服游戏全绕到新加坡或者日本转了一圈，延迟飙到两三百毫秒不说，机场每月几百 G 流量半个月就烧光了；另一个是看到机场自带的规则里漏了公司内网域名，直接点开订阅的 YAML 源文件手动加了一行直连，当时好了，结果第二天软件自动更新订阅，机场的新文件把本地一覆盖，昨天改的规则全没了。

正确的工程思路是**“规则分层 + 无损覆写”**：

1. **规则永远是自上而下匹配，先命中先执行**：最顶层永远放**局域网与公司内网直连**（`192.168.0.0/16`、`10.0.0.0/8`、`*.corp.internal`），接着放你的**个人例外规则**（比如强制某个下载工具走直连、强制某个开发文档走固定地区节点），再往下是**国内域名与国内 IP 直连规则集**（例如 `cn_domain` 与 `cn_ip`），最后才是兜底的 `MATCH` 走代理。
2. **绝不手改托管订阅原文**：
   - 在 **Clash Verge Rev** 里，把所有个性化修改写进“全局扩展配置（Merge）”或“全局扩展脚本（Script）”。前者用 YAML 语法追加 `prepend-rules`、开启 `sniffer`，适合日常微调；后者用 JavaScript `main(config)` 函数动态改写整个配置对象，哪怕你切换了三家不同机场的订阅，你的内网直连、安全兜底和 DNS 规则都能自动生效。
   - 在 **V2RayN** 里，订阅本身只管拉节点，路由规则是独立保存在本地“路由设置”里的，天然不怕订阅更新冲掉。

下面给一个 Windows 办公与开发人群最实用的 Clash Verge Rev 全局扩展配置（Merge）精简范例，把常见痛点一次性兜住：

```yaml
prepend-rules:
  # 1. 公司内网与本地局域网域名强制直连，防误走代理打不开
  - DOMAIN-SUFFIX,local,DIRECT
  - DOMAIN-SUFFIX,corp.example.com,DIRECT
  - IP-CIDR,10.0.0.0/8,DIRECT,no-resolve
  - IP-CIDR,172.16.0.0/12,DIRECT,no-resolve
  - IP-CIDR,192.168.0.0/16,DIRECT,no-resolve
  # 2. 大流量下载工具与网盘强制直连，避免偷跑机场流量
  - PROCESS-NAME,qbittorrent.exe,DIRECT
  - PROCESS-NAME,BaiduNetdisk.exe,DIRECT
  - PROCESS-NAME,OneDrive.exe,DIRECT

sniffer:
  enable: true
  parse-pure-ip: true
  sniff:
    HTTP:
      ports: [80, 8080-8880]
    TLS:
      ports: [443, 8443]
```

**顺带解释一下为什么上面要写 `no-resolve` 和 `sniffer`**：
- `IP-CIDR` 后面不加 `no-resolve` 的话，每当你访问一个海外域名、前面又没命中域名规则时，内核走到这一行会先停下来在本地做一次 DNS 解析，拿到 IP 看看是不是内网段——这不仅拖慢网页打开速度，还可能让本该在远端解析的域名在本地提前撞上 DNS 污染。加上 `no-resolve` 后，只有本来就是纯 IP 的连接才会去比对这一行。
- `sniffer`（域名嗅探）在 TUN 模式下尤其关键。很多软件发出的请求到达虚拟网卡时已经只剩目标 IP 了，开了嗅探，内核就能从 TLS 握手的 SNI 字段里把真实域名“闻”出来，重新套回你的域名分流规则里，大大减少误分流。

## 六、Windows 全场景实战：命令行、WSL2、Docker、UWP 与游戏代理

把浏览器配通只算完成了 50%，真正考验 Windows 代理功底的，是下面这几个几乎每个重度用户都会撞上的硬骨头。

### 1. 终端命令行（PowerShell / Git / npm / pip / curl）

前面说过，命令行工具默认不认 Windows 系统代理。你有两条路可以走：

**路线 A（最省心）**：直接在客户端开启 **TUN 模式**。只要虚拟网卡接管了路由，PowerShell 里的 `git clone`、`pip install`、`npm install`、`cargo build`、`curl` 全部自动走规则分流——拉国内镜像源走直连，拉 GitHub / Hugging Face 走代理，完全不用敲任何配置命令。

**路线 B（受限于公司环境不能开 TUN，只能用系统代理）**：那你得手动给终端和常用工具指定本地混合端口（下面假设端口为 `7897`，如果你用 V2RayN 请换成 `10808`）。

- **在当前 PowerShell 窗口临时生效**（关掉窗口就自动还原，不会污染系统）：
```powershell
$env:HTTP_PROXY = "http://127.0.0.1:7897"
$env:HTTPS_PROXY = "http://127.0.0.1:7897"
$env:NO_PROXY = "localhost,127.0.0.1,::1,192.168.0.0/16,10.0.0.0/8"
```
你也可以把这两个开关写成 `proxy-on` 和 `proxy-off` 函数放进 `$PROFILE`（PowerShell 配置文件）里，要用的时候敲一句命令就行。**千万不要轻易把 `HTTP_PROXY` 写进 Windows 永久系统环境变量里**，否则一旦哪天你关了代理软件，终端里所有软件（包括访问本地服务的脚本）都会报错 `Connection refused`，排查起来非常折磨人。

- **Git 单独配置代理**（只针对 GitHub 生效，不影响公司内网 GitLab）：
```powershell
git config --global http.https://github.com.proxy http://127.0.0.1:7897
# 若日后切换为 TUN 模式，务必执行下面这句取消硬编码，避免端口变动后报错
git config --global --unset http.https://github.com.proxy
```
- **npm / yarn / pnpm 与 pip**：通常只要当前终端设了 `HTTP_PROXY`/`HTTPS_PROXY` 环境变量，它们就会自动跟随。如果你之前给 npm 手动写死过 `npm config set proxy ...`，日后换端口或改用 TUN 时记得用 `npm config delete proxy` 和 `npm config delete https-proxy` 清理干净，不然会一直报 `ECONNREFUSED 127.0.0.1:旧端口`。

### 2. WSL2 与 Docker Desktop 代理打通

Windows 10/11 开发者最头疼的就是 WSL2 里 `apt update`、`curl` 慢如蜗牛，或者 `docker pull` 拉镜像直接超时。

- **Windows 11（22H2 及以上）最优雅方案：开启 WSL2 镜像网络模式（Mirrored）**。
  在 Windows 用户目录 `C:\Users\<你的用户名>\` 下新建或编辑 `.wslconfig` 文件，写入：
  ```ini
  [wsl2]
  networkingMode=mirrored
  dnsTunneling=true
  autoProxy=true
  ```
  保存后在 PowerShell 执行 `wsl --shutdown` 重启 WSL2。开启 `mirrored` 和 `autoProxy` 后，WSL2 与宿主机共享回环地址与网络栈，**既能直接吃到宿主机的 TUN 虚拟网卡，也能在系统代理模式下直接复用宿主机 `127.0.0.1` 代理端口**，再也不用在客户端里冒险打开 `Allow LAN` 去放行宿主机局域网防火墙了！
- **老版本 Windows 10（不支持 mirrored 模式）的兜底做法**：如果还在用传统的 NAT 模式，宿主机开 TUN 模式时部分版本依然无法穿透 Hyper-V 虚拟交换机。此时可以查看 WSL2 里的宿主机网关 IP（`ip route show | grep -i default`），在客户端临时勾选允许局域网连接并仅对 WSL 虚拟网段放行入站防火墙，然后把 WSL 里的 `http_proxy` 指向该网关 IP 和代理端口。
- **Docker Desktop 拉取镜像**：打开 Docker Desktop 右上角齿轮进入 `Settings → Resources → Proxies`，开启 `Manual proxy configuration`，把 Web Server (HTTP/HTTPS) 都填成 `http://127.0.0.1:7897`（如果开启了 TUN 模式，有时 Docker 引擎内部仍会走独立代理通道，显式填入本地代理或配合镜像模式最稳妥），同时在 `Bypass proxy settings for these hosts & domains` 里保留 `localhost,127.0.0.1,.corp.internal`。

### 3. UWP 应用（Microsoft Store、Xbox、OneDrive、Windows 终端）

Windows 的 UWP（通用 Windows 平台）应用运行在系统自带的 AppContainer 网络沙盒里，微软出于安全隔离机制，**默认禁止 UWP 应用访问本机回环地址 `127.0.0.1`**。

这就是为什么很多人在只开“系统代理”时，Edge 浏览器上网飞快，可一打开 Microsoft Store 或 Xbox 应用就一直转圈提示“请检查你的网络连接”——系统代理把商店流量指给了 `127.0.0.1:7897`，而 Windows 沙盒一把把发往 `127.0.0.1` 的包拦死了。

解决方法有两个：
1. **最直接**：改用 **TUN 虚拟网卡模式**。在 TUN 模式下，UWP 应用不需要连 `127.0.0.1`，流量是在网卡层被透明接管的，天然绕过了 AppContainer 回环限制。
2. **坚持用系统代理时**：使用 Clash Verge Rev 内置的 **“UWP 工具（解除回环限制）”**，或者在管理员权限 PowerShell 中通过 `CheckNetIsolation.exe` 为特定 UWP 应用解除回环豁免。不过要注意，系统更新或新装 UWP 应用后可能需要重新勾选一次，长远看还是 TUN 模式更省心。

### 4. PC 游戏与语音软件（Steam / Xbox / Discord / 联机游戏）

先给一句大实话：**机场代理客户端不是专业游戏加速器**，但在访问 Steam 商店/社区、登录游戏启动器、连 Discord 语音以及部分对丢包不太苛刻的海外联机游戏时，完全可以胜任。

配游戏代理有四条实操经验：
1. **必须开 TUN 模式**：绝大多数游戏启动器和联机进程（以及 Discord 语音的 UDP 通道）都不走系统代理，不开 TUN 基本无效。
2. **确认机场节点支持 UDP 转发**：很多游戏联机和语音高度依赖 UDP（Full Cone NAT 表现最好）。如果节点本身关闭了 UDP 转发，你会遇到“Discord 文字能发、语音一直显示 RTC 正在连接”，或者游戏大厅能进、一匹配对局就掉线。
3. **把游戏大文件下载服务器加入直连**：Steam 下载游戏动辄七八十 GB，如果你把下载流量全走了机场节点，不仅速度未必比国内 CDN 快，还会瞬间榨干机场月流量。在规则里把 Steam 下载域名（如 `steamcontent.com`、`dl.steam.clngaa.com`）或国内 CDN 域名设为 `DIRECT`，只让商店、社区、登录验证走代理。
4. **国内游戏与反作弊系统（Anti-Cheat）兼容性**：像 Riot Vanguard、Easy Anti-Cheat 或部分国服网游，对虚拟网卡的路由变化非常敏感。打国服游戏时如果发现延迟异常波动或匹配失败，直接把游戏主程序进程名加到 `PROCESS-NAME,...,DIRECT` 规则里，或者干脆打完游戏前临时切回直连模式。

## 七、多订阅合并管理与日常运维习惯

用久了你会发现，只靠一家机场很容易遇到“某天晚上主力线路刚好维护，急着交稿却断链”的窘境。稍微讲究一点的 Windows 用户，手里通常都会备一主一副两家机场，甚至外加一台自己搭的落地服务器。

在 Windows 上管理多订阅，千万不要干“同时装一个 Clash Verge Rev 又装一个 V2RayN，两个一起开着”的傻事——两个程序同时抢占 Windows 系统代理注册表、抢占 WinTUN 路由表，轻则网页间歇性抽风，重则整个网卡瘫痪。哪怕你想留着两款软件做备用，也必须确保同一时刻只有一个在运行，并且切换前把前一个的“系统代理”和“TUN 模式”都彻底关掉。

正确的多订阅协同姿势取决于你的主力客户端：
- **在 V2RayN 中**：天生适合多订阅。直接建多个“订阅分组”，每家机场占一个标签页，自建节点单开一个标签页，全部共享同一套本地路由分流规则。哪家抽风，点一下隔壁标签页双击换个节点，全程不到两秒钟。
- **在 Clash Verge Rev 中**：平时可以在“订阅”页同时导入多个机场，按需点击卡片切换激活；如果你想把两家机场的节点**合并到同一个策略组里无缝自动故障转移（Fallback）**，切忌把包含个人 Token 的订阅链接丢给陌生网站做“在线订阅转换”！安全做法是直接利用 Mihomo 原生的 `proxy-providers` 机制，在本地新建一个空白配置模板，把两家机场的订阅地址作为两个外部节点提供者拉进来，再用 `use` 挂载到你自己的策略组里。所有订阅链接只在你本机流转，既安全又能自由组合节点。

下面给一个可以直接抄作业的本地多机场合并精简骨架（以 Mihomo 配置为例，在客户端里新建“本地配置”粘贴即可，把里面的占位地址换成你自己的机场订阅）：

```yaml
proxy-providers:
  Airport_A:
    type: http
    url: "https://你的主力机场订阅地址"
    interval: 86400
    path: ./providers/airport_a.yaml
    health-check:
      enable: true
      url: https://www.gstatic.com/generate_204
      interval: 300
  Airport_B:
    type: http
    url: "https://你的备用机场订阅地址"
    interval: 86400
    path: ./providers/airport_b.yaml
    health-check:
      enable: true
      url: https://www.gstatic.com/generate_204
      interval: 300

proxy-groups:
  - name: "主力故障转移"
    type: fallback
    use:
      - Airport_A
      - Airport_B
    url: https://www.gstatic.com/generate_204
    interval: 300
  - name: "手动全量自选"
    type: select
    proxies:
      - "主力故障转移"
    use:
      - Airport_A
      - Airport_B
```

这套结构妙就妙在**解耦**：两家机场各自按天自动更新自己的节点列表，互不覆盖；你可以用 `filter` 正则只从主力机场挑香港、新加坡节点，从备用机场挑日本、美国节点，再把它们统一喂给 `fallback` 故障转移组。哪怕主力机场突然临时维护，最多等一次健康检查周期，流量就会自动平滑切到备用机场，手里写到一半的文档或开着的 SSH 终端基本不会断链。

### 企业内网、校园网与双网卡共存的隐形坑

很多上班族和高校学生并不是在干净的家庭宽带下用 Windows，而是同时连着公司内网 VPN（如 Cisco AnyConnect、Sangfor EasyConnect、FortiClient、Tailscale）或者校园网认证客户端，甚至台式机同时插着网线（内网）又连着 Wi-Fi（外网）。这种复杂网络拓扑下，代理软件特别容易和系统原有路由打架，提前记住下面三条避坑经验能省掉你大半天折腾：

1. **同时使用公司 VPN 时，优先退回系统代理模式**：企业 VPN 客户端本身也是通过创建虚拟网卡并接管系统路由表来工作的。如果你同时打开了代理软件的 TUN 模式，两张虚拟网卡会疯狂争夺 `0.0.0.0/0` 默认路由的跃点数（Metric），结果就是要么公司内网 OA 打不开，要么外网全断。最稳妥的共存方案是关闭代理软件的 TUN 模式，仅开启“系统代理”，并把公司内网域名后缀（如 `*.corp.local`、`10.*`、`172.16.*`）写进系统代理绕过列表（`ProxyOverride`）。这样浏览器访问公司内网走企业 VPN，访问公网走代理，互不干扰。
2. **校园网认证页面打不开怎么办**：连上校园网 Wi-Fi 后，通常需要弹出一个 HTTP 认证登录页（Captive Portal）。如果你设置了代理客户端开机自启并默认打开了系统代理或 TUN，系统发往认证网关的请求会被代理劫持，导致死活弹不出登录框。解决办法很简单：在客户端里开启“开机静默启动”但先不勾选自动开启系统代理，或者把校园网认证网关的 IP/域名加入直连和 `fake-ip-filter` 列表。
3. **检查 Windows 11 的 DNS 设置与 DNS 泄漏**：装完代理并开启 TUN 模式后，别光看网页能不能打开，顺手检查一下 DNS 有没有在本地“偷跑”。如果本机宽带运营商存在 DNS 污染，而你的海外域名请求又被 Windows 自己的系统 DNS（比如你曾经在网卡属性里手动填死的 `8.8.8.8` 或运营商默认 DNS）提前发了出去，就会出现“明明挂着代理，某些海外站点还是提示连接重置”的怪事。在 TUN 模式下，保持 Windows 物理网卡的 IPv4/IPv6 DNS 为“自动获取”，把加密 DNS 和国内外 DNS 分流全部交给 Mihomo 或 sing-box 内核接管，同时确保开启了 `fake-ip`（并配好 `fake-ip-filter`），就能把本地 DNS 泄漏降到最低。如果你实在不放心，可以在浏览器访问常见的开源 DNS 泄漏检测页面，只要结果显示的是代理节点所在地区的解析服务器而非你本机宽带省份的运营商 DNS，就说明分流和防泄漏已经跑通了。

## 八、Windows 代理高频故障排查清单（按现象反查）

电脑连不上网时最忌讳病急乱投医、把软件卸了重装十遍。下面这份排查表按你肉眼看到的真实症状归类，顺着查，90% 的问题三分钟内都能定位：

| 你看到的真实症状 | 大概率原因 | 一步步怎么查与怎么修 |
| :--- | :--- | :--- |
| **关掉代理软件后，浏览器所有网页（包括国内网站）都打不开了** | 客户端异常崩溃或被任务管理器强杀，没来得及把 Windows 系统代理改回关闭，浏览器一直在敲已经关掉的 `127.0.0.1` 端口 | 打开 Windows“设置 → 网络和 Internet → 代理 → 手动设置代理 → 编辑”，把“使用代理服务器”关闭并保存，网页秒恢复 |
| **订阅导入成功，但全部节点延迟显示 Timeout 或 `-1`** | 1. 内核太老不支持 VLESS Reality/Hysteria2；2. 系统时间偏差超过 90 秒导致 TLS/VMess 握手被拒；3. 杀软把内核删了或防火墙拦了出站 | 先去“设置 → 时间和语言 → 立即同步”校准系统时间；再看日志是否报错找不到内核或不支持协议；确认切换至最新版 Mihomo / sing-box 内核 |
| **节点测速有延迟，但浏览器打开任何网页都提示 `ERR_CONNECTION_REFUSED`** | 浏览器装了第三方代理扩展（如 SwitchyOmega、ZeroOmega），且里面写死的端口号和当前客户端监听端口不一致（比如插件指着旧版 `7890`，新软件开在 `7897`） | 检查浏览器右上角扩展栏，把代理插件切回“系统代理”模式，或者把插件里的端口号改成与客户端一致 |
| **点开 TUN 模式开关，过两秒自己弹回关闭状态** | 没有管理员权限，或者旧版 Clash for Windows 遗留的旧服务占用着服务名/WinTUN 接口 | Clash Verge Rev 先在设置里安装并激活 Service Mode；V2RayN 需右键“以管理员身份运行”。若曾装过 CFW，用 PowerShell `Get-Service *clash*` 检查并清理旧服务 |
| **开了代理之后海外网站飞快，但国内网站、淘宝、B站变慢或卡顿** | 1. 误选了 `Global（全局）` 模式；2. 规则集过期导致国内域名命中了 `MATCH` 走海外；3. DNS 在 Fake-IP 模式下被远端解析，返回了海外 CDN IP | 确认顶部处于 `Rule（规则）` 模式；打开“连接（Connections）”面板搜该国内域名看命中的是什么规则；更新 `geosite`/`cn_domain` 规则集并核查国内直连 DNS |
| **启动客户端报错 `bind: Only one usage of each socket address is normally permitted`** | 默认端口（如 `7897`、`7890`、`10808`）被本机其他进程占用，常见于后台残留了旧代理进程或被 Hyper-V 保留端口段吞掉 | 打开 PowerShell 运行 `netstat -ano \| findstr :7897` 找出占用端口的 PID，在任务管理器里结束冲突进程，或在客户端设置里换一个高位端口（如 `17897`） |
| **开机后客户端虽然启动了，但过一会儿或者休眠唤醒后断流** | 休眠唤醒后网卡重置导致旧的 TCP 连接句柄僵死，或系统时间休眠偏移 | 在客户端里点一次“重启内核（Restart Core）”或刷新连接；若频繁出现，检查无线网卡电源管理是否勾选了“允许计算机关闭此设备以节约电源” |

如果上面这几项都核对过依然连不上，别盲目重装系统或疯狂换节点。按下面这套“三步自查法”走一遍，基本能把问题锁定到具体是**本机环境、规则分流还是机场节点远端**出了毛病：

1. **先用 PowerShell 看监听端口到底在不在**：运行 `netstat -ano | findstr "7897 10808"`（换成你客户端设置的实际端口），确认状态是 `LISTENING`。如果根本没有输出，说明后台代理内核根本没跑起来，八成是被杀毒软件隔离了或者配置文件语法报错导致内核秒退。
2. **用 `curl.exe` 绕过浏览器直测代理通道**：Windows 10/11 自带真正的 `curl.exe`（注意在 PowerShell 里必须敲 `.exe`，否则默认别名会调用难用的 `Invoke-WebRequest`）。直接执行下面两条命令对比结果：
```powershell
# 测试国内直连是否通畅
curl.exe -I https://www.baidu.com
# 强制通过本地代理端口测试海外连通性（按需替换端口 7897 或 10808）
curl.exe -I -x http://127.0.0.1:7897 https://www.gstatic.com/generate_204
```
如果第二条命令立刻返回 `HTTP/1.1 204 No Content`，说明代理内核和机场节点本身**完全正常**，问题百分之百出在浏览器扩展冲突、系统代理没生效或者 DNS 缓存上；如果第二条命令卡死超时，才说明是内核出站被防火墙拦了、系统时间不对或者当前选中的节点真的挂了。
3. **打开日志（Logs）页面抓原始报错行**：把日志级别临时切到 `info`，重新触发一次失败的网页访问，重点看带 `ERR` 或 `WARN` 的那几行字——例如出现 `x509: certificate has expired` 是系统时间错了，出现 `i/o timeout` 是节点链路不通或被拦截，出现 `DNS lookup failed` 是上游解析器没配好。带着具体报错信息，再对照 [机场连接失败排查指南](/guides/airport-connection-failure-troubleshooting/) 逐项收口，比盲目试错省事十倍。

## 九、长期使用的四条安全底线

最后再啰嗦四句容易被忽视、但真出事就追悔莫及的安全习惯：

1. **订阅链接等于你的账户密码**：机场给的 HTTPS 订阅地址里通常直接带着你的鉴权 Token，千万别在微信群、论坛求助截图里把完整订阅链接露出来，更不要为了图省事把订阅地址粘贴到不知底细的第三方在线订阅转换网站上。一旦怀疑泄露，立刻去机场后台点“重置订阅链接”。
2. **默认关掉“允许局域网连接（Allow LAN）”**：客户端默认只监听本机 `127.0.0.1`，外面谁也碰不到。如果你为了给手机共享代理打开了 Allow LAN，用完一定顺手关掉；实在要长期在家里开着，务必在配置里加上 `authentication` 代理账号密码，避免同一局域网下的陌生设备顺着端口把你的流量刷干。
3. **不要全局勾选“跳过证书验证（skip-cert-verify / allowInsecure）”**：部分新手连不上节点时，喜欢听网上偏方把跳过证书验证全局打开。这相当于让客户端闭着眼睛信任任何自签名证书，在公共网络下极易遭遇中间人劫持。正常规范的机场节点根本不需要全局跳过证书校验。
4. **定期备份你调好的配置与覆写**：无论用 Clash Verge Rev 的本地导出/私有 WebDAV 备份，还是直接拷贝 V2RayN 目录下的 `guiConfigs` 文件夹，花一分钟留一份底，哪天系统蓝屏重装或者换新电脑，五分钟就能原样复活，不用再从零踩一遍坑。
