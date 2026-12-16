---
title: "V2RayN机场使用教程：Xray/sing-box 多内核切换、订阅更新与路由分流配置"
description: "Windows 平台 V2RayN（2026–2027 新版）全流程使用手册，涵盖官方完整版下载校验、多内核（Xray-core/sing-box/Mihomo）切换策略、机场订阅批量更新、精细路由分流规则以及 TUN 虚拟网卡配置。"
slug: "v2rayn-airport-tutorial"
category: "windows"
categoryLabel: "Windows客户端"
primaryKeyword: "V2RayN机场"
secondaryKeywords: ["V2RayN使用教程", "V2RayN多内核切换", "Xray-core配置", "sing-box内核", "V2RayN路由分流", "V2RayN Tun模式"]
archiveCode: "ART-030"
publishedAt: "2026-12-16"
updatedAt: "2026-12-16"
answerFirst: "V2RayN 是 Windows 平台功能最全面、工程自由度最高的开源多内核代理客户端，同时原生支持 Xray-core、sing-box 与 Mihomo 内核。使用 V2RayN 接入机场的标准路径为：仅从 2dust/v2rayN 官方 GitHub Releases 下载含内核的完整压缩包 -> 解压至无中文可写目录 -> 添加机场通用 Base64/sing-box 订阅并更新 -> 在“核心类型设置”中按节点协议匹配 Xray 或 sing-box 内核 -> 选择“绕过大陆”或自定义路由规则集 -> 按需启用系统代理或管理员权限 TUN 模式。"
featured: false
relatedSlugs: ["windows-airport-clients-guide", "clash-verge-complete-tutorial", "clash-meta-tutorial", "clash-airport-guide"]
howToSteps:
  - name: "从官方仓库获取 V2RayN 完整发行包"
    text: "前往 2dust/v2rayN 官方 GitHub Releases 下载对应架构的 v2rayN-windows-64-SelfContained.zip（自带运行时与常用内核）并校验 SHA-256。"
  - name: "规范解压路径并核对基础端口"
    text: "将压缩包解压至无中文、无空格且具备写入权限的独立目录（如 D:\\Tools\\v2rayN），启动后核对本地 SOCKS/HTTP 混合监听端口。"
  - name: "添加机场订阅分组并拉取节点"
    text: "打开“订阅分组 -> 订阅分组设置”，新建分组并粘贴机场通用订阅链接，支持配置自动更新间隔与按需走代理更新，随后执行更新订阅。"
  - name: "按协议类型配置多内核调度"
    text: "进入“设置 -> 核心类型设置”，为 VLESS/VMess/Trojan 默认指定 Xray-core，为 Hysteria2/TUIC/WireGuard 指定 sing-box，实现按协议自动调度。"
  - name: "配置路由分流规则与 Geo 文件更新"
    text: "在“设置 -> 路由设置”中启用绕过大陆规则集，补充自定义直连或代理域名，并定期通过内置检查更新同步 geosite.dat 与 geoip.dat。"
  - name: "按场景选择系统代理或 TUN 模式"
    text: "常规浏览器上网将底部系统代理设为“自动配置系统代理”；需要代理终端、游戏或全系统 UDP 时，以管理员身份运行 V2RayN 并开启“启用 Tun”。"
faqs:
  - question: "V2RayN 下载页面有 SelfContained、Desktop 和普通版，应该下哪一个？"
    answer: "普通用户优先下载文件名含 SelfContained 且体积略大的版本（例如 v2rayN-windows-64-SelfContained.zip），它内置了所需的 .NET 运行时以及常用核心文件，解压即可运行；如果本机已安装对应版本的 .NET 8/9 Desktop Runtime，也可选择更精简的普通发行包。"
  - question: "为什么导入机场订阅后，Hysteria2 或 TUIC 节点在 V2RayN 里无法连通？"
    answer: "Xray-core 对部分 QUIC 协议（如 Hysteria2、TUIC）并非主力实现。在 V2RayN 中只需进入“设置 -> 核心类型设置”，确保 Hysteria2 与 TUIC 对应的核心类型设置为 sing_box，并确保已下载最新版 sing-box 核心即可正常连接。"
  - question: "V2RayN 可以直接导入 Clash 的 YAML 订阅吗？"
    answer: "新版 V2RayN 支持识别并解析常见的 Clash YAML 节点列表，但不会完整照搬 Clash 的复杂策略组与覆写脚本。如果你希望完整保留机场下发的 Clash 策略组与分流规则，建议直接使用 Clash Verge Rev；如果机场同时提供通用 Base64/V2Ray 订阅，在 V2RayN 中使用通用订阅通常更干净。"
  - question: "为什么 V2RayN 开启 Tun 模式时提示权限不足或无法启动？"
    answer: "V2RayN 的 Tun 模式底层依赖 sing-box 创建 WinTUN 虚拟网卡并写入系统路由表，必须具备管理员权限。请彻底退出后右键 v2rayN.exe 选择“以管理员身份运行”，或在“设置 -> 参数设置”中合理配置提权启动后再开启 Tun 开关。"
sources:
  - "https://github.com/2dust/v2rayN"
  - "https://github.com/XTLS/Xray-core"
  - "https://github.com/SagerNet/sing-box"
---

很多从早年一路折腾过来的 Windows 用户，对 **V2RayN** 的感情都很深——它不像某些花里胡哨的客户端那么吃内存，也不依赖 WebView2，双击打开就是一张干脆利落的节点列表，按一下 `Ctrl+R` 几十个节点的真连接延迟一目了然。如果你手里同时捏着两三家机场订阅、外加一两台自己搭的海外纯净落地服务器，想把所有节点放在一个窗口里批量测试、去重筛选、按协议自动切内核，**V2RayN** 依然是 Windows 平台上最趁手的工程利器。

不过我也必须先帮你把印象刷新一下：2026–2027 年的新版 V2RayN（7.x 及后续迭代版本），早就不是早年那个只能跑单一 V2Ray-core 的老古董了。它现在是一套**原生多内核统一调度平台**，一个壳子下面同时管着 **Xray-core、sing-box 和 Mihomo** 三套核心，你点 VLESS Reality 它自动唤起 Xray，点 Hysteria2 它自动切 sing-box，点开启 TUN 它底层无缝交给 sing-box 接管全系统三层网卡，几乎没有协议死角。

