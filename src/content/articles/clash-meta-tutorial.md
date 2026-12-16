---
title: "Clash Meta使用教程：Mihomo 内核协议扩展、规则集管理与分流策略详解"
description: "面向进阶用户的 Clash Meta（现名 Mihomo）内核深度使用教程，详解 VLESS Reality、Hysteria2 等协议扩展、MRS 二进制规则集（Rule-Providers）、域名嗅探（Sniffer）与分层 DNS 分流策略。"
slug: "clash-meta-tutorial"
category: "windows"
categoryLabel: "Windows客户端"
primaryKeyword: "Clash Meta机场"
secondaryKeywords: ["Mihomo教程", "Clash.Meta配置", "MRS规则集", "Rule-Providers", "Sniffer域名嗅探", "Mihomo DNS配置"]
archiveCode: "ART-028"
publishedAt: "2026-12-16"
updatedAt: "2026-12-16"
answerFirst: "Clash.Meta 已正式更名为 Mihomo，是当前 Clash 生态实际使用的主流开源内核。相比已停更的原版 Clash，Mihomo 在协议层扩展了 VLESS Reality、Hysteria2、TUIC、AnyTLS 与 Shadowsocks-2022，在规则层引入了高性能的 MRS 二进制规则集（Rule-Providers）、GEOSITE/GEOIP 与逻辑组合规则，并配合 Sniffer 域名嗅探和分层 DNS 策略有效降低误分流与 DNS 污染。日常使用只需搭配 Clash Verge Rev、FlClash 等前端即可无痛调用全部特性。"
featured: false
relatedSlugs: ["clash-verge-complete-tutorial", "clash-airport-guide", "windows-airport-clients-guide", "v2rayn-airport-tutorial"]
howToSteps:
  - name: "确认前端客户端搭载 Mihomo 内核"
    text: "在 Clash Verge Rev、Mihomo Party 或 FlClash 的内核设置中确认运行 Mihomo 稳定版或 Alpha 版，避免误用已停更的旧版 Clash 内核。"
  - name: "核查订阅中的现代协议节点参数"
    text: "查看导入后的节点列表，确认机场下发的 VLESS Reality、Hysteria2、TUIC 或 Shadowsocks-2022 节点均能正常解析且无字段报错。"
  - name: "配置 Rule-Providers 与 MRS 二进制规则集"
    text: "在覆写配置或自建模板中声明 rule-providers，优先采用 format: mrs 格式的规则集以大幅降低内存占用并加快重载速度。"
  - name: "启用 Sniffer 域名嗅探减少 IP 直连误判"
    text: "配置 sniffer 模块针对 80、443 等端口进行 HTTP/TLS/QUIC 嗅探，配合 parse-pure-ip 与 skip-domain 精准还原目标域名。"
  - name: "部署分层 DNS 与 nameserver-policy"
    text: "设置 default-nameserver、proxy-server-nameserver 与 nameserver-policy，将国内域名与海外域名分流解析并配置完备的 fake-ip-filter。"
  - name: "通过连接日志与规则测试验证策略"
    text: "在客户端“连接”和“日志”视图中检查实际命中规则、嗅探域名与 DNS 解析路径，修正异常分流项。"
faqs:
  - question: "Clash Meta 和 Mihomo 是两个不同的内核吗？"
    answer: "不是。Mihomo 就是原 Clash.Meta 内核在 2023 年底更名后的官方名称，由 MetaCubeX 团队持续维护。目前社区文档、机场后台和客户端界面中仍常同时出现“Clash Meta”和“Mihomo”两种称呼，实际指向同一内核体系。"
  - question: "什么是 MRS 规则集？它比传统的 YAML 规则集好在哪里？"
    answer: "MRS（Mihomo Rule Set）是 Mihomo 专属的二进制编译规则集格式。相比传统的纯文本 YAML 规则集，MRS 文件体积更小、加载解析速度极快，且在包含数万条域名或 IP-CIDR 规则时能够显著降低客户端常驻内存占用。"
  - question: "开启 Sniffer 域名嗅探会导致某些应用或内网服务异常吗？"
    answer: "在极少数使用非标准 TLS 握手、自签名证书校验或局域网私有协议的软件中，强制覆盖目标地址可能引发连接失败。此时只需在 sniffer 配置的 skip-domain 或 skip-dst-address 中将对应域名或内网段加入跳过列表即可解决。"
  - question: "Mihomo 中 Fake-IP 和 Redir-Host 两种 DNS 模式该怎么选？"
    answer: "Fake-IP 会向本机快速返回保留段虚拟 IP（默认 198.18.0.1/16），免去本地前置 DNS 等待且几乎不产生海外 DNS 泄漏，适合绝大多数日常与 TUN 用户；如果某些特殊软件强依赖真实解析 IP 进行连通校验，可先将其域名加入 fake-ip-filter，仅在全局兼容需求极高时才切换为 Redir-Host。"
sources:
  - "https://wiki.metacubex.one/"
  - "https://github.com/MetaCubeX/mihomo"
  - "https://github.com/MetaCubeX/meta-rules-dat"
---

每次和刚接触代理的朋友聊起 **Clash Meta**，对方十有八九会一脸懵：“我下载的明明叫 Clash Verge Rev，怎么机场后台让我复制 Clash Meta 订阅，文档里又一口一个 Mihomo？这仨到底谁是谁？”

一句话就能把关系掰扯清楚：**Mihomo 就是原 Clash.Meta 内核改名后的正式名字**，它好比汽车底盘里的发动机，本身没有图形界面，专门负责干脏活累活——解析各种加密协议、管虚拟网卡、做 DNS 分流、按规则调度流量；而你在 Windows 上看到的 Clash Verge Rev、Mihomo Party、FlClash 这些带按钮的软件，只是套在发动机外面的方向盘和仪表盘。你把机场订阅导进去能用，靠的只是默认出厂调校；真正让你告别“国内网站变慢、AI 平台频繁掉登录、公司内网失联、终端代理连不上”的，其实是把 Mihomo 内核本身的规则集、域名嗅探和分层 DNS 摸透。

如果你还没装好桌面前端、连订阅都还没导进去，建议先照着 [Clash Verge 完整教程](/guides/clash-verge-complete-tutorial/) 或 [Clash 订阅导入教程](/guides/clash-subscription-import-tutorial/) 把基础架子搭起来；想把底层协议的加密和握手差异摸得更透，可以配合 [代理协议专题](/protocols/) 一起看。这篇咱们直接掀开发动机盖，从内核下载防钓鱼、杀毒放行、现代协议解析、系统代理与 TUN 虚拟网卡底层差异，一直讲到 MRS 二进制规则集、Sniffer 嗅探、分层 DNS、链式代理、Windows 开发/游戏全场景联动以及常见报错逐条排雷，手把手带你把 Mihomo 调教成一台稳如老狗的流量调度引擎。

## 一、获取与校验 Mihomo 内核：认准官方仓库、防钓鱼与杀毒放行

哪怕你平时习惯用 Clash Verge Rev 这类前端自带的内核，一旦遇到机场刚上了最新协议需要手动替换核心，或者你想在 Windows Server / 精简老电脑上直接裸跑 Mihomo 命令行配 Web 面板，都得亲手去拉取内核二进制文件。这一步的坑比很多人想象中多。

