---
title: "Clash Verge完整教程：从安装、订阅导入、TUN 虚拟网卡到覆写脚本配置"
description: "Clash Verge Rev（Windows/macOS/Linux）全流程实战教程，涵盖官方仓库安装校验、Clash 订阅导入与定时更新、服务模式与 TUN 虚拟网卡配置、全局扩展 Merge/Script 覆写脚本编写及常见故障排查。"
slug: "clash-verge-complete-tutorial"
category: "windows"
categoryLabel: "Windows客户端"
primaryKeyword: "Clash Verge机场"
secondaryKeywords: ["Clash Verge Rev教程", "Clash Verge安装", "Clash Verge TUN模式", "Clash Verge覆写脚本", "服务模式配置", "Mihomo客户端"]
archiveCode: "ART-027"
publishedAt: "2026-12-16"
updatedAt: "2026-12-16"
answerFirst: "Clash Verge Rev 是目前桌面端最受推荐的 Mihomo（Clash.Meta）开源图形客户端，基于 Tauri 框架构建，支持 Windows、macOS 与 Linux。标准上手流程为：仅从 clash-verge-rev 官方 GitHub Releases 下载安装包 -> 在“订阅”页粘贴机场 Clash/Mihomo 链接并激活 -> 按需开启“系统代理”或先安装“服务模式（Service Mode）”再开启“TUN 模式” -> 通过“全局扩展配置（Merge）”或“全局扩展脚本（Script）”持久化自定义分流规则与 DNS 设置，避免订阅自动更新覆盖本地修改。"
featured: false
relatedSlugs: ["clash-meta-tutorial", "windows-airport-clients-guide", "clash-airport-guide", "clash-for-windows-compatibility-guide"]
howToSteps:
  - name: "从官方仓库下载并安装 Clash Verge Rev"
    text: "访问 clash-verge-rev 官方 GitHub Releases，根据系统架构下载 x64 或 ARM64 安装包并校验 SHA-256，安装至无中文路径。"
  - name: "确认内核版本与基础监听设置"
    text: "在“设置 -> 内核版本”确认当前已选用 Mihomo 正式版（或按协议需求切换 Alpha 版），核对混合端口与仅本机监听配置。"
  - name: "导入机场 Clash 订阅并设置自动更新"
    text: "进入“订阅”页面粘贴 HTTPS 订阅链接，点击导入后选中该配置使其生效，并在订阅卡片编辑项中配置合理的自动更新间隔。"
  - name: "启用系统代理或安装服务模式开启 TUN"
    text: "日常浏览器代理直接开启“系统代理”；若需代理终端、游戏或 UWP 应用，先在“设置 -> Clash Verge 服务模式”完成服务安装，再开启“TUN 模式”。"
  - name: "编写全局扩展配置或覆写脚本"
    text: "在“订阅”页底部的全局扩展配置（Merge）或全局扩展脚本（Script）中追加自定义直连域名、规则集与 DNS 覆写，确保远程订阅刷新不丢失改动。"
  - name: "验证规则命中并配置备份与开机自启"
    text: "在“连接”页核验国内外分流日志，在“设置”中开启开机自启与静默启动，必要时通过 WebDAV 或本地导出备份配置。"
faqs:
  - question: "Clash Verge 和 Clash Verge Rev 有什么区别？应该下载哪一个？"
    answer: "原版 Clash Verge 仓库早已归档停止维护，目前社区持续迭代、修复漏洞并适配最新 Mihomo 内核的继任项目是 Clash Verge Rev（仓库名 clash-verge-rev/clash-verge-rev）。新装和升级均应选择 Clash Verge Rev 官方 Releases。"
  - question: "为什么点击开启 TUN 模式后开关自动弹回关闭状态？"
    answer: "在 Windows 上开启 TUN 需要创建 WinTUN 虚拟网卡并操作路由表，普通用户权限无法直接完成。必须先在“设置”中点击安装“服务模式（Service Mode）”并通过 UAC 管理员授权，待服务状态显示为已激活后再开启 TUN 开关。"
  - question: "编辑订阅里的 YAML 文件后，为什么隔天自定义规则又消失了？"
    answer: "因为远程托管订阅在触发手动或自动更新时，会用机场服务器下发的最新配置完整覆盖本地原文件。所有个性化规则、DNS 修改和策略组调整都应写入“全局扩展配置（Merge）”或“全局扩展脚本（Script）”中。"
  - question: "开启系统代理与 TUN 模式可以同时打开吗？"
    answer: "虽然多数情况下不会直接报错，但一般不建议同时开启。开启 TUN 模式后系统三层流量已由虚拟网卡接管，同时开启系统代理会让支持代理的软件多走一次应用层转发，增加额外开销且容易在排查连接日志时混淆来源。使用 TUN 时建议关闭系统代理。"
sources:
  - "https://github.com/clash-verge-rev/clash-verge-rev"
  - "https://clash-verge-rev.github.io/"
  - "https://wiki.metacubex.one/"
---

如果你刚换了新电脑，或者刚准备从老旧的 Clash for Windows 搬家，问一圈身边的技术朋友“现在 Windows 上用哪款 Clash 客户端最省心”，十个人里八个都会把 **Clash Verge Rev** 推到你面前。

先澄清一个名字上的坑：早年有个原版叫 Clash Verge，但原作者早就归档停更了；现在社区一直在高频维护、修安全漏洞、第一时间适配最新 Mihomo（原 Clash.Meta）内核的，是它的正统接力分支 **Clash Verge Rev**。它用 Rust + Tauri 重写了桌面外壳，不像以前老软件动不动在后台吃掉三四百兆内存，而且把 Windows 用户最刚需的三样利器——**免提权服务模式（Service Mode）TUN、YAML 合并覆写（Merge）以及 JavaScript 扩展脚本（Script）**——做得极其顺手。

这篇教程咱们不走马观花，就当我在你旁边远程桌面手把手带你配：从官方仓库怎么挑对安装包、SHA-256 校验防投毒、杀毒软件误报放行，到导入订阅后每个开关为什么要这么勾、勾错了会出什么鬼现象，再到 Merge/Script 覆写实战、多机场合并、Git/npm/WSL2/Docker/UWP/Steam 游戏联动、WebDAV 容灾备份和按现象反查的故障清单，一次性帮你把 Windows 代理配到“装完忘掉它存在”的境界。

如果你还在纠结要不要对比 V2RayN 或 FlClash，可以先看一眼 [Windows 机场客户端指南](/guides/windows-airport-clients-guide/)；想深入了解底层 Mihomo 协议和规则集原理，后面可以接着读 [Clash Meta 使用教程](/guides/clash-meta-tutorial/)。

## 一、下载前排雷：认准官方仓库、挑对安装包与 SHA-256 校验

在 Windows 上装代理软件，**第一步没踩稳，后面全白费**。网上搜“Clash Verge 下载”，排在前排的广告链接和高仿中文站里藏着大量被二次打包的木马版，界面长得一模一样，但背地里会偷浏览器 Cookie 或替换剪贴板地址。