如果你想先把 Windows 上几款主流客户端的定位横向比一遍，可以先翻一眼 [Windows 机场客户端指南](/guides/windows-airport-clients-guide/) 和 [客户端中心](/clients/)；想深入搞懂 VLESS Reality、Hysteria2 这些协议的底层门道，可以配合 [代理协议专题](/protocols/) 一起看。这篇咱们就按老朋友远程桌面手把手教学的节奏，从官方仓库挑包防钓鱼、杀毒软件误报放行、多内核自动调度，一路讲到路由分流规则、Xray/sing-box 分层 DNS、系统代理 vs TUN 虚拟网卡深度对比、前置代理链式转发、命令行/WSL2/Docker/UWP/Steam 游戏联动，以及常见报错逐条排查，一次性带你把 V2RayN 配得服服帖帖。

## 一、下载防钓鱼、挑对发行包与杀毒软件误报放行

V2RayN 在国内的知名度太高了，高到搜索引擎里搜“V2RayN 下载”，前排广告位和仿冒中文站几乎成了木马集散地。第一步如果踩了野鸡下载站的坑，后面配得再漂亮也是给黑产打工。

### 1. 认准唯一官方仓库，挑对 Releases 里的压缩包

唯一官方开源仓库：`github.com/2dust/v2rayN`。点击右侧 **Releases** 下载。记住：作者从未运营过任何带广告、要你下“高速下载器”或扫码关注公众号领提取码的中文官网，凡是 `v2rayn-cn.com`、`v2rayndownload.net` 这类域名一律直接关掉。

打开 Releases 资产列表，里面七八个压缩包看着容易犯迷糊，按你自己的电脑环境直接对号入座就行：

| 官方文件名特征 | 包含内容与特点 | 怎么挑 / 避坑提醒 |
| :--- | :--- | :--- |
| `v2rayN-windows-64-SelfContained.zip` | 64 位主体 + 内置 .NET 运行时 + 常用代理核心 | **95% 普通 Intel / AMD 电脑（Win10/Win11）闭眼首选**！解压双击直接跑，不用自己折腾装 .NET 运行库 |
| `v2rayN-windows-64.zip` | 仅包含主程序与常用核心（不含 .NET 运行时） | 体积更小，适合本机已经装好对应版本 .NET 8/9 Desktop Runtime 的开发者；没装的话双击会弹窗提示缺运行时 |
| `v2rayN-windows-arm64-SelfContained.zip` | 原生 Windows ARM64 完整包 | **骁龙 X 系列等 ARM64 笔记本必选**！千万别图省事下 64 位 x86 版，开了 TUN 会卡在虚拟网卡驱动转译上 |

下完压缩包别急着直接解压运行，先打开 PowerShell 核对一下 SHA-256 哈希值，和 Releases 页面里公布的校验值对上头尾几位，确保文件没在下载链路里被动手脚：

```powershell
Get-FileHash -Path "$env:USERPROFILE\Downloads\v2rayN-windows-64-SelfContained.zip" -Algorithm SHA256
```

### 2. 解压路径死规矩与 `guiConfigs` 数据目录

V2RayN 是绿色便携软件，**千万不要解压到 `C:\Program Files`、`C:\Program Files (x86)` 或者带中文、带空格的桌面路径里**！因为 Windows 对系统盘程序目录有 UAC 写入保护，普通权限下运行 V2RayN 时，它要往同级目录里写 `guiConfigs` 配置、更新 `geosite.dat` 和拉取新版 `xray.exe`/`sing-box.exe`，放进受保护目录会直接报权限拒绝。

最稳妥的做法是建一个干净的独立英文目录，比如 `D:\Tools\v2rayN`，把整个压缩包解压进去。以后你所有的订阅分组、自定义路由规则、DNS 设置都老老实实躺在 `D:\Tools\v2rayN\guiConfigs` 里，换电脑或者跨大版本覆盖升级前，先彻底退出软件、把 `guiConfigs` 整个拷走备份，一丁点配置都不会丢。

### 3. 杀毒软件误报放行与 Windows 防火墙弹窗

很多新手解压完高高兴兴双击 `v2rayN.exe`，刚选好节点一点连接，底部日志就红字报错“找不到 `xray.exe` 或 `sing-box.exe`”。这十有八九是 Windows Defender、火绒或 360 的启发式引擎把 Go 语言编译的代理核心当成了可疑程序，一声不吭给隔离了。

**绝不要图省事关掉整个 Windows Defender 实时保护**。确认你下的是官方 Releases 且对过 SHA-256 后，按下面两步精准放行：
1. 打开“Windows 安全中心 → 病毒和威胁防护 → 保护历史记录”，把刚被拦的 `xray.exe`、`sing-box.exe` 或 `v2rayN.exe` 核对路径后选择“还原”；接着进“病毒和威胁防护设置 → 管理设置 → 排除项 → 添加文件夹”，直接把 `D:\Tools\v2rayN` 放进去即可。火绒或 360 用户同理，只把这一个目录加进信任区。
2. 首次启动核心时 Windows 防火墙弹出“专用网络 / 公用网络”权限确认框，**如果只是这台电脑自己上网，直接点取消或者只勾“专用网络”**。防火墙默认不拦你往外连，这个框管的是别人从局域网连进你电脑的入站权限；在咖啡馆、酒店、机场 Wi-Fi 下千万别顺手把“公用网络”勾上。

## 二、多内核架构拆解：Xray-core、sing-box 与 Mihomo 怎么各司其职

刚上手新版 V2RayN，最值得先花两分钟理顺的就是它的 **多内核调度**。很多新手导入机场订阅后，发现 VLESS 节点能连，Hysteria2 和 TUIC 节点却死活连不上，八成就是内核映射没配对。

| 底层内核 | 最擅长的协议与能力 | 路由与 TUN 表现 | 在 V2RayN 中的最佳分工 |
| :--- | :--- | :--- | :--- |
| **Xray-core** | VLESS（XTLS-Vision / Reality）、VMess、Trojan、Shadowsocks | 内存占用极低、协议实现严谨、系统代理模式稳如老狗 | 作为 **VLESS / VMess / Trojan** 节点的默认主力内核 |
| **sing-box** | Hysteria2、TUIC v5、AnyTLS、WireGuard、Shadowsocks-2022、VLESS | 原生 WinTUN 虚拟网卡接管能力极强，原生支持二进制 `.srs` 规则集 | 作为 **Hysteria2 / TUIC / WireGuard** 节点内核，以及全局 **TUN 模式**的底层引擎 |
| **Mihomo** | Clash 全系协议与完整 YAML 策略组配置 | 直接加载 Clash/Mihomo 配置文件 | 仅在你手里有现成的 Clash 原生 YAML 配置想直接跑时按需选用 |