### 1. 认准唯一官方仓库，识破高仿中文下载站

Mihomo 的唯一官方开源仓库是 `github.com/MetaCubeX/mihomo`，官方文档站是 `wiki.metacubex.one`。打开搜索引擎搜“Clash Meta 下载”或“Mihomo 最新版”，前排经常冒出一堆域名长得极其像官网的中文站（比如拼着 `clashmeta-cn`、`mihomo-download` 之类），点进去让你下什么“高速下载器”或者把 `mihomo.exe` 二次打包塞进木马。记住一条铁律：**MetaCubeX 团队从未做过任何带广告的中文下载站，也从不搞网盘提取码分发**，内核只从 GitHub Releases 或可信开源前端内置的官方更新通道拿。

点开 `MetaCubeX/mihomo` 的 Releases 页面，Windows 用户会看到一排名字长得差不多的压缩包，别闭着眼睛乱点，挑错架构跑起来会直接报错退出：

| 文件名关键词 | 对应 CPU 与系统环境 | 怎么挑 / 避坑提醒 |
| :--- | :--- | :--- |
| `mihomo-windows-amd64-v2-*.zip` | 近十年的绝大多数 Intel / AMD 64 位电脑 | **普通台式机和笔记本的首选**，支持 AVX 指令集，转发效率比兼容版略好 |
| `mihomo-windows-amd64-compatible-*.zip` | 非常老的奔腾/赛扬/老至强 CPU 或部分精简虚拟机 | 如果你跑标准版一双击就报 `illegal instruction` 闪退，立刻换这个兼容版 |
| `mihomo-windows-amd64-v3-*.zip` | 较新的 Intel 11 代+/AMD Ryzen 现代处理器 | 启用了 AVX2 优化，但老机器跑不起来；日常家用其实和 v2 体感差距极小 |
| `mihomo-windows-arm64-*.zip` | 骁龙 X 等原生 Windows ARM64 笔记本 | **ARM64 设备必选**，别拿 x64 版靠系统转译硬跑，开了 TUN 会直接卡死在虚拟网卡驱动层 |

下完压缩包先别急着解压运行，打开 PowerShell 跑一下 SHA-256 哈希校验，跟 Releases 页面里的 `sha256sums` 文本核对一遍（至少核对头尾各八位）：

```powershell
Get-FileHash -Path "$env:USERPROFILE\Downloads\mihomo-windows-amd64-v2.zip" -Algorithm SHA256
```

### 2. 杀毒软件误报拦截与 Windows 防火墙弹窗怎么处理

Go 语言编译出来的网络代理内核，在 Windows Defender、火绒、360 眼里天生容易撞上启发式误报——轻则下载完解压瞬间文件凭空消失，重则跑得好好的突然断网，日志里提示找不到核心进程。

千万别一气之下把整套杀毒软件关掉裸奔。确认 SHA-256 与官方仓库完全一致后，按下面两步精准放行：
1. **Windows Defender 精准加白**：打开“Windows 安全中心 → 病毒和威胁防护 → 保护历史记录”，把刚被误删的 `mihomo.exe`（或前端内置的 `verge-mihomo.exe`）核对路径后点“还原”。接着进“病毒和威胁防护设置 → 管理设置 → 排除项”，把你的客户端安装目录、配置目录（例如 `%APPDATA%\io.github.clash-verge-rev.clash-verge-rev`）或裸跑内核的独立文件夹（比如 `D:\Tools\mihomo`）加进文件夹排除项。火绒或 360 同理，只把这几个确定干净的目录放进信任区。
2. **Windows 防火墙弹窗别瞎勾**：首次拉起 Mihomo 内核时，Windows Defender 防火墙会弹窗问你允不允许它访问“专用网络”或“公用网络”。**只要你不打算把代理端口共享给局域网里的其他设备，直接点取消或者只勾“专用网络”就够了**。防火墙默认不拦出站流量，这个弹窗管的是别人从局域网连进你电脑端口的入站权限；在咖啡馆、酒店、机场这类公用 Wi-Fi 下，千万别顺手把“公用网络”勾上。

另外提醒一句关于 **稳定版（Release）vs 测试版（Alpha）**：绝大多数日常场景请老老实实停留在 Mihomo 稳定版；只有当你明确知道自己用的机场刚切到了刚合入主干的新协议（比如某些前沿的 AnyTLS 参数或新传输层扩展），稳定版日志里明明白白报 `unsupported proxy type` 时，再去前端设置里切到 Alpha 版。平时盲目追 Alpha，偶尔碰上内存泄露或规则解析小回退反而折腾自己。

### 3. 无前端场景：在 Windows Server 或精简老系统上纯命令行裸跑 Mihomo

有时候你手头是一台精简版 Windows 10、旧版 Windows Server，或者公司工控机干脆装不上 WebView2，打不开 Clash Verge Rev 这种图形外壳。其实 Mihomo 本身就是一个单文件绿色程序，直接裸跑反而最省内存、最稳当：

1. 在 `D:\Tools\mihomo` 下放好校验过的 `mihomo.exe` 和你的 `config.yaml`。
2. 在 `config.yaml` 顶部加上本地控制面板入口，**一定要把监听地址锁死在 `127.0.0.1` 并设上 `secret` 密码**，千万别图省事写成 `0.0.0.0:9090` 且留空密码（否则同局域网任何人都能直接接管你的内核、改你的 DNS 和规则）：
```yaml
external-controller: 127.0.0.1:9090
secret: "换一段你自己记得住的复杂随机字符串"
```
3. 打开 PowerShell，用 `-d` 参数指定工作目录启动：`D:\Tools\mihomo\mihomo.exe -d D:\Tools\mihomo`。
4. 平时切节点、看实时流量和日志，不需要任何桌面客户端，直接用浏览器打开本地部署的 `metacubexd` 或 `zashboard` 静态面板，填上 `http://127.0.0.1:9090` 和刚设的 `secret` 就能图形化操控全部策略组。想开机后台静默运行，直接用 Windows 自带的“任务计划程序”建一个开机触发任务（勾选“使用最高权限运行”即可顺带开启 TUN），比装一堆来路不明的第三方壳干净得多。

## 二、协议栈全景拆解：Mihomo 到底比老版 Clash 多了哪些硬核能力

早年原版 Clash 停更前，一直只守着 Shadowsocks、VMess、Trojan 那几套老协议，后来机场陆续切到 Reality 和基于 QUIC 的高速协议后，老版内核直接哑火。Mihomo 之所以成为现在 Clash 生态的事实标准，很大程度上是因为它把现代主流协议栈全吃透了。