认准唯一官方开源仓库：`github.com/clash-verge-rev/clash-verge-rev`，点进右侧的 **Releases** 页面下载。

打开 Releases 列表你会看到十几个文件，别晕，Windows 用户按自己电脑的情况对号入座就行：

| 官方安装包文件名特征 | 打包形式与特点 | 怎么挑 / 避坑提醒 |
| :--- | :--- | :--- |
| `Clash.Verge_*_x64-setup.exe` | NSIS 标准安装程序（x64 架构） | **95% 普通 Intel / AMD 电脑（Win10/Win11）的首选**，覆盖升级最顺手，自动处理快捷方式与卸载入口 |
| `Clash.Verge_*_x64_en-US.msi` | Windows Installer 企业安装包 | 适合习惯用 MSI 静默安装或公司环境管理的用户，功能与 exe 版一致 |
| `Clash.Verge_*_arm64-setup.exe` | 原生 Windows ARM64 安装包 | **骁龙 X 系列等 ARM64 笔记本必选**！千万别贪省事装 x64 版，因为 WinTUN 虚拟网卡驱动不支持跨架构转译，装错开不了 TUN |
| `Clash.Verge_*_x64_portable.zip` | 绿色便携压缩包 | 配置和程序在同一个目录，方便拷贝备份。**严禁解压到 `C:\Program Files`**，否则普通权限写不进去配置会一直报错，请解压到 `D:\Tools\ClashVerge` 这类无中文目录 |

**安装前必须确认的三个细节**：
1. **怎么一眼识破高仿钓鱼站**：真开源项目只会在 GitHub Releases 和自带的 `clash-verge-rev.github.io` 文档页发布下载入口，绝对不会在百度或必应里买推广广告，也不会搞什么“高速下载器”“扫码关注公众号领解压密码”或者让你下完双击一个 `Setup_Downloader.exe`。凡是域名里拼着 `clashverge-cn.com`、`clashvergedownload.net` 这类擦边球的中文站，直接关掉别犹豫。如果裸连 GitHub Releases 下载实在太慢，宁可先借朋友电脑下好传过来，或者用手机流量下完传电脑，也别图省事去来历不明的网盘搬运站随便拖安装包。
2. **核对 SHA-256 校验值**：安装包下完先别急着双击，打开 PowerShell 敲下面这行命令，把算出来的哈希值和 GitHub Releases 页面附带的校验值核对一遍（至少核对前八位和后八位），确保下载过程没有被劫持篡改：
```powershell
Get-FileHash -Path "$env:USERPROFILE\Downloads\Clash.Verge_x64-setup.exe" -Algorithm SHA256
```
3. **老版 Windows 10 补装 WebView2 与安装目录规范**：Clash Verge Rev 界面依赖微软自带的 **Microsoft Edge WebView2 Runtime**。Windows 11 默认已经装好了，但部分精简版或老版 Windows 10 如果没装，双击后会白屏闪退，去微软官网补装一个 WebView2 Runtime 即可秒解。如果你选的是安装版，软件主体在 `C:\Program Files\Clash Verge`，所有配置、订阅和规则缓存都会自动存进 `%APPDATA%\io.github.clash-verge-rev.clash-verge-rev`；如果你选的是绿色便携版，所有配置都留在程序同级目录的 `.config` 里，换电脑直接拷走整个文件夹就行，但千万别把便携版塞进带中文或需要管理员才能写入的系统目录。

### 装完先防一手：杀毒软件误报与 Windows 防火墙弹窗

很多新手刚装完 Clash Verge Rev，高高兴兴导完订阅，结果软件突然提示“核心启动失败”或“找不到 `verge-mihomo.exe`”。这不是软件有 bug，而是 Windows Defender、火绒或 360 的启发式引擎把 Go 语言编译的代理核心误判成了可疑网络程序，直接静默隔离了。

**千万别图省事把整个 Windows Defender 实时保护关掉**。正确且安全的处理步骤是：
1. 确认你的安装包确实来自官方 Releases 且核对过 SHA-256；
2. 打开“Windows 安全中心 → 病毒和威胁防护 → 保护历史记录”，如果看到拦截了 `verge-mihomo.exe`，点开核对路径确认无误后选择“操作 → 还原”；
3. 进入“病毒和威胁防护设置 → 管理设置 → 排除项 → 添加或删除排除项”，添加文件夹排除，把安装目录（默认 `C:\Program Files\Clash Verge`）和配置目录（`%APPDATA%\io.github.clash-verge-rev.clash-verge-rev`）放进去即可。火绒或 360 用户同理，在“信任区”里只放行这两个目录。

另外，首次启动内核时 Windows 防火墙可能会弹出一个权限确认框，上面有“专用网络”和“公用网络”两个勾。**如果只是你这台电脑自己上网，直接点取消或者只勾“专用网络”就行**——Windows 防火墙默认放行出站连接，弹窗管的是别人从局域网连进你电脑的入站权限。千万别在咖啡馆、机场、酒店 Wi-Fi 下顺手把“公用网络”勾上。

## 二、首次启动与基础设置：这几个开关千万别勾错

双击打开 Clash Verge Rev 后，先别急着导入订阅，花两分钟点进左侧栏最底下的 **“设置（Settings）”**，把底座先校准好：

### 1. 内核版本（Clash Core）

找到“Clash 设置”里的 **“内核版本”**。默认会选中 **Mihomo（稳定版）**，绝大多数机场用这个就最稳。只有当你明确知道机场刚上了极新的实验协议（比如某些刚合入主干的 AnyTLS 或新加密参数）、稳定版报错不识别时，才需要点选切换到 `Mihomo Alpha`。平时别盲目追 Alpha，测试版偶尔会有内存或规则解析小波动。

### 2. 端口设置与安全边界

- **混合端口（Mixed Port）**：Clash Verge Rev 默认是 `7897`（同时支持 HTTP 和 SOCKS5）。
  - 如果你以前长期用 Clash for Windows，电脑里的 Git、SwitchyOmega、IDE 里写死了一堆 `7890`，可以直接在这里把端口改成 `7890` 省去到处改配置的麻烦；
  - 如果电脑上同时跑了其他开发服务占用了 `7897`（启动时报 `bind: Only one usage of each socket address`），直接改成 `17897` 之类的高位空闲端口即可。
- **允许局域网连接（Allow LAN）**：**日常务必保持关闭**。只要它是关的，内核就只监听 `127.0.0.1`，同一局域网里的任何设备都碰不到你的代理端口。只有当你在家里信任的 Wi-Fi 下，需要让手机、Switch、PS5 填这台电脑的局域网 IP 共享代理时，才临时打开，并且顺手在“代理认证”里设个账号密码，用完立刻关掉。
- **IPv6 开关**：如果你家宽带本身没有正常的 IPv6，或者机场节点不支持 IPv6，**保持关闭**。强行在没有原生 IPv6 的环境下开启，容易造成某些双栈网站先尝试连 IPv6 失败、干等几秒超时才回退 IPv4，体感上就是“每个网页都要卡三秒才出来”。

### 3. Verge 界面与托盘行为优化