把三套引擎摆到各自最擅长的位置，打开 V2RayN 顶部菜单做三项开局校准：

1. **配置核心类型自动映射**：点顶部 **“设置 → 核心类型设置”**：
   - `VLESS`、`VMess`、`Trojan`、`Shadowsocks` → 保持默认的 `Xray`（如果你偏好全部协议统一跑同一套内核，也可以全设为 `sing_box`，两者都很稳）；
   - `Hysteria2`、`TUIC`、`WireGuard` → **务必明确设为 `sing_box`**。配完之后，你在主列表里随便双击切节点，V2RayN 会根据节点协议在后台无缝切换对应内核，完全不用手动操心。
2. **检查核心与规则库完整性**：点顶部 **“检查更新”**，顺手点一下检查 `Xray`、`sing-box` 核心以及 `Geo files`（`geosite.dat`、`geoip.dat` 和 sing-box 规则集），确保都是最新稳定版。
3. **核对本地监听端口与安全底线**：点 **“设置 → 参数设置 → v2rayN 设置 / 核心基础设置”**：
   - 记住本地混合监听端口（新版 V2RayN 默认为 **`10808`**，同时支持 SOCKS5 和 HTTP 协议——注意它和 Clash 的 `7890`/`7897` 不一样，后面配命令行和 IDE 要用到这个数；如果被本机其他程序占了，改成 `11808` 这类高位端口即可）；
   - **允许来自局域网的连接**：**日常务必保持关闭**，只监听 `127.0.0.1` 缩小暴露面；只有在家里的信任 Wi-Fi 下要给手机或 Switch 共享代理时才临时勾上，用完立马关掉；
   - **跳过证书验证（`allowInsecure`）**：**默认务必关闭**！全局打开它会放弃 TLS 证书校验，把中间人攻击的门敞开，只有临时排查自己搭的测试自签证书节点时才单独在节点里试一下；
   - **开启流量统计**：建议勾上，主界面能直观看到实时上下行速率和每个节点跑了多少流量，核对机场计费特别方便；
   - **日志级别**：平时保持 `warning` 减少磁盘写入，遇到节点连不上再临时切 `info` 看握手详情；
   - **多路复用（Mux）**：**默认保持关闭！** 很多老教程喜欢教人勾上 Mux 以为能提速，但对于 VLESS（XTLS-Vision / Reality）、Hysteria2 和 TUIC 这类现代协议，强行开启 Mux 不仅不会加速，反而会破坏 XTLS 流控或导致连接直接报错断流。

把这几个最容易让新手拿不准的核心参数收进一张速查表，初次配置照着核对一遍就行：

| 设置位置 | 参数名称 | 推荐设定 | 为什么这么设 / 乱改的后果 |
| :--- | :--- | :--- | :--- |
| **核心基础设置** | 开启流量统计 | 开启 | 实时监控上下行速率与节点流量消耗，方便发现偷跑流量的后台程序 |
| **核心基础设置** | 日志级别 | `warning`（排障切 `info`） | 平时省磁盘 IO；节点连不上时切 `info` 能一眼看到握手或证书报错 |
| **核心基础设置** | 跳过证书验证（`allowInsecure`） | **关闭** | 开启等于放弃 TLS 证书校验，存在中间人劫持风险 |
| **核心基础设置** | 开启 Mux 多路复用 | **关闭** | 与 VLESS Vision/Reality 及 QUIC 协议冲突，乱开易断流 |
| **v2rayN 设置** | 本地混合监听端口 | `10808`（冲突再改） | 同时承接 HTTP 与 SOCKS5，记牢此端口方便后续终端与 IDE 对接 |
| **v2rayN 设置** | 允许来自局域网的连接 | **关闭** | 仅监听 `127.0.0.1`，防止同 Wi-Fi 下其他设备蹭网或探测端口 |

## 三、导入机场订阅、分组管理与节点精细清洗

底座调稳，开始把机场节点请进来。

### 1. 订阅格式怎么挑：通用 Base64 / sing-box vs Clash YAML

去机场后台复制订阅链接时，通常会看到“Clash 订阅”“V2Ray / 通用订阅（Base64）”“sing-box 订阅”几个按钮。**在 V2RayN 里，优先复制 V2Ray 通用订阅（Base64）或 sing-box 订阅链接**。虽然新版 V2RayN 也能解析 Clash YAML 里的节点，但它只捞里面的服务器参数，**不会继承 Clash 的策略组和覆写脚本**，反而容易把机场自带的提示节点一并塞进来。如果你特别依赖机场下发的多级策略组（比如自动切地区组、流媒体组），那更适合直接用 [Clash Verge 完整教程](/guides/clash-verge-complete-tutorial/) 里的 Clash Verge Rev。

### 2. 建立多机场订阅分组与自动更新

点顶部菜单 **“订阅分组 → 订阅分组设置”**，点 **“添加”**：
- **别名**：起个一眼能认出来的名字（比如“主力机场”“备用机场”）。V2RayN 的分组标签页特别清爽，你有几家机场就建几个标签，互不串门；
- **可选地址（url）**：粘贴 HTTPS 订阅链接；
- **自动更新间隔（分钟）**：推荐填 `1440`（每 24 小时自动更新一次）或 `720`。别设太密，免得频繁刷接口撞上机场风控；
- **过滤关键词（Filter）**：这里可以顺手把机场夹带的垃圾提示节点洗掉，或者按需要只保留特定地区关键词；
- **User-Agent**：一般留空即可，如果发现拉取回来的节点缺了 Hysteria2 或 Reality，检查机场后台有没有要求填特定 UA。

点确定回到主界面，点顶部 **“订阅分组 → 更新当前订阅（不通过代理）”**（如果你家宽带直连订阅域名超时，等以后有了可用节点就可以改点“通过代理更新”）。几秒钟后，整排节点就会整齐列出来。

除了拉取整套机场订阅，平时朋友分享给你一条单独的自建节点链接（比如 `vless://...`、`hy2://...`、`trojan://...`），在 V2RayN 里导入也极其顺手：复制链接后切到 V2RayN 主窗口直接按 **`Ctrl+V`** 就自动识别进来了；如果对方发的是手机端二维码截图，点顶部 **“服务器 → 扫描屏幕上的二维码”** 同样一秒收录。导入完如果不放心机场节点里有没有暗藏不安全参数，可以全选节点右键做批量检查，确保敏感节点没有被悄悄勾上跳过证书验证。