| 协议类型 (`type`) | 底层传输特征 | Mihomo 支持状态 | 实战配置要点与排雷 |
| :--- | :--- | :--- | :--- |
| **VLESS + Reality** | TCP / gRPC / HTTPUpgrade + XTLS-Vision | 原生完整支持 | 抗主动探测能力极强，重点核对 `reality-opts` 里的 `public-key`、`short-id` 和 `client-fingerprint`，填错一位握手直接超时 |
| **Hysteria2** | 基于 QUIC（UDP）的自定义拥塞控制 | 原生完整支持 | 晚高峰丢包严重的跨境链路表现很抢眼，但如果当地宽带对 UDP 严厉限速（QoS），速度会断崖式下跌，需备好 TCP 协议节点兜底 |
| **TUIC v5** | 基于 QUIC（UDP）的轻量多路复用 | 原生完整支持 | 握手延迟低、UDP 转发友好，配置时需确保 `alpn` 与 `congestion-controller`（如 `bbr`）和服务端一致 |
| **AnyTLS** | 针对 TLS 长度指纹优化的现代封装 | 新版 Mihomo 支持 | 专门应对特定 TLS 特征识别，若老版本前端报错不识别，升级 Mihomo 内核至较新稳定版或 Alpha 即可 |
| **Shadowsocks-2022** | 现代 AEAD-2022 加密套件 | 原生完整支持 | 加密强度与转发效率兼顾，老版原版 Clash 压根认不出 `2022-blake3-aes-128-gcm` 这类密码套件 |
| **Trojan / VMess** | 经典 TLS / WebSocket / gRPC | 全面向下兼容 | 绝大多数传统中转机场的基石，跨端兼容性最好，排查网络故障时最适合拿来做基线对照 |

除了协议数量多，Mihomo 还有几个非常实用、但很多新手压根没注意到的全局底层开关，顺手写进覆写配置里能明显改善体验：
- **`unified-delay: true`（统一延迟）**：开启后，客户端测延迟会剔除掉不同协议握手次数的差异干扰，测出来的毫秒数更能真实反映链路往返耗时，不至于让某些单次握手快的协议在测速表里占尽便宜。
- **`tcp-concurrent: true`（TCP 并发连接）**：遇到解析出多个 IP 的目标域名时，Mihomo 会并发尝试握手，谁先连上用谁，对付某些双栈或部分 IP 偶发丢包的海外站点非常灵。
- **`global-client-fingerprint: chrome`（全局 uTLS 指纹伪装）**：把内核默认的 Go TLS 指纹伪装成主流 Chrome 浏览器指纹，减少被敏感站点或中间防火墙盯上的概率。

另外，在自己手写自建节点或审计机场下发的节点字段时，有三个细节参数特别容易被忽略：
- **`udp: true`**：必须开启，否则就算你开了 TUN 模式，Discord 语音、游戏联机和 QUIC 请求也传不出去；
- **`skip-cert-verify: false`**：日常务必保持 `false`（严格校验服务端 TLS 证书）。除非你明确在排查自己临时搭的自签证书测试机，否则绝不要全局或长期开成 `true`，那等于主动放弃 TLS 防中间人保护；
- **`tfo: false`（TCP Fast Open）**：听上去能省一次握手延迟，但在国内不少家用宽带和老旧光猫路由器上，强开 TFO 反而会触发丢包或断流，遇到节点莫名其妙连几秒就断，先检查一下是不是开了 `tfo`。

还有个高频坑顺手提一嘴：不少朋友明明换了 Mihomo 内核的前端，导入机场订阅后却发现节点少了一大截，VLESS Reality 和 Hysteria2 一个都没见到。这通常不是 Mihomo 不支持，而是你的前端请求订阅时带的 `User-Agent` 没被机场后端认出来，机场误以为你是停更的旧版 Clash，主动把新协议节点过滤掉了。把订阅设置里的 `User-Agent` 改成 `clash.meta` 或 `mihomo` 重新拉取一次，节点一般就会全数吐出来。

## 三、系统代理 vs TUN 虚拟网卡：Mihomo 内核层面的深度对比与调教

很多人用了一两年代理，还是搞不清“系统代理”和“TUN 虚拟网卡”到底差在哪，只知道“好像开 TUN 比较厉害，但一开公司内网就上不去”。从 Mihomo 内核视角看，这两者根本不在一个网络层级干活：

- **系统代理（应用层 HTTP / SOCKS5 监听）**：Mihomo 只是在本地开了一个端口（比如 `127.0.0.1:7897`），前端软件帮你改一下 Windows 注册表里的代理设置，告诉系统“浏览器如果愿意，可以把请求发到这个端口”。它**完全不碰网卡、不改路由表、不需要管理员权限**。缺点也很直白：只对乖乖读取 Windows 系统代理的软件管用（Edge、Chrome、部分桌面应用）；至于 PowerShell、Git、npm、WSL2、Docker、微软商店 UWP、Steam 游戏客户端，它们压根不看注册表，直接绕开系统代理往外发包，所以你会看到“浏览器能刷 GitHub，终端敲 `git pull` 直接超时”的经典割裂画面。
- **TUN 虚拟网卡（网络三层接管）**：Mihomo 调用 WinTUN 驱动在 Windows 里捏出一张虚拟网卡，并把系统默认路由指向这张网卡。从此以后，**整台电脑发出去的几乎所有 TCP 和 UDP 数据包，不管程序本身支不支持代理，全都会先掉进 Mihomo 的管道里**，经过规则引擎判定后再决定是原路直连（`DIRECT`）还是打包送去海外节点。

| 对比维度 | 系统代理模式 | Mihomo TUN 虚拟网卡模式 |
| :--- | :--- | :--- |
| **工作层级** | 应用层（HTTP / SOCKS5 端口转发） | 网络层（IP 包级三层虚拟网卡接管） |
| **权限要求** | 普通用户权限即可 | 必须管理员权限或配合前端服务模式（Service Mode） |
| **UDP 与游戏/语音支持** | 基本不支持（浏览器外极少走 SOCKS5 UDP） | 完整接管系统 UDP，游戏联机、Discord 语音刚需 |
| **命令行 / WSL2 / UWP** | 需逐个手动配环境变量或解除 UWP 回环 | 全自动透明接管，基本零配置 |
| **与企业 VPN / 加速器共存** | 极佳，互不抢网卡路由 | 容易抢夺默认路由表，共存时建议关 TUN 或写排除路由 |
| **CPU 与内存开销** | 极低 | 略高（大流量下载时建议把下载器进程设为 `DIRECT`） |

**千万记住一条实战原则：开了 TUN 模式，就把“系统代理”开关关掉。** 两个同时开着，浏览器流量会先绕一遍本地 HTTP 代理端口再进内核，平白多一层环回开销，等会儿看连接日志排查规则时还容易把来源搞混。

如果你在裸跑 Mihomo 或通过覆写精细调校 TUN 参数，下面这段配置是 Windows 上兼顾速度与兼容性的黄金模板：

```yaml
tun:
  enable: true
  stack: mixed
  auto-route: true
  auto-detect-interface: true
  strict-route: true
  dns-hijack:
    - any:53
    - tcp://any:53
  mtu: 1500
  route-exclude-address:
    - 192.168.0.0/16
    - 10.0.0.0/8
    - 172.16.0.0/12
```