往下拉到“Verge 设置”：
- **语言**：切回中文；
- **开机自启 + 静默启动（Silent Start）**：建议两个一起勾上。只勾开机自启不勾静默启动，每次电脑一开机桌面正中央就蹦出一个大窗口很烦人；
- **关闭窗口时最小化到托盘**：保持开启，不然点右上角叉号直接把代理关了导致断网；
- **全局快捷键**：可以按习惯给“系统代理开关”和“规则/直连切换”绑一对顺手的组合键，偶尔需要临时切直连登网银或者测试网络，一键搞定。

## 三、导入机场订阅：激活、定时更新与 UA 踩坑排雷

底座调好，点进左侧栏的 **“订阅（Profiles）”** 页面：

1. 去你的机场后台，复制 **Clash / Mihomo 托管订阅链接（必须是 HTTPS）**。
2. 粘贴到 Clash Verge Rev 顶部的输入框里，点击右侧的 **“导入（Import）”**。
3. **最容易忘的一步——点击激活卡片**：导入成功后，下方会出现一张带机场名称、剩余流量和到期时间的订阅卡片。**你必须用鼠标左键点一下这张卡片，让它的边框变成高亮选中状态！** 很多新手导入完直接切去“代理”页，发现里面空荡荡一个节点都没有，就是因为忘了点一下激活。
4. **配置定时更新与 User-Agent**：右键点击这张订阅卡片，选择 **“编辑信息（Edit Info）”**：
   - **名称**：改成好认的名字（比如“主力机场”）；
   - **更新间隔（分钟）**：推荐填 `1440`（每 24 小时自动更新一次）或 `720`（12 小时）。别填 `10` 分钟，频繁刷机场订阅接口容易触发服务商风控限流；
   - **User-Agent**：如果导入后发现节点数量比机场后台标注的少了一大半（比如 VLESS Reality 或 Hysteria2 节点全没了），通常是机场后端没认出默认 UA，以为你是旧版 Clash 就把新协议节点藏起来了。把这里改成 `clash.meta` 或 `mihomo`，保存后点卡片右上角的刷新图标，节点通常就会全部现身。
   - **通过代理更新（Use Proxy）**：如果你所在的宽带平时直连机场订阅域名经常超时，但你已经导进来过一次且有可用节点，可以把这一项勾上，以后自动更新订阅就会借道现有代理节点拉取。

关于订阅导入报证书错、拉取失败或 YAML 语法报错的更多细分排查，可以直接对照 [Clash 订阅导入教程](/guides/clash-subscription-import-tutorial/)。

### 选择代理模式与策略组：别被测速数字忽悠了

切到左侧栏 **“代理（Proxies）”** 页面，新手最容易在这里犯两个毛病：

1. **顶部模式乱切**：日常 99% 的时间**死守 `规则（Rule）`**。切到 `全局（Global）` 会让国内百度、淘宝、B站、微信传文件全绕去海外烧流量，延迟飙升，打国服游戏直接红延迟；切到 `直连（Direct）` 则所有流量都不走代理，等于白开。只有在排查“某个小众海外网站到底是因为规则漏了还是因为节点挂了”时，才临时切五秒钟 `全局` 验证一下，测完立刻切回 `规则`。
2. **盲信测速数字和自动测速组**：点击策略组右上角的闪电图标可以测延迟，但你得知道它测的只是“连到指定测试地址（比如 `gstatic.com/generate_204`）的 HTTP 响应时间”，反映的是**连通性和握手延迟**，不代表晚高峰下载带宽一定跑得满。
   - 如果你看到一个节点显示绿色 `45ms`，另一个显示 `120ms`，但 `45ms` 的晚高峰看视频一直转圈，果断换 `120ms` 那个——低延迟节点往往全员扎堆挤爆了出口带宽。
   - 在策略组选择上，**看流媒体、登银行网银、用 AI 平台或者写代码连 SSH 时，尽量在 `select` 手动组里挑一个稳定的地区节点定死**，别无脑挂在短间隔的 `url-test` 自动测速组上，防止网络抖动几十毫秒导致出口 IP 在新加坡、香港、日本之间反复横跳，轻则 SSH 断线、视频缓冲，重则触发目标网站异地登录风控锁账号。
   - **顺手看懂四种常见策略组类型和节点倍率标签**：点开策略组列表时，你会看到每种组底下标注着 `select`、`url-test`、`fallback` 或 `load-balance`。`select` 是纯手动点选，指哪打哪最可控；`url-test` 会定时测延迟并自动切到最快节点，适合刷普通网页，但别拿来登风控严的账号；`fallback` 是故障转移，平时死守排在第一位的节点，只有它彻底连不上了才自动切第二个，兼顾稳定和容灾，我个人最推荐日常用它；`load-balance` 是负载均衡，把请求轮询分摊给多个节点，普通上网千万别开它，因为同一个网页里的图片、接口和登录态从不同出口 IP 出去，分分钟把你踢出登录状态。另外，选节点时瞄一眼节点名字里有没有 `x2`、`x3`、`x5` 或者 `0.2x` 这种倍率标记——高倍率通常是专线或稀缺家宽出口，下大文件或挂着看 4K 视频前务必切回普通倍率节点，免得一晚上把整月流量烧穿。
   - 另外，在左侧栏的 **“规则（Rules）”** 页面，你可以直接看到当前生效的全部规则列表，还可以在顶部搜索框输入某个域名（比如 `github` 或 `bilibili`）快速反查它到底被写在了哪一行规则里，方便决定需不需要去覆写里置顶覆盖。

## 四、系统代理 vs 服务模式（TUN 虚拟网卡）逐项拆解

切回 **“设置 → 系统设置”**，这里摆着两个最核心的流量接管开关。弄清楚它们的边界，能帮你省掉 80% 的网络玄学问题：

### 1. 系统代理（System Proxy）

适合只刷 Edge/Chrome 浏览器、聊桌面软件的轻度办公场景。打开它，Clash Verge Rev 会修改 Windows 注册表里的代理项指向 `127.0.0.1:7897`。
- **优势**：不需要管理员权限，不动网卡驱动，跟公司内网 VPN（AnyConnect、EasyConnect）、校园网认证软件和平共处。
- **绕过列表（System Proxy Bypass）**：点开“系统代理”右侧的小齿轮，如果你公司有内网域名（比如 `*.corp.local`、`10.*`）不想走代理，直接追加到绕过列表里。
- **局限**：PowerShell、Git、npm、pip、WSL2、Docker、Steam 游戏、微软商店 UWP 应用**根本不看这个开关**。所以只开系统代理时，你会发现浏览器能开 GitHub，终端敲 `git clone` 却直接超时。

### 2. 服务模式（Service Mode）+ TUN 虚拟网卡

只要你想让**终端命令行、IDE、WSL2、UWP 微软商店、Steam 游戏或整台电脑的 UDP 流量**全部透明享受 Clash 分流规则，就必须上 TUN 模式。

**为什么很多人直接点 TUN 开关，过两秒又自己弹回关闭了？**
因为 TUN 模式需要调用 WinTUN 驱动在 Windows 里创建虚拟网卡并改写系统路由表，普通用户权限根本干不了这活。Clash Verge Rev 最赞的设计就是内置了 **服务模式（Service Mode）**：