### 3. 别被 TCP Ping 骗了：用“真连接延迟”与去重筛出好节点

节点全拉下来后，新手最容易犯的错是右键点“测试服务器 Tcping”然后盯着数字最小的用。**TCP Ping 只测到服务器端口的 TCP 三次握手，哪怕节点密码错了、协议挂了、出口被墙了，TCP Ping 照样可能给你返回一个漂亮的 `35ms`！**

老玩家筛选节点永远只用两招：
1. 在节点列表里按 `Ctrl+A` 全选，然后直接按快捷键 **`Ctrl+R`（测试服务器真连接延迟）**。它会真正跑完完整的加密握手，并通过代理去请求测试地址（如 `gstatic.com/generate_204`），只有实打实能通外网的节点才会给出毫秒数，挂掉的节点会直接标 `-1`。
2. 测完点击顶部“测试结果”表头排序，把能通的节点排前面；右键菜单顺手点一下 **“移除重复服务器”**，把多家订阅里重复的节点清掉。选节点时同样别光盯着最低延迟——低延迟节点晚高峰往往全员扎堆挤爆带宽，看视频卡顿或下载慢时，果断挑一个延迟 `100ms` 左右但人少的节点，体验反而丝滑得多。同时瞄一眼节点名字里有没有 `x2`、`x3`、`x5` 倍率标签，别挂着高倍率专线去下几十 GB 的大文件。
3. **养成“按场景挑地区 + 建收藏分组”的习惯**：很多朋友一遇到 AI 平台提示地区不可用或者流媒体版权受限，就以为是 V2RayN 坏了。其实问题出在节点出口地区——香港节点日常刷网页、拉代码延迟最低，但绝大多数主流 AI 平台和部分流媒体屏蔽了香港出口。在 V2RayN 里，你可以把平时实测最稳的一两个香港节点、一两个日本/美国干净节点直接复制一份（或移入）一个自己建的“常用精选”分组标签里，双击别名顺手标上 `[日常香港]`、`[AI专用美西]`、`[备用日本]`。以后不用每次在两百个机场节点里翻箱倒柜，点进“常用精选”一秒切完，顺手极了。

## 四、路由分流实战：把 Xray 与 sing-box 规则配得滴水不漏

这是新手用 V2RayN **最容易忽略、也是踩坑最多的一步**。Clash 订阅自带了几万行规则，导进去默认就是国内外分流；而 V2RayN 导入的通用订阅里**只有节点、没有任何分流规则**！如果你不配路由就直接开代理，百度、淘宝、B 站、微信传文件全都会绕去海外节点，既慢又白烧机场流量。

### 1. 启用高级路由与内置“绕过大陆”规则集

1. 点顶部菜单 **“设置 → 路由设置”**，勾上 **“启用高级路由功能”**。
2. 在规则集列表里，找到 **“V4-绕过大陆（Bypass Mainland）”**，选中它并点“设为活动路由规则集”。这套内置规则集已经帮你打包好了 `geosite:cn`（国内域名）、`geoip:cn`（国内 IP）和 `geosite:private` / `geoip:private`（局域网私有地址），国内与局域网直连、海外自动走代理。
3. 核对 **域名策略（`domainStrategy`）**：日常强烈推荐设为 **`IPIfNonMatch`**。它的逻辑最聪明——先把域名跟域名规则库比一遍，命中了立刻放行或走代理；只有没命中任何域名规则的冷门站点，才去查一次 IP 比对 `geoip:cn`。如果设成 `AsIs`，纯域名请求压根不查 IP 规则，容易漏掉没收进 `geosite:cn` 的小众国内站；如果设成 `IPOnDemand`，每条请求动不动先做本地 DNS 解析，又会拖慢首屏响应。

### 2. 手把手添加最实用的自定义分流规则

双击刚刚激活的“绕过大陆”规则集进入编辑页，你可以像搭积木一样添加自己的置顶规则（记住规则也是**从上到下首次命中生效**）：

- **公司内网、局域网与大流量下载器强制直连（`outboundTag: direct`）**：
  - 点“添加规则”，出站标签选 **`direct`**；
  - 域名（`domain`）填：`domain:corp.example.com`、`domain:steamcontent.com`、`domain:dl.steam.clngaa.com`、`geosite:private`；
  - IP 填：`10.0.0.0/8`、`172.16.0.0/12`、`192.168.0.0/16`；
  - 如果开启了 TUN 模式（底层为 sing-box），还可以在 `process` 里填上 `qbittorrent.exe`、`BaiduNetdisk.exe`、`OneDrive.exe`，把吃流量大户彻底锁死在直连通道。
  - 加完用左侧上下箭头把它**置顶到最上方**。
- **特定海外域名或 AI 平台强制走代理（`outboundTag: proxy`）**：
  - 点“添加规则”，出站标签选 **`proxy`**；
  - 域名填：`domain:openai.com`、`domain:chatgpt.com`、`domain:anthropic.com`、`domain:claude.ai`、`domain:github.com`；
  - 把它排在 `geosite:cn` 直连规则**之前**，防止某些双语或带国内 CDN 的站点被误判直连。
- **按需屏蔽代理侧 UDP 443（QUIC）解决视频卡顿（`outboundTag: block`）**：
  - 如果你用的机场节点 UDP 转发很差，导致 Chrome 刷 YouTube 老是转圈，可以加一条规则：`outboundTag` 选 `block`，`network` 选 `udp`，`port` 填 `443`，放于国内直连规则**之后**（这样只拦海外 QUIC，强迫浏览器瞬间回退到稳健的 TCP TLS，不影响国内网站）。如果节点 UDP 本身很顺畅，这条就别加。
- **慎用全网激进广告拦截规则**：很多新手喜欢随手加一条 `geosite:category-ads-all` 指向 `block`，结果没过两天发现某些国内购物返利跳转打不开、软件内置检查更新报错、或者 App 验证码刷不出来。浏览器去广告交给 uBlock Origin 这类专业浏览器扩展更精准、误杀率低得多，路由层只按需拦截确切已知的追踪域就行。

如果你懒得在图形界面里一条条手敲，V2RayN 的路由规则集支持直接 **导入/导出 JSON 规则片段**（在“路由设置 → 双击规则集 → 导入规则”里粘贴即可）。下面是一段整理好的高优先级自定义规则示例，涵盖内网直连、Steam 游戏大包直连、常见 AI 平台强制代理，你可以直接按需增删域名后导入并拖到 `geosite:cn` 上方：