逐个说清这几个参数配错会出什么幺蛾子：
1. **`stack: mixed`（协议栈）**：Mihomo 提供了 `system`、`gvisor` 和 `mixed` 三种栈。`system` 全走系统原生网络栈，吞吐高但偶尔和部分国产安全软件或特殊网卡打架导致 UDP 断流；`gvisor` 全走用户态网络栈，兼容性最稳但高并发下 CPU 占用稍高；`mixed` 折中得最漂亮——TCP 走 `system` 跑满带宽，UDP 走 `gvisor` 保稳定。如果你开了 `mixed` 还是遇到某些软件网页卡死，直接切 `gvisor` 测试往往立竿见影。
2. **`auto-detect-interface: true`（自动检测出口物理网卡）**：笔记本用户必开！它会自动盯紧你当前连着的是家里的 Wi-Fi、公司的网线还是手机热点，一旦切换网络自动把出口切过去。关掉它的话，你只要合盖换个 Wi-Fi 就会彻底断网。
3. **`strict-route: true` 与 `route-exclude-address`**：`strict-route` 能堵死 Windows 的旁路流量和 DNS 泄漏，但它太严格了，有时候会把局域网打印机、NAS 或公司内网段也一并兜进去。把私网段写进 `route-exclude-address`，就能既防公网泄漏、又让内网设备畅通无阻；如果公司还开着 AnyConnect、EasyConnect 或 WireGuard 办公 VPN，建议干脆把 TUN 关掉退回系统代理，省得两张虚拟网卡天天抢默认网关。
4. **多网卡环境与笔记本休眠唤醒避坑**：装了 VMware、VirtualBox 或 Hyper-V 的开发机上往往躺着五六张虚拟网卡，偶尔会导致 `auto-detect-interface: true` 选错默认出口，表现为开 TUN 后瞬间全网不通。这时候打开 PowerShell 敲 `Get-NetAdapter`，记下你真正连外网那张物理网卡的 `Name`（比如 `WLAN` 或 `以太网`），在配置顶层显式加上 `interface-name: "WLAN"` 就能定海神针般稳住；如果是笔记本合盖休眠再打开后发现网页半天打不开，多半是休眠期间旧 TCP 连接句柄僵死了，在前端托盘右键点一次“重启内核”或开关一次 TUN 就能秒恢复。

## 四、规则集大升级：玩转 Rule-Providers 与 MRS 二进制规则集

老版 Clash 时代，一份稍微精细点的分流配置动辄四五万行纯文本 `DOMAIN-SUFFIX` 和 `IP-CIDR`，每次机场更新订阅，前端卡顿好几秒，后台内存蹭蹭往上涨到两三百兆。Mihomo 引入的 **Rule-Providers** 搭配专属 **MRS（Mihomo Rule Set）** 二进制编译格式，彻底把这个问题按死了。

### 1. 为什么强烈建议把旧文本规则换成 MRS 格式

你可以把旧版 YAML/text 规则集理解成“每次开机都要人肉翻完一本厚字典”，而 MRS 是提前编译好的前缀树（Trie）二进制索引文件，体积只有原文本的几分之一，内核加载耗时从秒级降到毫秒级，哪怕同时挂十万条域名和 IP 段，常驻内存也能压得很克制。

顺便澄清一个很多人容易混淆的问题：**Mihomo 里自带的 `GEOSITE,cn` / `GEOIP,CN` 写法，和下面要讲的 `rule-providers` + `mrs` 到底选哪一种？** `GEOSITE` 写法虽然少写几行配置，但它需要把一整套庞大的 `geosite.dat`（包含全球几百个你根本用不上的分类）整包读进内存解析，不仅开机吃内存，更新时也要把整个大文件重下一次；而 `rule-providers` 搭配 `.mrs` 则是“需要哪个分类才拉哪个二进制小文件”，你只拉 `private.mrs`、`cn.mrs`、`ai.mrs`，总共才几百 KB，内存占用低一大截，自动按天更新也丝滑得多，所以现在进阶玩家几乎清一色转向 `rule-providers` + `mrs`。

| 参数项 | 常见取值 | 实操建议与避坑说明 |
| :--- | :--- | :--- |
| **`format`** | `mrs` / `yaml` / `text` | **凡是社区提供 `.mrs` 的，无脑选 `mrs`**；只有自己手写的几十条零散规则才用 `yaml` 或 `text` |
| **`behavior`** | `domain` / `ipcidr` / `classical` | `mrs` 目前支持 `domain`（纯域名树）和 `ipcidr`（IP 前缀树），匹配极快；`classical` 混合规则无法编成 `mrs` |
| **`interval`** | 秒数（推荐 `86400`） | 外部规则集自动更新周期，设为 24 小时足够，别设几分钟刷爆 GitHub 限流 |
| **`proxy`** | 策略组名（可选） | **极其关键的防坑参数**：如果直连拉取 GitHub 上的 `.mrs` 规则集老是超时失败，可以给 `rule-providers` 指定 `proxy: 节点选择` 让它借道代理更新，或者用本地首次缓存好的文件 |

### 2. 一套干净耐用的 MRS 外部规则集模板

下面这份配置引用的是 MetaCubeX 官方维护的 `meta-rules-dat` 仓库，放进前端的全局扩展配置（Merge）或自建配置里就能直接跑：

```yaml
rule-providers:
  private_domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/private.mrs"
    path: ./ruleset/private_domain.mrs
    interval: 86400

  ai_domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/category-ai-!cn.mrs"
    path: ./ruleset/ai_domain.mrs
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
  # 第一梯队：局域网、私有地址与自定义大流量进程直连
  - RULE-SET,private_domain,DIRECT
  - IP-CIDR,192.168.0.0/16,DIRECT,no-resolve
  - IP-CIDR,10.0.0.0/8,DIRECT,no-resolve
  - PROCESS-NAME,qbittorrent.exe,DIRECT
  - PROCESS-NAME,BaiduNetdisk.exe,DIRECT
  # 第二梯队：专用地区业务（如 AI 平台固定走非香港干净地区）
  - RULE-SET,ai_domain,AI 专用
  # 第三梯队：国内域名与国内 IP 直连
  - RULE-SET,cn_domain,DIRECT
  - RULE-SET,cn_ip,DIRECT,no-resolve
  # 兜底规则：其余海外公网流量走主代理组
  - MATCH,节点选择
```

这里有两个老玩家反复强调、新手却最爱漏掉的死规矩：
1. **所有 IP 类规则（`IP-CIDR`、`GEOIP`、`ipcidr` 型 `RULE-SET`）末尾务必加 `no-resolve`**。如果不加，每当你访问一个前面没被域名规则命中的冷门海外网站，Mihomo 走到 `cn_ip` 这一行时都会停下来，强行发起一次本地 DNS 解析去查它的真实 IP 看看是不是国内的。这一停，首屏打开时间白白多出几百毫秒不说，还极容易撞上本地宽带的 DNS 污染。加上 `no-resolve` 后，纯域名请求直接跳过这一行落去 `MATCH` 走远端解析，只有本来就是纯 IP 的连接才做比对。
2. **规则永远从上到下“命中第一条就撒手”**。所以私网和公司内网直连必须压在最顶头，否则一旦某个内网域名意外撞上了后面的通用规则就会直接失联；专用业务规则（AI、流媒体、开发仓库）排在泛化国内规则前面；`MATCH` 永远沉底。

### 2.5 选对单条规则语法，以及把自维护列表编成 `.mrs`