1. 在“设置 → 系统设置”里找到 **“服务模式”**，点击右侧的 **盾牌图标**，在弹窗里点 **“安装（Install）”**。
2. Windows 会弹出 UAC 管理员授权框，点“是”。几秒钟后后台守护服务 `clash_verge_service` 安装完毕，盾牌图标变成**绿色（已激活）**。
3. 从此以后，你不需要每次都右键“以管理员身份运行”软件，直接点击 **“TUN 模式（Tun Mode）”** 开关就能秒开虚拟网卡！
4. **极其重要的顺手动作**：**打开 TUN 模式后，请把上面的“系统代理”开关关掉！** 很多人两个一起开着，结果浏览器流量先走一遍应用层 HTTP 代理再进内核，白白增加环回开销，等会儿看“连接”面板排障时还分不清到底谁走的哪条路。

点开 **TUN 模式右侧的设置齿轮**，里面有几个关键参数，勾错了直接影响体验：

| 参数名称 | 推荐勾选 | 为什么要这么勾 / 勾错了会出现什么现象 |
| :--- | :--- | :--- |
| **堆栈（Stack）** | `Mixed`（不稳则换 `gVisor`） | `Mixed` 让 TCP 走系统原生栈保满速，UDP 走用户态 `gVisor` 栈保兼容。如果遇到某些特殊网卡或安全软件导致游戏断流、网页卡死，立刻切到 `gVisor` 通常立马恢复 |
| **自动配置路由（Auto Route）** | 开启 | 自动把系统默认路由指向虚拟网卡。关掉之后虚拟网卡形同虚设，流量根本进不来 |
| **自动检测接口（Auto Detect Interface）** | 开启 | 笔记本在家里 Wi-Fi、公司网线、手机热点之间切换时，自动跟着换出口物理网卡。关掉之后换个 Wi-Fi 就会彻底断网 |
| **严格路由（Strict Route）** | 常规开启，有内网冲突时关闭 | 堵住系统旁路流量和 DNS 泄漏的利器。**勾错现象**：如果开了它之后发现局域网打印机失联、连不上公司内网 NAS 或同时开的企业 VPN 掉线，先关掉它试试，或者把内网网段加进排除路由 |
| **DNS 劫持（DNS Hijack）** | `any:53` | 把系统发往 53 端口的明文 DNS 查询强制截进 Mihomo DNS 引擎处理，防止本地宽带 DNS 污染 |
| **MTU** | 默认 `9000` 或 `1500` | 一般保持默认不动；如果遇到极少数宽带或特定网站大包卡死（网页标题出来了但正文刷不出来），可以试着改小到 `1400` 或 `1280` 测试 |

### 3. 服务模式（Service Mode）装不上或安装后依然报错怎么救

实际使用中，有一小部分 Windows 电脑在点“安装服务模式”时会遇到弹窗报错、进度条转完盾牌还是灰色，或者明明绿了开 TUN 依然失败。碰到这种情况，顺着下面四条查，十有八九能直接救活：

1. **老版 Clash for Windows 遗留服务占坑**：如果你这台电脑以前装过 CFW 且卸载时没先卸它的 Service Mode，残留的 `clash-core-service` 会和新版服务打架。打开管理员 PowerShell 跑一句 `Get-Service | Where-Object { $_.Name -like "*clash*" }`，如果看到旧的残留服务，先执行 `sc.exe stop <服务名>` 和 `sc.exe delete <服务名>` 清干净，重启一次 Clash Verge Rev 再装服务模式。
2. **杀毒软件拦截了服务注册**：火绒、360 或部分企业终端安全软件会默认拦截“创建新 Windows 系统服务”的行为。点安装服务模式时留意右下角有没有安全软件弹窗被你顺手点了拒绝；如果被拦了，去安全软件的拦截日志里放行 `clash-verge-service.exe` 即可。
3. **企业域控电脑锁死了管理员权限**：如果你用的是公司配发、普通账号根本没有 UAC 提权权限的受控电脑，服务模式是装不上去的。这种情况下别硬折腾，老老实实退回“系统代理模式”，再按后面第六节教的方法给 Git、PowerShell 和 WSL2 配本地代理端口，照样能用得很顺。
4. **大版本覆盖升级后服务版本不匹配**：Clash Verge Rev 升级大版本后，偶尔会出现前端版本和旧版 `clash_verge_service` 协议对不上的情况，表现为内核一直重启或者 TUN 开关灰掉。进“设置 → 服务模式”，点 **卸载（Uninstall）** 等几秒，再点 **安装（Install）** 刷成新版服务，立马恢复。

### 4. 开启 TUN 后的 DNS 调优：为什么开了虚拟网卡国内网站反而变慢

不少朋友刚兴冲冲打开服务模式和 TUN，结果发现海外网站是快了，可打开淘宝图片慢半拍、看 B 站视频老是缓冲，或者公司内网域名直接打不开。这几乎全都是 **DNS 配置** 惹的祸。

在 TUN 模式下，你整台电脑的所有 DNS 请求都会被劫持进 Mihomo 的 DNS 引擎。如果机场原订阅里的 DNS 写得比较潦草——比如没区分国内直连解析和海外解析，或者干脆把国内域名也送去了海外 DNS 服务器解析——国内网站拿到的就是海外的 CDN 节点 IP，你人明明在国内，看视频却绕去美国拉流，能不卡吗？

搞懂下面两条原则，你就能在全局扩展配置（Merge）里轻松把 DNS 调教服帖：
- **默认坚持 `enhanced-mode: fake-ip`，但必须配全 `fake-ip-filter`**：Fake-IP 会瞬间给系统返回一个 `198.18.x.x` 的保留段假 IP，免去本地 DNS 等待时间，也能把海外域名解析推迟到远端节点执行，防泄漏能力极强。只要把局域网域名（`+.lan`、`+.local`）、时间同步服务器（`time.*.com`、`ntp.*.com`）、微软联网检测域名（`+.msftconnecttest.com`）以及少数对假 IP 过敏的游戏/内网域名放进 `fake-ip-filter`，日常几乎遇不到兼容性问题。
- **把国内直连 DNS 和节点解析 DNS 分开**：给 `default-nameserver`（用来解加密 DNS 自己域名的纯 IP）和 `proxy-server-nameserver`（用来解机场节点服务器域名的解析器）配稳妥的国内 DNS（如 `223.5.5.5`、`119.29.29.29` 或对应 DoH），同时把 `direct-nameserver` 也指定为国内加密 DNS。这样一来，命中 `DIRECT` 规则的国内大站全走离你家最近的国内运营商 CDN，访问速度和没开代理一模一样；命中代理规则的海外站点走远端解析，彻底杜绝本地 DNS 污染。只有当你遇到极其特殊的企业内网软件、加完 `fake-ip-filter` 依然死活认不出假 IP 时，才需要临时把 `enhanced-mode` 改成 `redir-host` 做兼容性退让。