```json
[
  {
    "type": "field",
    "outboundTag": "direct",
    "domain": [
      "geosite:private",
      "domain:corp.example.com",
      "domain:steamcontent.com",
      "domain:dl.steam.clngaa.com"
    ]
  },
  {
    "type": "field",
    "outboundTag": "direct",
    "ip": [
      "geoip:private",
      "10.0.0.0/8",
      "172.16.0.0/12",
      "192.168.0.0/16"
    ]
  },
  {
    "type": "field",
    "outboundTag": "proxy",
    "domain": [
      "domain:openai.com",
      "domain:chatgpt.com",
      "domain:anthropic.com",
      "domain:claude.ai",
      "domain:gemini.google.com",
      "domain:github.com"
    ]
  }
]
```

调顺之后，点规则集界面的 **“导出规则”** 存成 JSON 文件，以后换电脑或者给家里台式机同步，一键导入就能原样复现，省得再手敲一遍。

### 3. Xray DNS 与 sing-box DNS 分层调优（防国内变慢与 DNS 泄漏）

点顶部 **“设置 → DNS 设置”**，你会发现 V2RayN 贴心地把 **Xray DNS 设置** 和 **sing-box DNS 设置** 分成了两个独立标签页：
- **平时只用系统代理（默认走 Xray）**：浏览器直接把域名交给本地 `10808` 端口，海外域名由远端节点去解析，天然几乎不发生本地 DNS 泄漏。在 Xray DNS 页保持规范配置——国内 `geosite:cn` 走阿里/腾讯 DoH（如 `https://223.5.5.5/dns-query`），其余走海外 DoH（如 `https://1.1.1.1/dns-query`）——就能确保国内网站拿到离你家最近的本地 CDN。
- **开启 TUN 模式（底层全交给 sing-box 接管）**：这时整台电脑的所有 DNS 请求都会灌进 sing-box DNS 引擎！一定要点开 **sing-box DNS 设置** 确认：国内域名规则（`geosite:cn`、`geosite:private`）明确指向国内低延迟 DNS，海外域名指向通过代理出站的远程加密 DNS，同时给局域网和微软联网检测域名（`msftconnecttest.com`、`msftncsi.com`）留好直连解析。一旦这里没分好层，开 TUN 后就会出现“国内淘宝图片加载慢半拍”或者“任务栏变小地球假断网”。

配完之后，记得每个月顺手点一次顶部 **“检查更新 → 检查更新 Geo files”**，让 `geosite.dat`、`geoip.dat` 和 `.srs` 规则集保持新鲜，避免国内运营商新分配的 IP 段被误判绕去海外。

### 4. 三十秒自测：怎么确认你的分流与 DNS 真的没绕路、没泄漏

配完路由和 DNS，别凭感觉盲猜，花半分钟跑完下面三步验明正身：
1. **盯一眼底部日志看真实出站**：把 V2RayN 日志级别临时切到 `info`，浏览器里分别刷新一个国内视频站（如 B 站）和一个海外网站（如 GitHub）。看底部刷出来的日志行：国内站末尾应该明明白白标着 `direct`，海外站标着 `proxy`。如果国内站标成了 `proxy`，回头检查“高级路由功能”是不是没勾或者忘了点“设为活动路由规则集”。
2. **关掉浏览器自带的“安全 DNS（DoH）”防止绕过分流**：在开启 TUN 模式时，Chrome 和 Edge 默认自带的“使用安全 DNS”有时会把 DNS 请求直接加密发给浏览器指定的解析器，绕开 sing-box 的 DNS 分流，导致国内网站解析到慢速节点。去浏览器设置里搜索“安全 DNS”将其关闭，把加密 DoH 的活统一交给 V2RayN 里的 Xray/sing-box 来管，分流准确率立马上去。
3. **跑一遍 DNS 泄漏检测**：浏览器打开常规的 DNS 泄漏检测页（如 `browserleaks.com/dns` 或 `ipleak.net`），看列出来的出口 DNS 服务器列表。正常情况下里面只应该出现你当前代理节点所在地区或你配置的海外加密 DNS，不应该夹杂你本地宽带运营商的国内 DNS 地址。如果混进了本地运营商 DNS，回头核查 sing-box DNS 设置里的远程解析器是否走代理出站。

## 五、系统代理 vs TUN 虚拟网卡深度对比（V2RayN 实操细节）

看 V2RayN 主界面最底部的状态栏，左边是 **“系统代理”** 下拉框，旁边是 **“启用 Tun”** 开关。这两个开关的关系和边界，一定要摸透：

### 1. 系统代理的三个选项别选晕了

- **自动配置系统代理**：日常只刷 Chrome/Edge、用桌面软件时的首选。选中后 V2RayN 会自动把 `127.0.0.1:10808` 写进 Windows 注册表代理项，并附带局域网绕过列表（如果有公司内网域名不想走代理，进“设置 → 参数设置 → 系统代理高级设置”里的“不代理的协议与地址”追加进去，比如 `*.corp.local`）。正常退出 V2RayN 时会自动帮你清空恢复直连。
- **清除系统代理**：立刻撤销注册表代理，浏览器恢复直连（但 V2RayN 的 `10808` 端口依然在监听，适合你只想让配了独立代理的某一个软件或开启 TUN 模式时使用）。
- **不改变系统代理**：V2RayN 完全不碰 Windows 注册表，适合搭配浏览器 SwitchyOmega 插件精细控制。

### 2. 开启 TUN 模式（底层由 sing-box 驱动）

只要你想让 **PowerShell、Git、npm、WSL2、Docker、微软商店 UWP、Steam 游戏或 Discord 语音** 全部透明享受 V2RayN 的路由分流，就必须开底部的 **“启用 Tun”**。

V2RayN 的 TUN 模式有三个必须记住的实操要点：
1. **必须以管理员身份运行**：因为调用 sing-box 创建 WinTUN 虚拟网卡、改写系统路由表必须要有管理员权限。如果普通权限点开 Tun 会直接报错失败。彻底退出后右键 `v2rayN.exe` 选“以管理员身份运行”（或者在“设置 → 参数设置 → v2rayN 设置”里合理配置开机提权启动），再勾“启用 Tun”就会秒成功。
2. **开了 TUN 务必把“系统代理”切为“清除系统代理”**：两个同时开着会让支持系统代理的浏览器多走一遍本地应用层转发，白白增加环回开销，排障时日志也会乱成一团。
3. **调优 Tun 参数**：进 **“设置 → 参数设置 → Tun 模式设置”**：
   - **协议栈（Stack）**：Windows 上优先选 **`gvisor`** 或 **`mixed`**。`mixed` 兼顾 TCP 满速和 UDP 稳定，如果碰到某些国产安全软件或特殊网卡导致断流，立刻切 `gvisor` 通常立竿见影；
   - **Strict Route（严格路由）**：常规开启以防旁路流量和 DNS 泄漏；如果开了它之后发现局域网打印机、NAS 或公司内网失联，先把它关掉测试；
   - **MTU**：保持默认 `9000` 或 `1500`，只有遇到极少数宽带出现“网页标题出来了但大图片死活加载不出”时，才试着调低到 `1400` 或 `1280`。