手写置顶规则时，很多朋友习惯一口气全写成 `DOMAIN-KEYWORD`（域名关键字匹配），觉得省事。其实这是个隐形坑：比如你写了一条 `DOMAIN-KEYWORD,google,代理`，它确实能拦住 `google.com`，可要是某天国内某个带 `google` 字样的镜像或统计域名路过，也会被一锅端；而且关键字匹配无法走前缀树索引，条数一多查起来比精确匹配慢。平时手写单条规则照这个优先级挑最稳妥：
- 只管某一个确切二级域名（比如只代理登录页、不动主站）用 `DOMAIN,login.example.com,策略组`；
- 管整个主域名及它下面所有子域名（日常 90% 的场景）用 `DOMAIN-SUFFIX,example.com,策略组`；
- 实在记不全主域名或者同系列域名后缀五花八门，才谨慎用 `DOMAIN-KEYWORD`；
- 按程序分流（比如把下载器、游戏主程序、网盘一刀切直连）直接上 `PROCESS-NAME,xxx.exe,DIRECT`，在 Windows 桌面端极其省心。

如果你自己手里攒了几千行公司内网域名或者行业专属直连清单，觉得挂文本 YAML 太慢，Mihomo 自带了命令行编译工具，一行命令就能把纯文本规则列表编成高性能 `.mrs` 二进制文件放本地引用：

```powershell
.\mihomo.exe convert-ruleset domain text .\my_direct_domains.txt .\my_direct_domains.mrs
```

编完之后，在 `rule-providers` 里把 `type` 改成 `file`、`format` 设为 `mrs`、`path` 指向这个 `.mrs` 文件，几千条私有规则加载连一毫秒都用不到，还不依赖任何外网下载。

### 3. 逻辑组合规则与子规则（Sub-Rules）

除了单条件匹配，Mihomo 还支持 `AND`、`OR`、`NOT` 复合逻辑，以及进程级规则 `PROCESS-NAME`。举两个最接地气的实战场景：
- **屏蔽代理侧 QUIC（UDP 443）解决视频卡顿**：某些机场节点对 UDP 转发支持很差，但 Chrome 访问 YouTube 时默认优先走 HTTP/3（UDP 443），结果视频死活缓冲转圈。用一条复合规则只拦截“走海外的 UDP 443”，强迫浏览器瞬间回退到稳如泰山的 TCP TLS，同时完全不影响国内站的 QUIC：
```yaml
rules:
  - AND,((NETWORK,UDP),(DST-PORT,443),(NOT,((RULE-SET,cn_ip)))),REJECT
```
（注意：如果你的机场节点 UDP 转发很稳，这条就别加，免得白白丢掉 HTTP/3 的弱网优势。）
- **用 `sub-rules` 给特定程序套独立规则链**：比如你想让公司办公软件或者某款开发容器单独走一套规则，不用在主规则表里写几十条重复的 `AND,((PROCESS-NAME,...),...)`，直接写一条 `SUB-RULE,(PROCESS-NAME,MyCorpApp.exe),corp_rules`，再在 `sub-rules:` 块里单独维护 `corp_rules`，整份配置立马清爽一大截。

## 五、Sniffer 域名嗅探与分层 DNS：根治“国内变慢、DNS 泄漏与小地球假断网”

很多人把规则集配得漂漂亮亮，结果开了 TUN 之后还是怪事频发：明明写着国内直连，打开淘宝图片却慢半拍；明明给某个海外域名指了美国节点，连接日志里却显示它以纯 IP 形式掉进了 `MATCH`；任务栏右下角网络图标动不动变成“小地球”提示无 Internet 连接。

这些疑难杂症 90% 都卡在 **Sniffer（域名嗅探）** 和 **分层 DNS** 没配对。

### 1. Sniffer 域名嗅探：把“裸奔的纯 IP 请求”还原回真实域名

在 Windows 开启 TUN 模式时，不少桌面软件、游戏启动器或者自带缓存的程序会自己先查好 IP，然后直接拿一串 IP 地址往外发包。规则引擎手里只有域名规则，看到一串光秃秃的 IP 根本认不出是谁，只能放去 `cn_ip` 或 `MATCH` 瞎蒙。

打开 Mihomo 的 `sniffer` 模块后，只要数据包是走 HTTP、TLS 或 QUIC 的，内核就会在握手瞬间从 HTTP 头的 `Host` 或 TLS/QUIC 握手的 `SNI` 字段里把真实域名“闻”出来，重新塞回规则引擎精准分流：

```yaml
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
  skip-dst-address:
    - 192.168.0.0/16
    - 10.0.0.0/8
```

这里专门留了 `skip-domain` 和 `skip-dst-address` 两个后门：像米家设备私有协议、苹果推送长连接，或者公司内网用自签名证书走 443 端口的私有系统，如果强行嗅探覆盖目标地址，偶尔会触发证书校验失败或长连接掉线。把它们加进跳过列表，既享受公网精准分流，又不误伤私有服务。

### 2. 分层 DNS 实战：各司其职，绝不串台

Mihomo 的 DNS 配置看着吓人，其实拆开就四个岗位，每个岗位只干一件事：

1. **`default-nameserver`（引导员）**：用来解析后面那些加密 DNS 域名本身（比如 `dns.alidns.com` 对应哪个 IP），**这里只能填纯 IP**（如 `223.5.5.5`、`119.29.29.29`），千万别填域名，不然套娃死循环。
2. **`proxy-server-nameserver`（机场节点专用解析器）**：专门用来解析机场服务器自身的域名。**极其容易踩坑的一点**：如果你开启了 `respect-rules: true`，却忘了填 `proxy-server-nameserver`，Mihomo 启动时会陷入“连节点需要先解析节点域名，而解析域名又想走代理节点”的鸡生蛋死循环，结果所有节点全灭！务必给它填上能直连的国内加密 DNS。
3. **`direct-nameserver`（国内直连解析器）**：专门伺候命中 `DIRECT` 规则的域名。填国内低延迟 DoH（如阿里、腾讯 DoH），确保你刷国内视频、下国内网盘拿到的全是你家附近运营商的精准本地 CDN 节点，不会绕去海外。
4. **`nameserver` + `respect-rules: true`（海外解析器）**：专门给走代理的海外域名使用，配合海外 DoH（如 Cloudflare、Google DoH），请求直接沿着代理隧道发出去解析，本地宽带连你查了什么域名都看不到，彻底杜绝 DNS 污染与泄漏。

下面是一份经过长期验证、可直接放进 Merge 覆写里的 Mihomo 分层 DNS 完整模板：

```yaml
dns:
  enable: true
  ipv6: false
  listen: 0.0.0.0:1053
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  respect-rules: true
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
  proxy-server-nameserver:
    - https://223.5.5.5/dns-query
    - https://120.53.53.53/dns-query
  direct-nameserver:
    - https://223.5.5.5/dns-query
    - https://120.53.53.53/dns-query
  nameserver:
    - https://1.1.1.1/dns-query
    - https://8.8.8.8/dns-query
  nameserver-policy:
    "rule-set:private_domain,cn_domain":
      - https://223.5.5.5/dns-query
      - https://120.53.53.53/dns-query
  fake-ip-filter:
    - "+.lan"
    - "+.local"
    - "time.*.com"
    - "time.*.gov"
    - "ntp.*.com"
    - "+.msftconnecttest.com"
    - "+.msftncsi.com"
    - "localhost.ptlogin2.qq.com"
    - "+.stun.*.*"
    - "+.stun.*.*.*"
```