## 五、进阶核心：用 Merge 与 Script 覆写彻底驯服你的订阅

用 Clash Verge Rev 最容易踩的“白干活”大坑，就是直接右键订阅卡片点“编辑文件”，在机场下发的 YAML 里手加了几条直连规则。今天改完美滋滋，明天自动更新订阅一跑，机场的新文件直接把你昨天改的东西覆盖得一干二净。

Clash Verge Rev 专门给你准备了两把无损覆写神器——**全局扩展配置（Merge）**和**全局扩展脚本（Script）**，它们位于“订阅”页面最底部（你也可以给某一张单独的订阅卡片右键绑定专属的局部扩展配置/脚本）。不管远程订阅怎么更新，每次内核加载前都会自动把你的覆写叠上去，永远不丢。

| 覆写方式 | 语法载体 | 适合干什么 | 优缺点 |
| :--- | :--- | :--- | :--- |
| **全局扩展配置（Merge）** | YAML | 在订阅顶部/底部插规则（`prepend-rules`/`append-rules`）、开 `sniffer` 嗅探、补 `dns` 字段 | 上手最简单，写几行 YAML 就生效；但没法做复杂正则筛选或动态重构策略组 |
| **全局扩展脚本（Script）** | JavaScript (`main(config)`) | 安全兜底、按正则清洗机场广告节点、动态插入策略组、根据订阅名做差异化分流 | 自由度拉满，能干几乎任何事；需要懂一点基础 JS 语法，写错括号会报错 |

### 实战案例 1：日常最省心的全局扩展配置（Merge）

在“订阅”页底部右键 **“全局扩展配置”** → 编辑，把下面这段贴进去（注意 YAML 严禁使用 Tab 键，全部用两空格缩进，中英文冒号逗号别混用）：

```yaml
prepend-rules:
  # 1. 公司内网、路由器与私有网段置顶直连，绝不误走代理
  - DOMAIN-SUFFIX,local,DIRECT
  - DOMAIN-SUFFIX,corp.example.com,DIRECT
  - IP-CIDR,10.0.0.0/8,DIRECT,no-resolve
  - IP-CIDR,172.16.0.0/12,DIRECT,no-resolve
  - IP-CIDR,192.168.0.0/16,DIRECT,no-resolve
  # 2. 大流量下载器、网盘、Steam 游戏大包下载强制直连省流量
  - PROCESS-NAME,qbittorrent.exe,DIRECT
  - PROCESS-NAME,BaiduNetdisk.exe,DIRECT
  - PROCESS-NAME,OneDrive.exe,DIRECT
  - DOMAIN-SUFFIX,steamcontent.com,DIRECT
  - DOMAIN-SUFFIX,dl.steam.clngaa.com,DIRECT

sniffer:
  enable: true
  force-dns-mapping: true
  parse-pure-ip: true
  override-destination: true
  sniff:
    HTTP:
      ports: [80, 8080-8880]
      override-destination: true
    TLS:
      ports: [443, 8443]
    QUIC:
      ports: [443, 8443]
  skip-domain:
    - "Mijia Cloud"
    - "+.push.apple.com"
```

解释两处老玩家才知道的门道：
- `IP-CIDR` 末尾一定要带 **`no-resolve`**。如果不带，任何没在前面命中域名规则的海外网址走到这里时，内核都会停下来做一次本地 DNS 解析去查它的 IP，不仅白白拖慢首屏打开速度，还可能让域名提前撞上本地 DNS 污染。
- `sniffer` 开启后，哪怕在 TUN 模式下有些软件直接拿 IP 发请求，Mihomo 也能从 TLS 握手的 SNI 里把真实域名“闻”出来重新走域名分流规则；同时把 `+.push.apple.com` 放进 `skip-domain`，防止推送长连接异常断开。

### 实战案例 2：安全加固 + 解决“小地球假断网”的全局扩展脚本（Script）

右键“订阅”页底部的 **“全局扩展脚本”** → 编辑，用下面这段标准 JS 脚本，能同时搞定三件头疼事：强制锁死局域网安全边界、自动把微软连通性探测域名放进 `fake-ip-filter` 消灭任务栏“小地球假断网”、以及自动清洗掉机场里夹带的“剩余流量/官网通知”等垃圾节点：

```javascript
function main(config, profileName) {
  // 1. 安全兜底：防止个别订阅擅自开放局域网监听
  config["allow-lan"] = false;

  // 2. 清洗机场节点列表里的“剩余流量/到期时间/官网”提示信息伪节点
  const junkRegex = /剩余|套餐|到期|重置|官网|流量|expire|traffic/i;
  if (Array.isArray(config.proxies)) {
    const removedNames = new Set();
    config.proxies = config.proxies.filter((p) => {
      if (p && junkRegex.test(p.name)) {
        removedNames.add(p.name);
        return false;
      }
      return true;
    });
    // 同步从各个策略组中剔除已删除的伪节点，防止内核报节点不存在
    if (Array.isArray(config["proxy-groups"]) && removedNames.size > 0) {
      config["proxy-groups"].forEach((g) => {
        if (Array.isArray(g.proxies)) {
          g.proxies = g.proxies.filter((name) => !removedNames.has(name));
        }
      });
    }
  }

  // 3. 补全 fake-ip-filter，根治 Windows 小地球假断网、时间同步失败与内网异常
  if (config.dns) {
    const extraFilters = [
      "+.lan",
      "+.local",
      "time.*.com",
      "time.*.gov",
      "ntp.*.com",
      "+.msftconnecttest.com",
      "+.msftncsi.com",
      "localhost.ptlogin2.qq.com"
    ];
    const current = config.dns["fake-ip-filter"] || [];
    config.dns["fake-ip-filter"] = Array.from(new Set([...current, ...extraFilters]));
  }

  return config;
}
```

写完保存后，Clash Verge Rev 会立刻做语法检查并热重载内核。如果你不小心少打了一个花括号，别慌，右键脚本卡片点 **“查看脚本输出（Console）”**，里面会直接告诉你第几行报了什么错，改完保存就恢复了。

### 实战案例 2.5：用 Script 给 AI 工具自动拆出独立策略组（免受香港节点风控）

用 ChatGPT、Claude、Gemini 或 Cursor 的朋友经常遇到一个烦心事：日常刷网页、看视频挂着香港节点最顺滑，可一开 AI 工具立马弹地区不支持，每次都要手动切去日本或美国，用完再切回香港，切两三天人就麻了。其实不用改机场原订阅，直接在全局扩展脚本里加十几行逻辑，就能自动把订阅里所有日本、美国、新加坡节点捞出来，动态拼出一个叫 `AI 专用` 的手动策略组，并把常见 AI 域名置顶指给它：