| 对比维度 | 系统代理模式（Xray 主力） | TUN 虚拟网卡模式（sing-box 接管） |
| :--- | :--- | :--- |
| **工作层级** | 应用层（HTTP / SOCKS5 监听 `10808`） | 网络三层（WinTUN 虚拟网卡接管全系统 IP 包） |
| **权限要求** | 普通用户权限即可运行，公司受限电脑友好 | 必须以管理员身份运行 V2RayN |
| **终端 / WSL2 / UWP** | 原生不走代理，需逐个手配环境变量或解回环 | 全自动透明接管，零额外配置 |
| **UDP 与游戏 / 语音** | 基本不支持 | 完整接管系统 UDP（需选支持 UDP 转发的节点） |
| **与企业 VPN / 加速器共存** | 极佳，互不干扰网卡路由表 | 容易抢夺默认网关，开企业 VPN 或加速器前务必先关 Tun |
| **资源占用** | 极低 | 略高（建议把 BT/网盘进程写进路由 `direct`） |

再补两个日常高频小细节：
1. **开机自启、静默托盘与笔记本休眠唤醒**：在“设置 → 参数设置 → v2rayN 设置”里勾上“开机启动”和“启动时隐藏窗口”，以后每次开机它就安安静静缩在右下角系统托盘里，绝不蹦出来挡脸。如果笔记本合盖休眠再打开，或者从公司网线切到家里 Wi-Fi 后，发现开着 TUN 网页半天没反应，通常是休眠期间旧网络句柄僵死了，右键右下角托盘图标点一次“重启服务（或关闭重开 Tun）”三秒恢复。
2. **公司域控电脑没管理员权限怎么办**：如果你用的是公司配发、普通账号彻底没法过 UAC 提权的受控机，别去折腾 TUN 模式了——把 V2RayN 绿色解压到非系统盘的用户可写目录，老老实实开 **“自动配置系统代理”**，把公司内网域名写进绕过列表，再照着第七节给 Git、PowerShell 按需配好 `127.0.0.1:10808`，日常写代码、查外网资料照样顺畅无比，还绝对不跟公司内网 VPN 打架。

## 六、进阶玩法：多机场混管、前置代理链式转发与自定义配置

V2RayN 之所以让很多老技术玩家爱不释手，在于它把“多来源节点混用”和“链式代理”做到了极简：

### 1. 多家机场 + 自建节点同屏协同

假设你同时有一家主力机场、一家按量计费的备用机场，还有一台自己买来专门用 AI 和登银行的海外纯净 IP 小鸡。在 V2RayN 里：
- 主力机场建一个订阅分组标签，备用机场建第二个订阅分组标签；
- 再建一个叫“自建节点”的普通分组，把你自己的 VLESS Reality 或 Trojan 链接直接按 `Ctrl+V` 贴进去。
所有分组共享同一套高级路由规则，平时切分组、切节点就是点两下鼠标的事，彻底不用去折腾复杂的 YAML 合并脚本。

### 2. 前置代理（链式转发）：给自建纯净 IP 借道机场中转

自己搭的海外纯净落地服务器，IP 很干净不容易被 AI 平台弹验证码，但国内直连晚高峰丢包严重；机场中转线路晚高峰稳如泰山，可惜万人骑的出口 IP 容易触发风控。

在 V2RayN 里不用写几十行配置就能把两者串起来：
1. 在节点列表里先确认你的机场中转节点和自建落地节点都已测通；
2. 利用 V2RayN 的 **前置代理 / 链式代理** 功能（在节点编辑或右键菜单的相关链式设置里，把落地节点的前置出站指定为你的机场中转节点，或通过“新建链式代理”组合成一条串联出站）；
3. 选中这条链式节点后，流量就会先走机场优质中转过跨境段，再经由你的自建服务器干净出口访问目标网站。唯一要注意的是：**如果落地节点走的是 Hysteria2 / TUIC 这类 UDP 协议，前置中转节点也必须支持 UDP 转发**；为了省心，落地节点优先用 TCP 承载的 VLESS Reality 或 Trojan，成功率最高。

### 3. 导入自定义原生配置（直接跑 Mihomo 或 sing-box JSON）

如果你手里有一份自己精心调教好的 `sing-box` JSON 或 `Mihomo` YAML（比如照着 [Clash Meta 使用教程](/guides/clash-meta-tutorial/) 配好的全套 MRS 规则和多级策略组），也可以直接在 V2RayN 顶部点 **“服务器 → 添加自定义配置服务器”**，把文件挂进去并指定对应的 `sing_box` 或 `mihomo` 核心运行，相当于把 V2RayN 当成一个多核心统一启动器。

顺便聊一句很多从 Clash 转来试 V2RayN 的朋友最关心的点：**“V2RayN 能不能像 Clash 那样，让 ChatGPT 自动走美国节点、Netflix 自动走新加坡节点、其他网页走香港节点？”** 答案是可以，但在 V2RayN 里不像 Clash 那样点几下策略组卡片就能完成——常规单节点模式下所有命中 `proxy` 的流量都走你当前激活的那一个节点；如果你真想在 V2RayN 里实现“多出口按域名分流”，可以通过 V2RayN 的多出站/自定义配置或路由规则绑定指定节点出站来完成，只不过维护门槛比 Clash 高一截。所以如果你的核心诉求就是“按业务地区自动多路分流”，还是把这类场景交给 Clash Verge Rev 更省心；如果你的诉求是“一主一备多机场快速测速、单节点定死稳如泰山、偶尔串自建纯净落地机”，V2RayN 的顺手程度无人能出其右。

## 七、Windows 全场景联动：命令行、WSL2、Docker、UWP 与游戏

配好 V2RayN 本身后，顺手把 Windows 上平时最容易卡壳的开发和娱乐场景全部打通。**特别提醒一个高频数字坑：V2RayN 默认本地混合端口是 `10808`，别顺手抄成了 Clash 的 `7890` 或 `7897`！**