### 3. `fake-ip` vs `redir-host` 怎么选，以及怎么根治“小地球假断网”

日常桌面端开启 TUN，**无脑优先用 `fake-ip`**。它的机制很聪明：浏览器一问 `google.com` 的 IP，Mihomo 压根不等远端 DNS 回包，1 毫秒内直接塞给系统一个保留段的假 IP（`198.18.x.x`），紧接着浏览器拿着假 IP 发请求进 TUN 网卡，Mihomo 查表换回 `google.com` 直接丢给远端海外节点去解析并建连。既省了本地等待时间，又把海外 DNS 泄漏堵得严严实实。

而 Windows 任务栏变“小地球”（假断网）、QQ 快捷登录连不上、游戏语音 STUN 穿透失败，全是因为这些程序对 `198.18.x.x` 这种假 IP 过敏。只要像上面模板里那样，把 `+.msftconnecttest.com`、`+.msftncsi.com`（微软联网检测域名）、`localhost.ptlogin2.qq.com` 和 STUN 域名塞进 `fake-ip-filter`，让它们拿真实 IP，问题立马消失。只有极少数老旧企业内网客户端加完白名单依然抽风时，才需要临时把 `enhanced-mode` 降级成 `redir-host`。

### 4. 三步自测：怎么确认你的 Mihomo 分层 DNS 真的生效且没泄漏

配置写完别光靠感觉“好像变快了”，花三十秒自己验一遍才心里踏实：
1. **验 `fake-ip` 是否成功接管**：开着 TUN 模式，打开 PowerShell 敲一句 `nslookup github.com`。如果返回的 IP 地址是 `198.18.x.x` 这个网段里的假 IP，说明系统 DNS 已经被 Mihomo 稳稳截进了 `fake-ip` 引擎；如果返回的是一串公网真实 IP，而且你在前端“日志”里压根没看到这条 DNS 请求，多半是你的 Windows 网卡上手动写死了第三方 DoH，或者浏览器开启了自带的“安全 DNS（DoH）”绕过了系统的 53 端口。去浏览器设置里把“使用安全 DNS”关掉（让 Mihomo 统一做加密 DoH 解析），`fake-ip` 立刻生效。
2. **验国内直连有没有拿错海外 CDN**：在 PowerShell 敲 `nslookup www.bilibili.com`（或者看看“连接”面板里打开国内视频网站时命中的规则和目标 IP），确认它命中了 `cn_domain` 或 `DIRECT`，并且解析出来的 IP 归属地是你所在的国内运营商省份，而不是绕去美国或新加坡的节点。
3. **验海外请求有没有 DNS 泄漏**：浏览器打开常规的 DNS 泄漏检测页（例如 `browserleaks.com/dns` 或 `ipleak.net`），看下面列出来的 DNS 出口服务器列表。理想状态是列表里**只出现你所选海外代理节点所在地区（或你配的海外 DoH 节点）的解析器**，绝不夹杂国内三大运营商的本地宽带 DNS 地址。如果混进了本地宽带 DNS，回头查两处：一是 `tun` 里的 `dns-hijack` 有没有写全 `any:53` 和 `tcp://any:53`，二是 `dns` 里的 `respect-rules: true` 有没有打开。

## 六、进阶实战：策略组拆分、链式代理与覆写脚本持久化

把规则集、嗅探和 DNS 底座打牢后，Mihomo 最好玩的本事才刚露头——**按业务精细治理流量，而且永远不怕机场自动更新订阅把你的心血覆盖掉**。

### 1. 四层策略组拆分与组类型选型

别把所有海外流量都扔进一个大杂烩组里。流媒体挑地区、AI 平台挑 IP 纯净度、开发仓库挑长连接不断线，拆成四层最舒服：

| 策略组层级 | 覆盖范围 | 推荐组类型 | 实战操作习惯 |
| :--- | :--- | :--- | :--- |
| **直连与内网层** | 私有地址、公司内网、国内域名/IP、BT/网盘进程 | `DIRECT` | 永远压在规则表最上方，确保国内业务零绕行、不烧机场流量 |
| **专用地区业务层** | AI 平台、特定流媒体、跨境电商后台 | `select`（纯手动定死） | 挑一个干净的美国或日本节点锁死，绝不挂短间隔自动测速，防止出口 IP 横跳触发风控封号 |
| **日常海外兜底层** | 其余公网海外流量（`MATCH`） | `fallback`（故障转移）或 `select` | `fallback` 平时死守排第一的顺手节点，只有它彻底断连才自动切下一个，比 `url-test` 稳得多 |
| **拦截与排障层** | 特定问题 UDP 443 或已知恶意追踪域 | `REJECT` / `REJECT-DROP` | 宁缺毋滥，别乱塞几十万条激进广告清单，容易把正常验证码、支付回调误杀 |

顺便提醒一句：`load-balance`（负载均衡）听着高级，但日常上网千万别开——它会把你打开同一个网页时的 API 请求和图片请求轮流扔给不同地区的节点，网站后端一看你的登录态一秒钟在新加坡、下一秒在日本，直接把你踢下线。

### 2. Dialer-Proxy 链式代理：机场中转 + 自建纯净落地 IP

这是很多开发者和重度 AI 用户的终极杀招：机场节点中转快、晚高峰稳，但万人骑的出口 IP 容易被 AI 平台或银行弹验证码；自己买一台海外冷门小鸡 IP 很干净，但从国内直连晚高峰丢包卡成 PPT。

在 Mihomo 里，用 `dialer-proxy` 一行字段就能把两者的优点合二为一——让流量先走机场的优质中转节点过跨境段，再无缝套进你的自建落地节点出公网：

```yaml
proxies:
  - name: "自建纯净美国落地"
    type: vless
    server: your-clean-vps.example.com
    port: 443
    uuid: 00000000-0000-0000-0000-000000000000
    network: tcp
    tls: true
    udp: true
    flow: xtls-rprx-vision
    servername: www.example.com
    client-fingerprint: chrome
    reality-opts:
      public-key: "YOUR_PUBLIC_KEY"
      short-id: "YOUR_SHORT_ID"
    # 核心开关：直接指向机场里的策略组名，切换前置节点时链式路径自动跟着变
    dialer-proxy: "香港中转组"
```

用链式代理只需要盯紧两个细节：
- `dialer-proxy` 可以填单个节点名，更推荐填**机场的策略组名**（比如 `"香港中转组"`），以后哪怕前置某个香港节点挂了，你在界面切一下中转组，落地节点立刻跟着复活，不用改配置文件；
- 如果你的落地节点用的是 Hysteria2 或 TUIC 这类基于 UDP 的协议，前置中转节点也必须支持 UDP 转发，否则链式握手会直接超时。稳妥起见，落地节点优先用 TCP 承载的 VLESS Reality 或 Trojan，兼容性几乎百发百中。