```javascript
function attachAIGroup(config) {
  if (!Array.isArray(config.proxies) || !Array.isArray(config["proxy-groups"])) {
    return config;
  }
  const aiNodes = config.proxies
    .filter((p) => p && /日本|JP|美国|US|新加坡|SG|台湾|TW/i.test(p.name))
    .filter((p) => !/香港|HK|剩余|到期|官网/i.test(p.name))
    .map((p) => p.name);

  if (aiNodes.length > 0 && !config["proxy-groups"].some((g) => g.name === "AI 专用")) {
    config["proxy-groups"].unshift({
      name: "AI 专用",
      type: "select",
      proxies: aiNodes
    });
    const aiRules = [
      "DOMAIN-SUFFIX,openai.com,AI 专用",
      "DOMAIN-SUFFIX,chatgpt.com,AI 专用",
      "DOMAIN-SUFFIX,anthropic.com,AI 专用",
      "DOMAIN-SUFFIX,claude.ai,AI 专用",
      "DOMAIN-SUFFIX,gemini.google.com,AI 专用",
      "DOMAIN-SUFFIX,cursor.sh,AI 专用"
    ];
    config.rules = [...aiRules, ...(config.rules || [])];
  }
  return config;
}
```

把上面这个函数放进全局扩展脚本，在 `main(config, profileName)` 返回前调一句 `config = attachAIGroup(config);` 就完事了。保存后切到“代理”页，顶部会多出一个 `AI 专用` 策略组，你在里面定死一个干净的美国或日本节点，以后主策略组随便切香港还是直连，AI 工具永远稳稳走它自己的专属出口，互不打架。如果你手里有两家机场，其中一家只需要套用简单直连、另一家需要复杂脚本，也不用全堆进全局覆写，直接右键某张订阅卡片，在“局部扩展配置 / 局部扩展脚本”里单独绑定就行。

### 实战案例 3：在 Clash Verge Rev 里本地合并多家机场订阅

手里有两家机场想合在一起做自动故障转移，千万别把带个人 Token 的订阅链接贴给网上的陌生“订阅转换站”！在 Clash Verge Rev 的“订阅”页点右上角 **“新建（New）”**，类型选 **Local（本地配置）**，直接利用 Mihomo 原生的 `proxy-providers` 把两家机场拉到本地合并：

```yaml
mixed-port: 7897
allow-lan: false
mode: rule
log-level: warning

proxy-providers:
  Main_Airport:
    type: http
    url: "https://你的主力机场订阅链接"
    interval: 86400
    path: ./providers/main_airport.yaml
    health-check:
      enable: true
      url: https://www.gstatic.com/generate_204
      interval: 300
  Backup_Airport:
    type: http
    url: "https://你的备用机场订阅链接"
    interval: 86400
    path: ./providers/backup_airport.yaml
    health-check:
      enable: true
      url: https://www.gstatic.com/generate_204
      interval: 300

proxy-groups:
  - name: "节点选择"
    type: select
    proxies:
      - "香港容灾"
      - "日本容灾"
      - "美国自选"
      - DIRECT
  - name: "香港容灾"
    type: fallback
    use: [Main_Airport, Backup_Airport]
    filter: "(?i)香港|HK|Hong Kong"
    url: https://www.gstatic.com/generate_204
    interval: 300
  - name: "日本容灾"
    type: fallback
    use: [Main_Airport, Backup_Airport]
    filter: "(?i)日本|JP|Japan"
    url: https://www.gstatic.com/generate_204
    interval: 300
  - name: "美国自选"
    type: select
    use: [Main_Airport, Backup_Airport]
    filter: "(?i)美国|US|United States"

rule-providers:
  private_domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/private.mrs"
    path: ./ruleset/private_domain.mrs
    interval: 86400
  cn_domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/cn.mrs"
    path: ./ruleset/cn_domain.mrs
    interval: 86400
  cn_ip:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geoip/cn.mrs"
    path: ./ruleset/cn_ip.mrs
    interval: 86400

rules:
  - RULE-SET,private_domain,DIRECT
  - RULE-SET,cn_domain,DIRECT
  - RULE-SET,cn_ip,DIRECT,no-resolve
  - MATCH,节点选择
```

激活这份本地配置后，两家机场按天自动同步节点、互不泄露链接，主力香港挂了自动切备用香港，而且下面全套 MRS 二进制规则集内存占用极低。

## 六、Windows 全场景联动：命令行、WSL2、Docker、UWP 与游戏

配好 Clash Verge Rev 本身，顺手把平时最容易卡壳的几个 Windows 场景也一次打通：

### 1. 终端命令行（PowerShell / Git / npm / pip）

- **最省心方案**：开着“服务模式 + TUN 模式”，PowerShell 里的 `git`、`npm`、`pnpm`、`pip`、`cargo`、`curl.exe` 全自动走 Clash 规则分流，国内镜像源直连、海外仓库走代理，零配置。
- **公司电脑不能开 TUN（需和企业 VPN 共存）时**：保持只开系统代理，在当前 PowerShell 窗口临时敲入环境变量（关掉窗口就自动还原，不污染系统）：
```powershell
$env:HTTP_PROXY = "http://127.0.0.1:7897"
$env:HTTPS_PROXY = "http://127.0.0.1:7897"
$env:NO_PROXY = "localhost,127.0.0.1,::1,192.168.0.0/16,10.0.0.0/8"
```
如果只想让 Git 拉 GitHub 走代理、不影响公司内网 GitLab，直接绑定单域名：
```powershell
git config --global http.https://github.com.proxy http://127.0.0.1:7897
```
（切记：日后一旦改成 TUN 模式或换了端口，记得用 `git config --global --unset http.https://github.com.proxy` 清掉这条硬编码，不然以后会一直报 `Failed to connect to 127.0.0.1`。）

再补两个前端和 Python 开发者特别容易踩的坑：
- **Node.js（npm / pnpm / yarn）与 Python（pip / uv）**：开着 TUN 模式时它们直接透明走分流，**千万不要一边开着 TUN 一边又在 `.npmrc` 或 `pip.ini` 里写死代理地址**。如果受限于公司电脑没法开 TUN，给 npm 临时加代理用 `npm config set proxy http://127.0.0.1:7897` 和 `npm config set https-proxy http://127.0.0.1:7897`，装完依赖如果发现访问公司内部私有 npm 源报错，记得立刻用 `npm config delete proxy` 和 `npm config delete https-proxy` 删干净；Python 用 `pip install --proxy http://127.0.0.1:7897 <包名>` 按次指定最干净，不留后遗症。
- **VS Code / Cursor / JetBrains IDE**：VS Code 和 Cursor 默认会自动读取 Windows 系统代理，通常开系统代理或 TUN 都能直接装插件、连模型；但如果你在 IDE 设置里手填过 `http.proxy`，换端口后就会报错 `ECONNREFUSED`，建议把 `http.proxy` 留空让它自动继承系统环境。JetBrains 全家桶（IDEA、PyCharm、WebStorm）在 `Settings → Appearance & Behavior → System Settings → HTTP Proxy` 里选 `Auto-detect proxy settings` 就能联动系统代理，开 TUN 时直接选 `No proxy` 反而最顺畅。

### 2. WSL2 与 Docker Desktop