### 1. 终端命令行（PowerShell / Git / npm / pip）与 IDE

- **开着管理员 TUN 模式时**：PowerShell 里的 `git`、`npm`、`pnpm`、`pip`、`uv`、`cargo` 全自动走 V2RayN 的路由分流，国内镜像直连、海外仓库走代理。切记把以前在 `.gitconfig` 或 `.npmrc` 里硬编码的旧代理删掉，防止双重代理打架。
- **公司电脑受限只能开系统代理时**：在当前 PowerShell 窗口临时注入环境变量（关掉窗口就自动消失，不污染系统）：
```powershell
$env:HTTP_PROXY = "http://127.0.0.1:10808"
$env:HTTPS_PROXY = "http://127.0.0.1:10808"
$env:NO_PROXY = "localhost,127.0.0.1,::1,192.168.0.0/16,10.0.0.0/8"
```
只想让 Git 拉 GitHub 走代理、不动公司内网 GitLab，绑定单域名最稳妥：
```powershell
git config --global http.https://github.com.proxy http://127.0.0.1:10808
```
（以后换端口或转开 TUN，记得执行 `git config --global --unset http.https://github.com.proxy` 清干净。）
- **Node.js / Python / IDE 避坑**：仅用系统代理时，Python 推荐按次传参 `pip install --proxy http://127.0.0.1:10808 <包名>`；npm 临时配完代理下完依赖，遇到公司私有源报错记得立刻 `npm config delete proxy` 和 `npm config delete https-proxy`。VS Code 和 Cursor 默认自动读取 Windows 系统代理，设置里的 `http.proxy` 保持留空最省心；JetBrains 全家桶（IDEA、PyCharm）在系统代理模式下选 `Auto-detect proxy settings`，开 TUN 时选 `No proxy`。如果你需要用 **VS Code Remote-SSH** 连海外服务器，开 TUN 时 SSH 会自动跟着路由走；如果只能开系统代理，在 `C:\Users\<用户名>\.ssh\config` 里给对应主机加上 `ProxyCommand connect -S 127.0.0.1:10808 %h %p`（Git for Windows 自带 `connect.exe`）就能无缝走 SOCKS5 隧道。
- **浏览器代理扩展（SwitchyOmega / ZeroOmega）联动避坑**：如果你习惯只在浏览器里精细控制哪些网站走代理、完全不想让 V2RayN 动 Windows 系统代理，可以把 V2RayN 底部的系统代理设为 **“不改变系统代理”**，然后在 SwitchyOmega 里新建一个情景模式，协议选 `SOCKS5` 或 `HTTP`，服务器填 `127.0.0.1`，端口填 **`10808`** 即可。反过来，一旦你切到了 **TUN 模式**，请立刻把 SwitchyOmega 切回“直接连接”或暂时停用，免得浏览器插件和三层虚拟网卡互相打架。

### 2. WSL2 与 Docker Desktop

Windows 11（22H2 及以上）开发者的最优解：在 `C:\Users\<你的用户名>\.wslconfig` 里写入镜像网络配置：

```ini
[wsl2]
networkingMode=mirrored
dnsTunneling=true
autoProxy=true
```

在 PowerShell 执行 `wsl --shutdown` 重启 WSL2。从此 WSL2 与宿主机共用网卡和 `127.0.0.1` 回环，直接就能吃到 V2RayN 的 TUN 虚拟网卡或 `127.0.0.1:10808` 系统代理，彻底告别以前为了 WSL2 不得不开高危“允许局域网连接”的老路子。如果还在用 Windows 10（不支持 mirrored 模式），优先在宿主机以管理员身份开 V2RayN 的 TUN 模式让 WSL2 流量自然落入宿主机路由；无法开 TUN 时再通过 WSL2 默认网关指向宿主机端口，并在 Windows 防火墙里只对 `vEthernet (WSL)` 虚拟网卡放行入站。

Docker Desktop 拉取海外镜像时，进 `Settings → Resources → Proxies`，手动填入 `http://127.0.0.1:10808` 并把公司私有镜像仓库写进 Bypass；如果是 WSL2 内原生 `dockerd`，则给 systemd 守护进程写 `/etc/systemd/system/docker.service.d/http-proxy.conf` 后重载 `docker`。

### 3. UWP 微软商店、Steam 与 PC 游戏

- **UWP 应用（微软商店、Xbox、OneDrive）**：只开系统代理时，AppContainer 沙盒会拦截本地 `127.0.0.1` 回环导致一直转圈。最干脆的解法是开 TUN 模式；如果只能开系统代理，在 V2RayN 顶部“设置”或辅助工具里使用 UWP 回环解除工具把 Microsoft Store 和 Xbox 勾上保存即可。
- **Steam 与 Discord 语音**：玩联机游戏、挂 Discord 语音时，务必开启 **TUN 模式**，并选用一个支持 UDP 转发的机场节点（如果 Discord 文字能发、语音一直卡在 `RTC Connecting`，换个支持 UDP 的节点立竿见影）。同时像第四节写的，把 `steamcontent.com`、`dl.steam.clngaa.com` 在路由规则里置顶设为 `direct`，逛商店走代理、下 100GB 游戏大包全走国内 CDN 直连省流量。如果你同时开网易 UU、雷神等专业游戏加速器，开加速器前务必先关掉 V2RayN 的“启用 Tun”，免得两张虚拟网卡互相抢路由丢包；打国服游戏遇到反作弊抽风，把游戏 `.exe` 加进路由 `direct` 或直接切直连最省心。

## 八、常见报错逐条排查、优缺点总结与维护铁律

遇到选了节点网页却打不开，千万别闭着眼睛重装软件。先做两个 15 秒快速动作：
1. 把 V2RayN 底部信息日志切到 `info` 级别，复现一次打不开的操作，红黄字几乎会直接把病根拍在你脸上；
2. 打开 PowerShell 敲一句 `curl.exe -I -x http://127.0.0.1:10808 https://www.gstatic.com/generate_204`——只要立刻返回 `204 No Content`，说明 V2RayN 和当前节点完全健康，问题百分百出在浏览器扩展（如 SwitchyOmega 端口写错）、系统代理没开或软件没走代理。如果是网页转圈十秒才出字，顺手按 `F12` 看浏览器 Network → Timing，一秒分清是卡在 `DNS Lookup`、卡在 `SSL/TLS` 握手还是纯粹出口带宽慢。

把平时大家问得最多、最抓狂的十类典型报错收成一张速查表，出问题直接对号入座：