### 2.5 用 `proxy-providers` 本地聚合多机场，顺手过滤高倍率与广告伪节点

不少老玩家手里同时备着一主一备两家机场，但又不放心把带着个人 Token 的订阅地址贴给网上的陌生订阅转换网站。Mihomo 原生的 `proxy-providers` 直接就能在本地把多家订阅拉下来统一编组，还能靠 `filter` 和 `exclude-filter` 两个正则开关自动洗干净节点列表：

```yaml
proxy-providers:
  Main_Sub:
    type: http
    url: "https://你的主力机场订阅链接"
    interval: 86400
    path: ./providers/main_sub.yaml
    health-check:
      enable: true
      url: https://www.gstatic.com/generate_204
      interval: 600
      lazy: true
    override:
      additional-prefix: "[主力] "
  Backup_Sub:
    type: http
    url: "https://你的备用机场订阅链接"
    interval: 86400
    path: ./providers/backup_sub.yaml
    health-check:
      enable: true
      url: https://www.gstatic.com/generate_204
      interval: 600
      lazy: true
    override:
      additional-prefix: "[备用] "

proxy-groups:
  - name: "日常优选"
    type: fallback
    use: [Main_Sub, Backup_Sub]
    filter: "(?i)香港|HK|日本|JP|新加坡|SG"
    exclude-filter: "(?i)剩余|到期|官网|重置|x[3-9]|x10|倍率"
```

这里藏着三个非常省心的细节：一是给两家订阅各自加上 `additional-prefix`（前缀），避免两家机场都有一个叫 `香港 01` 的节点导致重名冲突；二是打开 `lazy: true`，这样只有当你实际用到这个策略组时内核才会去后台测健康状态，平时闲置不浪费一丁点探测流量；三是用 `exclude-filter` 一把剔掉“剩余流量/官网提示”伪节点和 `x3` 以上的高倍率节点，防止手滑选中大倍率专线一夜烧穿流量包。

### 3. 用 JS 覆写脚本持久化你的 Mihomo 调优

在 Clash Verge Rev 等现代前端里，千万别直接点开机场订阅 YAML 改来改去——明天订阅一自动更新，改的东西全灰飞烟灭。把上面的安全边界、Sniffer、分层 DNS 和规则置顶封装进前端的 **全局扩展脚本（Script）** 里，无论换哪家机场，导入即自动武装完毕：

```javascript
function main(config, profileName) {
  // 1. 锁死安全边界，启用底层并发与统一延迟
  config["allow-lan"] = false;
  config["unified-delay"] = true;
  config["tcp-concurrent"] = true;
  config["global-client-fingerprint"] = "chrome";

  // 2. 注入经过校验的 Sniffer 配置
  config.sniffer = {
    enable: true,
    "force-dns-mapping": true,
    "parse-pure-ip": true,
    "override-destination": true,
    sniff: {
      HTTP: { ports: [80, "8080-8880"], "override-destination": true },
      TLS: { ports: [443, 8443] },
      QUIC: { ports: [443, 8443] }
    },
    "skip-domain": ["Mijia Cloud", "+.push.apple.com"],
    "skip-dst-address": ["192.168.0.0/16", "10.0.0.0/8"]
  };

  // 3. 确保内网与高频下载进程置顶直连
  const topRules = [
    "IP-CIDR,192.168.0.0/16,DIRECT,no-resolve",
    "IP-CIDR,10.0.0.0/8,DIRECT,no-resolve",
    "PROCESS-NAME,qbittorrent.exe,DIRECT",
    "DOMAIN-SUFFIX,steamcontent.com,DIRECT"
  ];
  config.rules = [...topRules, ...(config.rules || [])];

  // 4. 补齐 fake-ip-filter 防止 Windows 小地球假断网
  if (config.dns) {
    const mustBypass = [
      "+.lan",
      "+.local",
      "+.msftconnecttest.com",
      "+.msftncsi.com",
      "time.*.com",
      "ntp.*.com"
    ];
    const orig = config.dns["fake-ip-filter"] || [];
    config.dns["fake-ip-filter"] = Array.from(new Set([...orig, ...mustBypass]));
  }

  return config;
}
```

## 七、Windows 全场景联动：命令行、WSL2、Docker、UWP 与游戏

Mihomo 内核配顺之后，Windows 上平时最爱掉链子的开发环境和游戏场景其实一通百通，照着场景对号入座就行：

### 1. PowerShell、Git、npm 与 Python

- **开着 TUN 模式时**：终端里的 `git`、`npm`、`pnpm`、`pip`、`uv`、`cargo` 全都会被 WinTUN 虚拟网卡透明接管，命中 Mihomo 的 `cn_domain` 规则走国内镜像直连，命中海外仓库走代理。**最容易踩的坑是开了 TUN 又在 `.gitconfig` 或 `.npmrc` 里留着以前写死的旧端口代理**，两者撞车反而报错，开 TUN 前顺手清理掉历史硬编码。
- **公司电脑受限只能开系统代理时**：在当前 PowerShell 窗口临时注入环境变量（关窗即失效，不污染全局）：
```powershell
$env:HTTP_PROXY = "http://127.0.0.1:7897"
$env:HTTPS_PROXY = "http://127.0.0.1:7897"
$env:NO_PROXY = "localhost,127.0.0.1,::1,192.168.0.0/16,10.0.0.0/8"
```
Git 可以精准绑定单域名（例如只代理 GitHub、不影响公司内网 GitLab）：
```powershell
git config --global http.https://github.com.proxy http://127.0.0.1:7897
```
（换端口或转用 TUN 时，一定记得用 `git config --global --unset http.https://github.com.proxy` 撤掉。）

### 2. WSL2 与 Docker

Windows 11（22H2 及以上）直接在 `C:\Users\<用户名>\.wslconfig` 里启用镜像网络模式：

```ini
[wsl2]
networkingMode=mirrored
dnsTunneling=true
autoProxy=true
```

PowerShell 执行 `wsl --shutdown` 重启后，WSL2 和宿主机共用网络栈，直接共享 Mihomo 的 TUN 虚拟网卡或 `127.0.0.1` 代理端口，完全不用为了 WSL2 打开高危的 `allow-lan: true`。如果你还在用 Windows 10（不支持镜像模式），优先在宿主机开 Mihomo 的 TUN 模式让 WSL2 流量自然落入宿主机路由；实在不能开 TUN，再通过 WSL2 内的默认网关 IP 指向宿主机端口，并在 Windows 防火墙里只对 `vEthernet (WSL)` 虚拟网卡放行入站。

Docker Desktop 拉取海外镜像，在 `Settings → Resources → Proxies` 填入 `http://127.0.0.1:7897` 并把私有镜像仓库加进 Bypass；如果是在 WSL2 内直接跑原生 `dockerd` 服务，则需要在 `/etc/systemd/system/docker.service.d/http-proxy.conf` 中配置守护进程代理并重启 `docker`。

### 3. UWP 微软商店、Steam 与 PC 游戏