Windows 11（22H2 及以上）开发者的终极省心姿势：在 `C:\Users\<你的用户名>\.wslconfig` 里写入：
```ini
[wsl2]
networkingMode=mirrored
dnsTunneling=true
autoProxy=true
```
然后在 PowerShell 执行 `wsl --shutdown` 重启 WSL2。镜像网络模式下，WSL2 和宿主机共享网卡与回环地址，直接就能吃到 Clash Verge Rev 的 TUN 虚拟网卡或 `127.0.0.1:7897` 系统代理，彻底告别以前为了 WSL2 不得不开高危 `Allow LAN` 的苦日子。

如果你还在用 **Windows 10（不支持 `mirrored` 镜像模式）**，WSL2 跑在独立的 NAT 虚拟网桥里，Linux 内部访问 `127.0.0.1` 指的是它自己而不是宿主机 Windows。这种情况下有两个办法：要么直接在宿主机开 Clash Verge Rev 的 **服务模式 + TUN 模式**（通常开启后 WSL2 经由宿主机转发的流量会自动落入 TUN 虚拟网卡）；要么在不方便开 TUN 时，在 WSL2 终端里通过 `ip route show | awk '/default/ {print $3}'` 拿到宿主机虚拟网关 IP，临时把 `HTTP_PROXY` 指向该 IP 的 `7897` 端口（此时需在 Clash Verge Rev 放行局域网或给防火墙仅对 `vEthernet (WSL)` 虚拟网卡放行入站规则，千万别对公用 Wi-Fi 放开）。

Docker Desktop 拉取海外镜像时，打开 `Settings → Resources → Proxies`，开启手动代理并填入 `http://127.0.0.1:7897`，同时把公司私有镜像仓库地址加进 Bypass 列表即可。如果你在 WSL2 里直接跑原生的 Docker Engine（没装 Docker Desktop），镜像拉取是守护进程 `dockerd` 干的，单在终端设环境变量不管用，需要在 `/etc/systemd/system/docker.service.d/http-proxy.conf` 里给 systemd 服务写环境变量后重载 `docker`。

### 3. UWP 微软商店、Xbox 与 OneDrive

只开系统代理时，微软商店和 Xbox 应用会因为 AppContainer 沙盒屏蔽回环地址 `127.0.0.1` 而一直转圈报错。要么直接切 **TUN 模式**（最干脆），要么点进 Clash Verge Rev 左侧“设置 → 系统设置”里的 **“UWP 工具（解除回环）”**，把 Microsoft Store、Xbox 勾选保存即可。

### 4. Steam、Discord 与 PC 游戏

玩游戏和开 Discord 语音时，**必须开启 TUN 模式**，并且挑一个支持 UDP 转发的机场节点（如果 Discord 文字能发、语音一直卡在 `RTC Connecting`，换个支持 UDP 的节点立竿见影；如果换了好几个节点还是连不上语音，进 Clash Verge Rev 左侧“连接”页搜 `discord`，看看 UDP 流量是不是被某条自定义规则误拦或者走到了不支持 UDP 的节点上）。

Steam 场景下有两个高频痛点：
- **商店和创意工坊刷不开，但下载游戏又怕烧光机场流量**：原因很简单，Steam 的商店页、社区、登录验证走海外，而国内下载游戏大包走的是 CDN 镜像。像前面 Merge 案例里写的，把 `steamcontent.com`、`dl.steam.clngaa.com` 以及 `steamserver.net` 设成 `DIRECT` 置顶，既能丝滑逛商店和工坊，下个 100GB 的 3A 大作也一兆机场流量都不扣。
- **和网易 UU、雷神等游戏加速器或国服反作弊打架**：如果你打外服网游同时开了商业游戏加速器，**千万别让 Clash Verge Rev 的 TUN 模式和游戏加速器的虚拟网卡同时开着抢路由表**！打游戏前把 Clash Verge Rev 的 TUN 关掉（或者只留系统代理给浏览器看攻略），把底层网卡让给加速器。打国服游戏遇到反作弊驱动抽风、提示网络环境异常时，直接把游戏主程序 `.exe` 加进 `PROCESS-NAME,...,DIRECT` 或干脆临时切到直连模式最稳妥。

## 七、备份容灾与“连接 / 日志”排障实战

### 1. 用本地导出或私有 WebDAV 做配置容灾

好不容易写顺了 Merge 规则、JS 覆写脚本和好几家机场订阅，最怕哪天重装系统全丢了。进 **“设置 → 备份设置”**，Clash Verge Rev 原生支持 **本地备份导出（zip）** 和 **WebDAV 云同步**。每次大改完覆写顺手导一份本地压缩包存进自己的网盘或 U 盘，或者绑一个你个人私有的 WebDAV（比如自建 NAS 或个人坚果云）。**切记绝不要用网上免费共享的公共 WebDAV 账号**，因为备份包里原样装着你的机场订阅链接！另外提醒一个多设备同步的小细节：如果你同时在公司台式机和家里笔记本上用 WebDAV 同步配置，恢复备份后会把原电脑的端口设置、覆写规则和订阅列表一并拉过来，如果你的两台电脑一台是公司内网需要绕过内网段、另一台是家里宽带，建议把公司内网的 `DIRECT` 规则直接写进同一份全局 Merge 里（在家命中不到公司内网段也没任何副作用），这样两台电脑同步完直接就能无缝通用，不用每次恢复完再挨个改设置。

### 2. 遇到网页打不开？别瞎换节点，先看这两个面板

很多新手一碰到某个网页转圈，就开始把 50 个节点从头到尾点一遍。老玩家排障只花 30 秒：

1. **打开左侧“连接（Connections）”面板**，在顶部搜索框输入打不开的域名（比如 `github.com`）或软件进程名（比如 `Cursor.exe`）：
   - 看 **规则（Rule）** 列：如果本该走代理的网站显示命中了 `DIRECT` 或 `REJECT`，不用换节点，直接去 Merge 顶部加一条置顶规则把它指给主策略组；
   - 看 **链路（Chains）** 列：如果显示走的是某个特定节点且下载速率纹丝不动，换同组另一个节点立刻就能确认是不是单节点挂了；
   - 看 **主机（Host）** 列：如果只显示纯 IP 没显示域名，检查 `sniffer` 有没有开启。
2. **打开左侧“日志（Logs）”面板**，把级别临时切到 `info`，复现一次打不开的操作，看弹出来的红/黄字报错：
   - 看到 `x509: certificate has expired` → Windows 系统时间不准，去“设置 → 时间和语言 → 立即同步”；
   - 看到 `bind: Only one usage of each socket address` → 端口被占，PowerShell 敲 `netstat -ano | findstr :7897` 揪出占用进程或换个端口；
   - 看到 `unsupported proxy type` → 机场上了极新协议，在设置里把 Mihomo 切到 Alpha 或升级 Clash Verge Rev；
   - 也可以用 PowerShell 敲一句 `curl.exe -I -x http://127.0.0.1:7897 https://www.gstatic.com/generate_204`，如果立刻返回 `204 No Content`，说明 Clash Verge Rev 和节点完全健康，问题出在浏览器装了冲突的代理扩展（比如 SwitchyOmega 还指着旧版 `7890` 端口）。