| 你遇到的真实症状 | 背后大概率的原因 | 一步步怎么查、怎么修 |
| :--- | :--- | :--- |
| **双击 `v2rayN.exe` 毫无反应，或弹窗提示缺少 .NET 组件** | 下载了不含运行时的普通精简包，且本机没装对应版本的 .NET Desktop Runtime | 去官方 Releases 重新下载文件名带 `SelfContained` 的完整包，或去微软官网安装对应版本的 .NET Desktop Runtime |
| **更新内核、保存路由或更新 Geo 文件时弹窗报拒绝访问** | 压缩包解压进了 `C:\Program Files` 受保护目录，或目录路径含中文/特殊符号 | 彻底退出 V2RayN，把整个文件夹剪切移到 `D:\Tools\v2rayN` 这类纯英文可写目录再启动 |
| **VLESS 能连，但 Hysteria2 / TUIC 节点全红超时或报错** | 核心类型映射没配对，把 QUIC 协议交给了 Xray-core 去跑 | 进“设置 → 核心类型设置”，把 `Hysteria2` 和 `TUIC` 明确改为 `sing_box`，并点“检查更新”确保 `sing-box.exe` 已下载 |
| **勾选“启用 Tun”后立刻弹回关闭或提示权限不足** | 未使用管理员权限运行 V2RayN，无法创建 WinTUN 虚拟网卡 | 彻底退出后右键 `v2rayN.exe` 选择“以管理员身份运行”，再开启 Tun 开关 |
| **全选按 `Ctrl+R` 测真连接延迟，所有节点全返回 `-1`** | 1. Windows 系统时间偏差过大；2. 杀毒软件隔离了 `xray.exe`/`sing-box.exe`；3. 机场订阅已过期或流量用尽 | 先去 Windows“设置 → 时间和语言 → 立即同步”；再去 Windows 安全中心“保护历史记录”检查是否拦截了核心文件并把目录加排除项；最后登录机场后台核对套餐状态 |
| **底部日志报 `bind: Only one usage of each socket address`** | 本地监听端口 `10808` 被本机其他程序或残留进程占用了 | PowerShell 跑 `netstat -ano | findstr :10808` 揪出占用进程，或进“参数设置”把本地监听端口改成 `11808` 等高位空闲端口 |
| **开代理后国内网站变慢、视频一直缓冲、流量烧得飞快** | 没开启高级路由/没选“绕过大陆”，或开 TUN 后 sing-box DNS 未配置国内解析器 | 进“设置 → 路由设置”开启高级路由并激活“绕过大陆”；开 TUN 时检查 sing-box DNS 设置，确保 `geosite:cn` 走国内 DNS |
| **浏览器全部网页报 `ERR_CONNECTION_REFUSED`** | 1. 强杀进程或异常断电导致 Windows 注册表残留系统代理；2. SwitchyOmega 扩展端口未对齐 `10808` | 没开 V2RayN 时去 Windows 网络代理设置手动关掉代理；开着时检查 SwitchyOmega 端口（开 TUN 时建议停用扩展或切直连） |
| **一开 V2RayN，公司内网 OA、打印机或企业 VPN 就失联** | TUN 虚拟网卡和企业 VPN 抢默认路由，或系统代理绕过列表漏了内网域名 | 与企业 VPN 共存时关掉 Tun 改用系统代理，把内网域名加进“系统代理高级设置”绕过列表；局域网设备失联时在路由规则顶头加私网直连并按需关 `Strict Route` |
| **覆盖升级新版后，以前的订阅分组和自定义路由全没了** | 覆盖解压时误删或覆写了程序根目录下的 `guiConfigs` 文件夹 | 每次跨版本升级前先完全退出程序，单独备份 `guiConfigs` 文件夹；解压新版后再把旧 `guiConfigs` 拷回去即可无损恢复 |

如果照表查完依然卡在更底层的网络故障上，可以配合 [机场连接失败排查指南](/guides/airport-connection-failure-troubleshooting/) 做一次全链路核验。

### 客观说两句 V2RayN 的边界与四条维护铁律

没有哪款客户端是十全十美的：V2RayN 的强项在于**多内核自由调度、节点批量测试去重、原生轻量和单节点链式运维**；但如果你偏爱 Clash 那套“机场一键下发流媒体组/AI 组/地区故障转移组 + 全局 JS 覆写脚本”的托管体验，V2RayN 原生路由用起来会比 Clash 稍显手工，这种场景直接选 [Clash Verge 完整教程](/guides/clash-verge-complete-tutorial/) 里的方案会更省心。

最后记住四条日常维护铁律，能保你用 V2RayN 稳稳跑上好几年不出幺蛾子：
1. **升级只认官方仓库并核对哈希**：只从 `2dust/v2rayN` 官方 Releases 或软件内置的官方更新通道拿包，远离所有搜索引擎里的“中文高速版”。如果你是从很早的 V2RayN 6.x 跨大版本升级到 7.x 新架构，**千万别直接把新版压缩包胡乱覆盖解压到旧版文件夹里**——老版内核和配置结构容易打架。最稳妥的姿势是把新版解压到一个全新的空目录（比如 `D:\Tools\v2rayN-v7`），先导出旧版的订阅链接和自定义路由 JSON 再导进新版，干净利落绝无历史包袱。
2. **每月顺手更一次 Geo 规则库**：进“检查更新 → 检查更新 Geo files”，确保国内新增网段和常见域名准确命中直连。
3. **管好安全边界与 `guiConfigs` 备份**：日常关掉“允许来自局域网的连接”和“跳过证书验证”；每次精心改完路由规则，顺手把 `guiConfigs` 打包备一份进自己的私密网盘或 U 盘（别传公共空间，里面存着你的订阅链接）。日后换新电脑或重装 Windows 时，下好官方最新版 `SelfContained` 压缩包解压到 `D:\Tools\v2rayN`，先别运行程序，直接把备份好的 `guiConfigs` 整夹拷进去再双击启动，你的所有订阅分组、精选收藏、自定义 JSON 路由、DNS 设置和核心类型映射三十秒原地复活，一丁点都不用重新折腾。
4. **切忌和其他代理客户端双开**：电脑里同时装了 V2RayN 和 Clash Verge Rev 没关系，但同一时间只开一个，千万别双开抢系统代理注册表和 WinTUN 虚拟网卡。切换使用前先右键旧客户端托盘点彻底退出，确认系统代理已经复位，再启动另一款，就能彻底避免端口冲突与断网玄学。