- **UWP 应用（微软商店、Xbox、OneDrive）**：因为 AppContainer 沙盒默认拦截本地 `127.0.0.1` 回环，只开系统代理时会无限转圈。要么直接上 Mihomo TUN 模式一步到位，要么用前端自带的“UWP 解除回环工具”把对应应用勾上放行。
- **IDE（VS Code / Cursor / JetBrains）与浏览器代理扩展避坑**：很多开发者从旧工具切过来后，浏览器里还挂着 SwitchyOmega，或者 VS Code 的 `settings.json` 里写死了 `http.proxy`。一旦你开启了 Mihomo 的 TUN 模式，**请立刻把 SwitchyOmega 切回“直接连接”并清空 IDE 里手填的代理地址**——在 TUN 接管全系统的前提下，应用层再套一层手动代理只会制造莫名其妙的端口拒绝连接报错。如果你平时需要用 VS Code Remote-SSH 连海外测试机，开着 TUN 时 SSH 流量会自动走 Mihomo 规则；如果受限于公司环境只能开系统代理，可以在 `C:\Users\<用户名>\.ssh\config` 里给对应主机配 `ProxyCommand connect -S 127.0.0.1:7897 %h %p`（Git for Windows 自带 `connect.exe`），照样稳稳走代理。
- **Steam 与游戏语音**：逛 Steam 商店、连 Discord 语音必须开 TUN 且选用支持 UDP 的节点；同时务必把 `steamcontent.com`、`dl.steam.clngaa.com` 置顶为 `DIRECT`，防止下个几十 GB 的游戏更新直接把机场流量榨干。如果你同时用网易 UU、雷神等专业游戏加速器，开加速器前请先关掉 Mihomo 的 TUN 开关，免得两套虚拟网卡互相打架丢包；打国服游戏遇到反作弊驱动拦截，直接把游戏主程序 `.exe` 写进 `PROCESS-NAME,...,DIRECT` 或切直连即可。

## 八、常见报错逐条排查与长期维护底线

调教 Mihomo 时遇到网页打不开或内核罢工，别急着重启电脑，打开前端的 **“日志（Logs）”**（把日志级别临时切到 `info`）和 **“连接（Connections）”** 面板，对照下面这张真实报错速查表，基本三分钟就能定位病根：

| 日志报错或真实症状 | 背后原因 | 怎么一步到位修好 |
| :--- | :--- | :--- |
| **`unsupported proxy type` 或解析订阅直接报错** | 机场下发了较新协议（如 AnyTLS/新版参数），当前 Mihomo 内核版本过老 | 在前端内核设置里升级到最新 Mihomo 稳定版；若已是最新稳定版，按需临时切至 Mihomo Alpha |
| **启动后所有节点全超时，日志反复提示无法解析节点域名** | 开启了 `respect-rules: true` 却漏配或配错了 `proxy-server-nameserver`，引发 DNS 死循环 | 在 `dns:` 中明确指定可直连的国内解析器给 `proxy-server-nameserver`（如 `https://223.5.5.5/dns-query`） |
| **`rule-provider` 拉取失败或一直用旧规则** | 规则集 URL 指向 GitHub Raw，本地网络直连 GitHub 超时 | 给 `rule-providers` 对应项加上 `proxy: 节点选择` 让其借道代理拉取，或手动放好首次缓存的 `.mrs` 文件 |
| **`x509: certificate has expired` 或 `not yet valid`** | Windows 系统时间漂移或时区不对，导致 TLS 证书和 Reality 握手直接拒连 | 打开 Windows“设置 → 时间和语言 → 立即同步”，把误差压回 30 秒以内 |
| **`bind: Only one usage of each socket address`** | `mixed-port` 或 `external-controller` 端口被其他软件占坑 | PowerShell 跑 `netstat -ano | findstr :7897` 查占用进程，或把混合端口改成 `17897` 等高位端口 |
| **国内网站图片加载极慢，连接日志里显示国内域名走了海外节点** | `cn_domain` 规则集未生效、DNS 没配 `direct-nameserver`，或规则顺序把宽泛代理规则放前面了 | 在“连接”页搜该域名看 `Rule` 列，检查 `cn_domain` 和 `direct-nameserver` 是否就位并调整规则顺序 |
| **明明配了域名规则，连接日志里 `Host` 却只显示纯 IP** | 目标软件绕过系统 DNS 直接连 IP，且未开启 `sniffer` | 在配置中开启 `sniffer` 并确保 `parse-pure-ip: true` 与 `override-destination: true` 已启用 |
| **链式代理（`dialer-proxy`）选中后一直超时连不上** | 前置中转组名拼写不一致，或 UDP 落地节点挂在了不支持 UDP 转发的前置中转上 | 核对 `dialer-proxy` 名字与策略组名完全一致（区分大小写）；UDP 落地换支持 UDP 的前置，或改用 TCP 协议落地 |
| **打开海外冷门网页首屏要等好几秒才出内容** | `cn_ip` 或 `IP-CIDR` 规则末尾漏写了 `no-resolve`，触发了不必要的本地 DNS 解析 | 给所有 IP 类规则统一补上 `,no-resolve`，重新加载配置后测速立刻顺滑 |

除了查报错表，平时碰到“网页没报错、但就是转圈加载极慢”的软故障，把前端的 **“连接（Connections）”面板** 和浏览器 **F12 开发者工具（Network → Timing）** 放左右两屏对照看，十秒就能拍板：如果 Timing 里大头耗在 `DNS Lookup`，回头查 `dns` 分层和 `fake-ip`；如果耗在 `SSL/TLS` 握手，通常是当前节点被限速或 QUIC UDP 丢包，换节点或按第四节屏蔽代理侧 UDP 443；如果“连接”面板里显示 `Rule` 命中的是 `DIRECT` 而你访问的是海外网站，别换节点，直接去覆写里给这个域名补一条置顶代理规则就行。

如果排完这些依然全网断连，建议先临时禁用自定义覆写脚本退回机场原始配置，再对照 [机场连接失败排查指南](/guides/airport-connection-failure-troubleshooting/) 逐层检查系统代理和网卡状态。想横向对比 Mihomo 和 Xray、sing-box 的日常体验，也可以顺路看看 [V2RayN 机场使用教程](/guides/v2rayn-airport-tutorial/) 和 [客户端中心](/clients/)。

最后留四条长期维护 Mihomo 的底线，照着守能省掉绝大多数糟心事：
1. **外部规则集只用信誉透明的开源仓库**：像 `MetaCubeX/meta-rules-dat` 这类公开可审计的源可以放心挂自动更新；千万别为了图省事把陌生博客里的第三方规则集链接直接贴进 `rule-providers`，一旦源站被篡改，你的敏感流量可能被静默重定向。
2. **别贪多叠加好几套超大规则集**：规则不是越多越好，一套精简的 MRS 规则集足够覆盖 99% 的日常场景，胡乱叠加几份十万行文本规则只会拖垮内存还互相打架。
3. **坚持官方渠道校验内核**：无论是前端自动更新还是手动替换 `mihomo.exe`，认准 `MetaCubeX/mihomo` 官方 Releases 并核对 SHA-256。
4. **改配置前随手留一份备份**：大改 DNS、Sniffer 或覆写脚本前，在前端导出一次配置快照；真改崩了三秒还原，心态稳得很。