3. **配合浏览器 F12 面板三秒区分“卡 DNS、卡握手还是卡下载”**：有时候网页不是完全打不开，而是白屏转圈十秒才勉强蹦出文字。按 `F12` 打开浏览器开发者工具切到 **Network（网络）** 标签刷新一次，点开最慢的那条请求看右侧的 **Timing（时间线）**：
   - 如果时间全耗在 **DNS Lookup** 上：说明本地 DNS 解析卡住了或者 `fake-ip` 没生效，重点去查 Merge 里的 `dns` 字段和 `default-nameserver`；
   - 如果卡在 **Initial connection / SSL**（TCP 或 TLS 握手阶段）：大概率是当前节点的跨境链路拥堵、TLS 握手被干扰，或者目标站开启了 HTTP/3（QUIC）但节点 UDP 转发拉胯，换个节点或在 Chrome 地址栏 `chrome://flags` 里临时测试关闭 QUIC 往往立竿见影；
   - 如果握手很快、卡在 **Waiting for server response（TTFB）** 或 **Content Download**：说明链路本身是通的，纯粹是出口节点晚高峰带宽挤爆了，或者目标网站本身限速，直接换一个人少的地区节点即可。

更多系统级疑难杂症可以配合 [机场连接失败排查指南](/guides/airport-connection-failure-troubleshooting/) 逐项核验。

### 3. Clash Verge Rev 高频故障排查全景表（按真实症状速查）

把平时大家问得最多、最容易让人抓狂的九类典型症状做成一张速查表，以后出问题不用到处翻论坛，直接对号入座：

| 你遇到的真实症状 | 背后大概率的原因 | 一步步怎么查、怎么修 |
| :--- | :--- | :--- |
| **双击桌面图标后窗口全白、闪退或报错缺少组件** | 精简版 Windows 10 缺少系统级 WebView2 运行时，或便携版解压在无写入权限的系统盘目录 | 去微软官网补装 Microsoft Edge WebView2 Runtime；便携版请移至 `D:\Tools\ClashVerge` 这类无中文可写目录 |
| **订阅导入成功了，但“代理”页空空如也或没节点** | 1. 导入后忘了左键点击卡片激活；2. 机场按 UA 下发，未识别默认 UA 隐藏了新协议节点 | 回到“订阅”页点一下卡片使其高亮选中；若节点数明显偏少，右键卡片编辑信息把 `User-Agent` 改为 `clash.meta` 或 `mihomo` 后重新刷新 |
| **刚装好能用，过十分钟突然全红超时、日志报找不到内核** | Windows Defender、火绒或 360 启发式引擎把 `verge-mihomo.exe` 当成可疑代理工具静默隔离了 | 去 Windows 安全中心“保护历史记录”还原该文件，然后把安装目录和 `%APPDATA%\io.github.clash-verge-rev.clash-verge-rev` 加入排除项 |
| **点开 TUN 开关，过两秒自动弹回关闭** | 未安装或未激活 Service Mode 服务模式，或者卸载旧版 CFW 时残留了冲突服务 | 在“设置 → 系统设置”安装并激活绿色盾牌的服务模式；若装过 CFW，先用管理员 PowerShell 清理残留 `clash` 服务 |
| **浏览器打不开任何网页，提示 `ERR_CONNECTION_REFUSED`** | 1. 强杀进程导致 Windows 系统代理残留；2. 浏览器装了 SwitchyOmega 等插件仍指向旧端口（如 `7890`） | 代理已关时去 Windows“设置 → 网络和 Internet → 代理”手动关闭代理；代理开着时检查浏览器扩展端口是否和当前混合端口（默认 `7897`）一致 |
| **电脑明明能正常上网，但任务栏网络图标变成“小地球”，微软商店报断网** | 开启 TUN 和 Fake-IP 后，微软联网探测域名被劫持或 UWP 沙盒拦了回环地址 | 把 `+.msftconnecttest.com` 和 `+.msftncsi.com` 加入覆写里的 `fake-ip-filter`；若仅用系统代理，用内置“UWP 工具”放行微软商店 |
| **笔记本合盖休眠再打开，或者换了个 Wi-Fi 后全网断流** | 休眠导致旧 TCP 句柄僵死，或 TUN 未开启自动检测接口 | 在 Clash Verge Rev 设置里确认 TUN 的 `Auto Detect Interface` 已勾选；休眠唤醒后在托盘右键点一次“重启内核”或关闭重开 TUN 即可恢复 |
| **一开 Clash Verge Rev，公司内网 OA、打印机或企业 VPN 就失联** | TUN 虚拟网卡与企业 VPN 抢夺默认路由表，或 `Strict Route` 拦住了局域网段 | 与企业 VPN 共存时关掉 TUN 改用系统代理，并把公司内网域名/IP 段加入系统代理绕过列表；仅用内网打印机时在 Merge 顶部加私网段 `DIRECT` 并按需关闭 `Strict Route` |
| **覆写脚本保存后整个内核罢工，节点全灰** | Merge YAML 混用了 Tab 键/中文标点，或 JS 脚本有语法错误/删光了某个策略组里的全部节点 | 右键全局扩展脚本点“查看脚本输出”看具体报错行；或先临时右键禁用自定义覆写确认是否立刻恢复，再逐行修正语法 |

## 八、Clash Verge Rev 升级坑点、局限与安全清单

客观说，Clash Verge Rev 也不是万能的：它专注服务 Clash/Mihomo 生态，如果你手里全是裸的 V2Ray Base64 单节点链接、不想折腾 YAML，直接用 [V2RayN 机场使用教程](/guides/v2rayn-airport-tutorial/) 里的 V2RayN 会更顺手；如果你的电脑被公司 IT 彻底锁死了安装系统服务的权限，开启 TUN 就只能退回“每次右键以管理员身份运行主程序”。想对比全平台其他客户端可以逛一下 [客户端中心](/clients/)。

最后收尾记住四条维护铁律，能保你用上一年不出幺蛾子：
1. **覆盖升级大版本前先彻底退出**：先右键系统托盘点“退出”再跑新安装包。升级完如果发现 TUN 开关弹回或者提示服务版本不匹配，去“设置 → 服务模式”点卸载再重新安装一次，十秒钟满血复活。
2. **绝不乱贴来历不明的混淆 JS 覆写脚本**：全局扩展脚本能直接改写你的全部流量去向和 DNS 解析器。网上那些经过压缩混淆、一眼看不懂在干嘛的“一键解锁神脚本”千万别往里贴，自己写或只用逻辑透明的精简脚本。
3. **升级只认官方仓库**：只从 `clash-verge-rev/clash-verge-rev` 官方 Releases 或客户端内置指向官方仓库的更新入口升级，别信陌生弹窗和网盘搬运包。
4. **切忌与其他代理工具双开**：装完 Clash Verge Rev 如果电脑里还留着旧版 Clash for Windows 或 V2RayN，千万别同时开着抢系统代理和 WinTUN 虚拟网卡；如果刚从旧版 CFW 迁过来，务必先照着 [Clash for Windows 迁移指南](/guides/clash-for-windows-compatibility-guide/) 把旧服务清彻底。
