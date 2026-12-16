---
title: "sing-box完整指南：新一代通用代理平台内核架构、规则集与生态演进"
description: "深度解析 sing-box 通用代理平台的设计哲学、单二进制全协议架构、二进制 Rule-set 规则集机制、精细化 DNS 分流引擎，以及相比 Clash/Xray 的核心优势与迁移配置要点。"
slug: "sing-box-complete-guide"
category: "protocols"
categoryLabel: "协议百科"
primaryKeyword: "sing-box机场"
secondaryKeywords: ["sing-box", "sing-box内核", "sing-box规则集", "SRS规则集", "sing-box配置", "通用代理平台"]
archiveCode: "ART-023"
publishedAt: "2026-12-16"
updatedAt: "2026-12-16"
answerFirst: "sing-box 并非某一种单一的加密传输协议，而是由 SagerNet 社区主导开发的新一代通用代理平台内核（Universal Proxy Platform）。它以极低内存占用、强类型 JSON 配置与高度模块化架构著称，在单一核心内原生集成了 Shadowsocks（含 AEAD-2022）、VMess、VLESS、Trojan、REALITY、Hysteria2、TUIC、WireGuard 等几乎全部现代代理协议，并通过二进制编译规则集（.srs）与独立路由式 DNS 引擎彻底解决了传统客户端在移动端（尤其是 iOS）内存溢出与规则加载缓慢的顽疾，已成为当前机场与跨平台客户端生态演进的重要基准。"
featured: false
relatedSlugs: ["vless-protocol-guide", "trojan-airport-guide", "shadowsocks-ss-airport-guide", "proxy-protocols-comparison"]
faqs:
  - question: "sing-box 是一种新的代理协议，还是类似 Clash/Xray 的代理内核？"
    answer: "sing-box 是代理内核平台，而不是单一传输协议。就像 Xray-core 或 mihomo（Clash Meta）一样，它既可以作为用户端的全平台代理核心运行，也可以作为机场服务端部署。之所以很多服务商提供“sing-box 订阅”或被称为“sing-box 机场”，是因为它们会针对 sing-box 的标准 JSON 配置格式下发包含现代协议（如 VLESS+REALITY、Hysteria2、SS AEAD-2022）与规则集的专属订阅。"
  - question: "为什么说 sing-box 特别适合 iOS、Android 和低内存路由器？"
    answer: "传统客户端加载庞大的 GeoSite/GeoIP 数据库或数万条明文规则时，往往会瞬间占用上百 MB 内存，极易触发 iOS 系统 Network Extension（50MB 严格内存上限）的强制崩溃（OOM）。sing-box 推出了二进制预编译规则集（.srs 格式）并移除了冗余历史协议包袱，内存占用与启动耗时大幅降低，在移动设备与嵌入式路由器上稳定性优势非常明显。"
  - question: "sing-box 为什么不支持 ShadowsocksR（SSR）和老旧加密方式？"
    answer: "sing-box 的设计原则是“面向现代协议与密码学安全基线”，主动拒绝背负过时的历史包袱。对于早已停更、存在明显安全与特征漏洞的 ShadowsocksR 以及传统 SS 流加密，sing-box 选择不予实现，从而保持代码库精简、审计清晰与运行时高性能。"
  - question: "普通用户必须手写复杂的 sing-box JSON 配置文件吗？"
    answer: "不需要。虽然 sing-box 原生配置为结构化 JSON，但现在绝大多数主流机场已直接提供一键导入的 sing-box 订阅链接，或可通过订阅转换工具自动生成配置；同时市面上也有 SFI（iOS）、SFA（Android）、SFM（macOS）、Hiddify、GUI.for.SingBox、nekoray/v2rayN 等图形化客户端负责可视化管理。"
sources:
  - "sing-box Official Documentation: Configuration, Route & Rule-set Specification"
  - "SagerNet GitHub Repository: sing-box Architecture & Release Notes"
  - "mihomo (Clash Meta) vs Xray-core vs sing-box Feature Reference"
  - "RFC 8484 (DoH) & RFC 9000 (QUIC) Standards Implemented in sing-box"
---

## 先把误区掰正：sing-box 不是新协议，它是来终结内核割裂的“大一统底座”

这两年逛机场面板或者看客户端教程，你会频繁碰到“sing-box 机场”“sing-box 订阅”这些字眼，很多刚入坑的朋友下意识以为它和 VLESS、Trojan 一样，是一种最新发明的加密代理协议。

先把概念钉死：**sing-box 不是某一种具体的传输协议，而是由 SagerNet 社区主导的新一代通用代理平台内核（Universal Proxy Platform）**。它跟 `Xray-core`、`mihomo`（Clash Meta）站在同一个层级上——既能塞进你的手机、电脑和路由器里当客户端核心，也能直接跑在海外 VPS 上当多协议服务端。

为什么短短几年，整个代理生态都在疯狂向 sing-box 靠拢？回头看看几年前那种令人抓狂的碎片化局面就懂了：
- 想跑最新的 VLESS + REALITY，你得用 `Xray-core`；
- 想用舒服的规则分流和可视化测速面板，你得切去 `Clash`；
- 晚高峰公网丢包严重，想挂个基于 QUIC 的 Hysteria2 或 TUIC，又得单开一个专用命令行客户端；
- 想把某些 AI 服务或公司内网流量顺手路由进 WireGuard / Cloudflare WARP，还得再切一套 VPN 软件；
- 最要命的是苹果全家桶（iOS / macOS / Apple TV）和 Android，以前各家客户端自己魔改移植内核，新协议经常落后大半年，iPhone 上还动不动因为规则太大触发 50MB 内存上限闪退。

sing-box 干的事非常直接：用 Go 语言从零重写一套干净、极低内存、强类型模块化的通用连接管线，**把几乎全部现代代理协议（TCP 系 + QUIC 系 + WireGuard 组网）、二进制压缩规则集（`.srs`）和独立规则化 DNS 引擎塞进同一个可执行文件里**，顺手还官方维护了 iOS（SFI）、macOS（SFM）、Apple TV（SFT）和 Android（SFA）全套图形化 App。

下面我们不念官方说明书，直接拆开 sing-box 的五段式运行管线、`.srs` 救命内存账、Hysteria2/TUIC 与 `detour` 链式落地、移动端省电与桌面端吞吐取舍，一直聊到最让新手抓狂的版本破坏性变更（Breaking Changes）和一线真实报错排障。

---

## 拆开 sing-box 的五段式数据管线：一条请求在里面怎么跑？

如果你打开一份 sing-box 的 JSON 配置文件，第一眼可能会被它严谨的嵌套层级吓到。但只要把它的五个顶层模块当成一条工厂流水线来看，逻辑其实比 Clash 的 YAML 还要清晰直白：

`入站接管 (Inbounds)` → `协议嗅探与 DNS 决策 (Route Actions + DNS)` → `布尔逻辑分流 (Route)` → `多协议或链式出站 (Outbounds)` → `状态缓存与面板接口 (Experimental)`

### 1. 入站模块（Inbounds）与三种 TUN 虚拟网卡栈的真实差异

入站负责把操作系统或局域网设备的流量接进 sing-box。除了传统的 `mixed`（同时监听 HTTP 和 SOCKS5 代理端口）以及 Linux 软路由用的 `tproxy` / `redirect` 透明代理之外，现代桌面端和移动端最核心的入站就是 **`tun` 虚拟网卡模式**（接管整机流量，连不走系统代理的终端工具、游戏和 App 都能一网打尽）。

sing-box 在 TUN 模式下提供了三种底层协议栈（`stack`），选错一个，吞吐和稳定性差距极大：
- **`system` 栈**：直接把虚拟网卡截获的数据包交给操作系统的原生 TCP/IP 协议栈处理。优点是**吞吐极高、延迟最低、CPU 占用极小**，在桌面端跑千兆宽带几乎没有瓶颈；缺点是强依赖系统网络栈行为，在部分权限受限的容器环境、特殊防火墙配置或移动端沙盒里容易水土不服。
- **`gvisor` 栈**：完全在 sing-box 进程内部跑一套 Google 开源的纯用户态 Go 语言 TCP/IP 协议栈。优点是**兼容性与环境隔离度拉满**，不管宿主系统防火墙多奇葩，都能稳稳跑通；缺点是所有数据都要在用户态多绕一圈内存拷贝，高带宽大文件下载时的 CPU 占用和内存峰值明显高于 `system` 栈。
- **`mixed` 栈（桌面端首选）**：极其聪明的折中方案——**TCP 流量走 `system` 栈**保住千兆级吞吐和低 CPU 占用，**UDP 流量走 `gvisor` 栈**确保各种复杂游戏的 NAT 映射和 DNS 包精准转发。Windows、macOS 和 Linux 桌面端开启 TUN 时，闭着眼选 `mixed` 就对了。

顺带提两个 TUN 入站的隐蔽参数坑：第一，`mtu`（最大传输单元）在桌面端 `system`/`mixed` 栈下默认常设为 `9000` 以减少大包分片开销，但在部分老旧路由器、特定 5G 蜂窝网络或嵌套 WireGuard 场景下，过大的 MTU 会引发网页半加载卡死，遇到怪病时把 TUN 的 `mtu` 降到 `1500` 或 `1400` 测试往往立竿见影；第二，`strict_route: true` 会通过更严格的路由表规则防止流量绕过 TUN 泄漏，但在某些需要同时连公司内网 VPN 或本地虚拟机的电脑上可能会把内网段也劫走，这时需要用 `route_exclude_address` 把公司内网或局域网段明明白白排除出去。

### 2. 出站模块（Outbounds）：全现代协议原生集成与 uTLS 统一封装

出站决定了流量怎么发往海外节点。sing-box 最爽的一点是**零外挂插件**——不需要像老年代那样在后台偷偷拉起一个 `obfs-local` 或 `hysteria.exe` 子进程，所有现代协议全都是原生 Go 代码直接编译在同一个核心里：

- **专线与轻量主力**：[Shadowsocks](/guides/shadowsocks-ss-airport-guide/)（完整支持现代 SIP022 AEAD-2022，包括多用户 EIH）；
- **标准 TLS 与高隐蔽直连主力**：[Trojan](/guides/trojan-airport-guide/)、[VLESS（含 XTLS-Vision 与 REALITY）](/guides/vless-protocol-guide/)、[VMess（强制 AEAD）](/guides/v2ray-vmess-airport-guide/)；
- **QUIC / UDP 弱网抗丢包新锐**：**Hysteria2**、**TUIC v5**（原生跑在 QUIC 之上）；
- **VPN 与组网出站**：原生内置 **WireGuard**、**SSH** 与 **Tor**，可以直接在一条配置文件里把 AI 服务或特定内网段分流给 WireGuard / Cloudflare WARP；
- **策略组也是出站**：在 sing-box 里，`selector`（手动选节点）和 `urltest`（定时测速自动优选）跟普通代理节点一样都写在 `outbounds` 数组里，结构极度统一。

同时，sing-box 对 **uTLS 指纹伪装**做了高度统一的抽象：无论是 Trojan、VLESS、VMess 还是 REALITY，只要在出站的 `tls.utls` 里把 `enabled` 设为 `true`、`fingerprint` 设为 `chrome` / `safari` / `randomized`，发出去的 TLS 1.3 ClientHello 就会自动带上真实浏览器的 GREASE 值和扩展排布，告别 Go 标准库自带的 JA3/JA4 指纹暴露。

除了 uTLS 之外，sing-box 在传输安全层还率先跟进了 **ECH（Encrypted Client Hello，RFC 9460 演进特性）** 的实验性支持。熟悉 TLS 握手的朋友都知道，哪怕到了 TLS 1.3，证书链已经加密了，但握手第一枪 ClientHello 里的目标域名 **SNI 依然是明文**；而 ECH 通过从 DNS HTTPS 记录里提前获取边缘服务器（如 Cloudflare）的公钥，直接把真正要访问的内部 SNI 加密藏进外层公共 SNI 壳里。虽然目前 ECH 的广泛落地仍依赖上游 DNS 与 CDN 基础设施配合（且部分网络对 ECH 特征存在针对性观察），但 sing-box 已经把底层协议栈铺好，等外围生态彻底成熟时只需改几行 JSON 就能平滑切换，这正是统一现代内核的前瞻价值所在。

至于很多人问的“sing-box 为什么不支持 [ShadowsocksR (SSR)](/guides/shadowsocksr-ssr-airport-guide/) 和老旧 `rc4-md5` / `aes-256-cfb` 流加密”，答案很干脆：作者团队刻意划死了密码学安全底线，拒绝为了几年前早已淘汰的不安全协议把新内核的代码库弄脏。顺带提醒一句：sing-box 虽然支持 **`sing-mux`（`smux`）** 多路复用，但除非服务端明确开启了配套的 `smux` 接收，否则普通机场节点**千万别在出站里乱开 `multiplex`**，开错了只会当场断流。

### 3. 路由引擎（Route）：从线性匹配升级为布尔逻辑 + 路由动作

老一代代理工具的路由表就像一张死板的流水账，一条条按顺序往下扫，想表达复杂条件非常别扭。sing-box 的路由引擎有两个堪称降维打击的设计：

1. **原生布尔逻辑组合（`logical`）**：支持用 `and` / `or` 嵌套以及 `invert: true`（取反）把任意维度拧成一条规则——比如“目标 IP 不在中国大陆 **且** 目标端口是 443 **且** 传输协议是 UDP（QUIC）”，直接执行 `reject` 动作逼浏览器自动回退到稳定的 HTTP/2 TCP 连接；又或者在桌面端/Android 上直接按进程名（`process_name`）或包名（`package_name`）精准指定“只有这个游戏或开发工具走某条专线节点”。
2. **现代路由动作体系（Route Actions，1.11+ 核心演进）**：早期 sing-box 把协议嗅探（`sniff`）写在入站里，把 DNS 劫持写成一条指向特殊 `dns` 出站的规则。从 1.11 版本开始，sing-box 把这些全部统一成了路由规则里的 `action` 字段：
   - `action: "sniff"`：自动嗅探首包里的 TLS SNI、HTTP Host 或 QUIC 域名，哪怕客户端发来的是裸 IP 连接也能精准还原出真实域名再分流；
   - `action: "hijack-dns"`：拦截设备发出的 53 端口 DNS 查询，直接送进 sing-box 内部的独立 DNS 引擎；
   - `action: "resolve"`：在需要按 IP 规则（如 `geoip-cn`）匹配前，显式触发一次域名解析；
   - `action: "route"` / `"reject"`：常规路由或直接拦截（如拦广告、禁 QUIC）。

这套动作模型把数据包从进门到出门的每一步生命周期写得清清楚楚，几乎消除了老版本里那种“到底先嗅探还是先 DNS 解析还是先匹配 IP”的玄学顺序 Bug。

### 4. 一等公民级 DNS 引擎：根治“国内网站变慢”和 DNS 泄漏

很多人挂上代理后觉得“海外网站挺快，怎么淘宝、B 站或者公司内网反而变慢了？”九成病根都在 DNS 上——国内域名被送去了海外 DNS 解析，返回了绕地球一圈的海外 CDN 节点 IP；或者海外域名先走了本地宽带运营商的 53 端口，不仅拿到污染的假 IP，还顺手暴露了你的访问记录。

sing-box 把 DNS 引擎提升到了和流量路由平起平坐的地位，用 **`dns.servers` + `dns.rules`** 两张表把解析权切得明明白白：
- **全现代加密 DNS 协议支持**：原生支持 UDP、TCP、DoT（DNS over TLS）、DoH（DNS over HTTPS）、DoQ（DNS over QUIC）甚至 HTTP/3；
- **显式分流，不靠猜**：把国内域名规则集（如 `geosite-cn`）明确指派给国内加密 DNS（如阿里 `223.5.5.5` 或腾讯 `119.29.29.29` 的 DoH），并且**强制给该国内 DNS 服务器加上 `detour: "direct"`**，保证国内域名查询绝对直连、拿回离你家最近的国内 CDN 节点；海外域名则默认走代理出站去请求海外 DoH（如 Cloudflare/Google DNS），彻底杜绝本地 DNS 污染和隐私泄漏。
- **FakeIP 与真 IP 的务实取舍**：sing-box 同样支持 **FakeIP**（拦截 DNS 查询，立刻吐一个 `198.18.0.0/15` 网段的假 IP 给操作系统，省掉一次跨国 DNS 往返等待，首包极快）。但在真实使用中，FakeIP 在桌面端容易让部分内网开发工具、局域网 SSH、Docker 容器或对真实 IP 有强校验的软件抽风；所以很多桌面老手宁可在电脑上用**真 IP 模式 + 分流加密 DNS**（甚至给国内 DNS 配上本地宽带的 `client_subnet` ECS），只把 FakeIP 留给追求极致低内存和快速响应的移动端或路由器。

把 sing-box DNS 引擎里最影响实际体验的四个进阶参数也顺手讲透，调对了能治好一大堆“莫名其妙慢半拍”的疑难杂症：
- **`strategy`（解析地址族策略）**：可选 `prefer_ipv4`、`prefer_ipv6`、`ipv4_only`、`ipv6_only`。如果你家宽带虽然分配了 IPv6，但运营商的 IPv6 跨境出口绕路或丢包严重，直接在 `dns` 顶层或具体规则里写上 `"strategy": "ipv4_only"` 或 `"prefer_ipv4"`，立刻把所有连接拉回稳健的 IPv4 通道。
- **`independent_cache`（独立 DNS 缓存）**：强烈建议设为 `true`。不开独立缓存时，不同 DNS 服务器查出来的同一个域名记录可能会互相覆盖污染；开启后每台 DNS 服务器维护自己的独立缓存桶，切分流规则或换节点出口时干净利落。
- **`client_subnet`（EDNS Client Subnet，ECS）**：当你用海外 DoH 解析某些同时在国内外都有节点的大型 CDN 域名时，如果海外 DNS 只看到你代理节点的海外 IP，可能会把你引流到绕地球半圈的冷门机房；通过 `client_subnet` 传入一个合适的地域网段提示，能显著改善 CDN 就近调度命中率。
- **`store_fakeip`（在 `cache_file` 中持久化 FakeIP 映射）**：只要你在移动端或路由器开了 FakeIP，务必在 `experimental.cache_file` 里同时打开 `store_fakeip: true`。这样重启 sing-box 或手机切网重连时，操作系统手里还攥着的那些旧 `198.18.x.x` 虚拟地址依然能对应回原来的真实域名，不会出现“重启代理后浏览器全线打不开、非得清缓存重开浏览器”的尴尬。

### 5. Experimental 模块：持久化缓存与无缝兼容 Clash 面板

在 `experimental` 里配好 `cache_file`（开启 `enabled: true` 和 `store_fakeip: true`）以及 `clash_api`，sing-box 就能在本地自动记住你上次手动选的节点、缓存在线下载的 `.srs` 二进制规则集，重启软件再也不用重新拉取规则或切回默认节点；同时暴露出标准 Clash RESTful API，你可以直接用浏览器打开 Zashboard、Metacubexd 或 Yacd 面板，像用 Clash 一样顺手测延迟、看实时连接和切节点。

---

## 二进制规则集（`.srs`）与 iOS 50MB 内存红线：移动端的救命稻草

如果说只能挑一个理由解释“为什么 iOS 和低配路由器玩家一旦用上 sing-box 就回不去了”，那绝对是 **Rule-set（`.srs` 二进制预编译规则集）**。

### 1. 传统 GeoSite / GeoIP 数据库为什么总把 iPhone 搞崩？

苹果对 iOS 系统上的第三方 VPN 扩展（Network Extension）划了一道极其严苛的硬红线：**整个代理核心进程常驻物理内存不能超过 50MB**。一旦超过 50MB，iOS 系统看都不看一眼，直接发信号把代理后台杀掉（你在手机上看到的现象就是：锁屏十分钟，屏幕右上角的 VPN 图标悄无声息消失了，微信推送和海外 App 全断网）。

在老一代内核里，一份全量 `geosite.dat` 加上 `geoip.dat` 动辄十几 MB 压缩文件，涵盖全球几百个网站的数万条域名规则、通配符和正则表达式。即便你的配置里只写了 `geosite:cn` 和 `geosite:openai` 两条规则，传统内核启动时也经常不得不把整张大表读进内存、反序列化、编译正则树，瞬间吃掉三四十 MB 甚至上百 MB 内存——在 16GB 内存的电脑上无所谓，放到只有 50MB 预算的 iOS 扩展或者只有 128MB 内存的百元路由器上，简直就是定时炸弹。

### 2. `.srs` 如何把内存和启动耗时砍到脚踝？

从 1.8 版本起，sing-box 干脆废弃了笨重的全量 `geoip.db` / `geosite.db`，全面转向按需加载的 **`.srs`（sing-box Rule-set）二进制预编译规则集**：
- **用啥下啥，绝不背废品**：你的分流只用到了国内域名、国内 IP、广告拦截和 AI 服务，就只引用这四个独立的 `.srs` 小文件，体积往往只有几十 KB 到几百 KB，其余用不到的几百个站点分类一字节都不进内存。
- **离线预编译成紧凑数据结构**：`.srs` 文件在发布前就已经由 `sing-box rule-set compile` 编译成了高度压缩的前缀树和紧凑二进制 IP 段。客户端加载时几乎不消耗 CPU 做正则解析，启动时间从好几秒压到几十毫秒，内存占用直降数倍。
- **远程静默热更新 + 本地持久化**：在 `route.rule_set` 里把类型设为 `remote`，配好 GitHub 或镜像源 URL 与 `update_interval: "1d"`，再配合 `cache_file`，sing-box 就会每天后台静默更新规则并落盘缓存，彻底告别手动替换 `dat` 文件的苦差事。

### 3. 进阶实战：自己编译私有 `.srs` 规则集与按进程精准分流

如果你是重度开发者或者对分流有洁癖（比如希望把公司的几十个私有内网域名、Git 仓库和特定 AI 接口全部归类成独立策略组，又不想在主配置文件里塞几百行乱糟糟的 `domain_suffix`），sing-box 的离线编译工具链用起来极其顺手：
1. 先建一个极简的明文规则源文件 `my-work.json`，里面按标准格式填好 `domain_suffix`、`domain_keyword` 和 `ip_cidr`；
2. 在终端执行一行 **`sing-box rule-set compile my-work.json -o my-work.srs`**，不到一秒就会吐出一个压缩到极致的二进制 `.srs` 文件；
3. 在主配置的 `route.rule_set` 里用 `"type": "local"` 引用它（或者传到自己的私有静态仓库用 `"type": "remote"` 同步给全家设备），再在 `route.rules` 里指派给指定出站组（比如 `clean-landing` 纯净落地出口）。

再配合桌面端的 **`process_name`**（例如把 `git.exe`、`ssh`、`code` 或某款游戏的客户端进程直接钉死走特定节点）和 Android 端的 **`package_name`**（按 App 包名做白名单或黑名单分流），你可以把全机流量切得像手术刀一样利落——国内银行 App、外卖软件和本地游戏压根不经过代理栈，海外 AI 工具走纯净独享出口，流媒体走高带宽节点，日常网页走低延迟专线，互不干扰。

---

## QUIC 新锐协议与原生 `detour` 链式代理：sing-box 的两把进阶利器

除了把传统 TCP 代理收拾得服服帖帖，sing-box 还把两个过去折腾起来极麻烦的进阶玩法，变成了配置文件里寥寥几行的原生能力。

### 1. Hysteria2 与 TUIC v5：晚高峰高丢包公网的“物理外挂”

用普通公网直连海外 VPS 的朋友都经历过晚高峰（20:00–23:30）的绝望：明明延迟也就 160ms，但跨国骨干网丢包率一飙到 10%–20%，哪怕你用的是最先进的 [VLESS + REALITY](/guides/vless-protocol-guide/) 或 [Trojan](/guides/trojan-airport-guide/)，照样卡成 PPT——原因不是协议被封了，而是底层 TCP 协议栈的拥塞控制（CUBIC/BBR）一检测到连续丢包，出于礼貌就会主动把发送窗口砍半降速。

sing-box 原生内置了两套建在 **UDP / QUIC（TLS 1.3）** 之上的现代协议来正面破局：
- **Hysteria2**：基于改造后的 QUIC 协议栈，外层完整伪装成标准 HTTP/3（同样支持类似 Trojan 的伪装网站回落抗主动探测）。核心杀招是 **Brutal 拥塞控制**——你在配置里声明本地宽带上下行带宽（`up_mbps` / `down_mbps`），它就会按目标速率硬核发包并针对性快速重传，完全不因为公网 15% 的随机丢包就怂着降窗，能把一条晚高峰本来只剩几 Mbps 的烂直连线路生生拉回几十甚至上百 Mbps。
- **TUIC v5**：更加忠实于标准 QUIC（RFC 9000）的轻量级协议，主打原生 **0-RTT 握手**、多路复用以及 **`native` 无队头阻塞 UDP 转发**（UDP 数据报通过 QUIC Datagram 帧独立发出，前面丢包绝不卡住后面的新语音包或游戏坐标包），在低延迟与联机游戏/语音场景下体验极佳。

**不过边界一定要讲实话**：国内部分地区的宽带运营商在晚高峰会对持续跑大流量的 UDP 443 或高位 UDP 端口实施定向 **UDP QoS 限速甚至间歇性丢弃**（俗称“Q 死 UDP”）。如果你在当地发现 Hysteria2 刚连上几秒飞快、一分钟后断崖式归零，那大概率是撞上了运营商的 UDP 限速策略。

针对这种单端口 UDP 限速，sing-box 在新版中已经原生支持了 Hysteria2 的 **端口跳跃（Port Hopping）** 机制：服务端通过 `iptables` / `nftables` 把一段连续 UDP 端口范围（比如 `20000:50000`）映射到同一个 Hysteria2 监听端口，客户端在出站配置里填上 `server_ports: ["20000:50000"]` 和 `hop_interval: "30s"`，每隔几十秒自动把连接无缝平滑迁移到新 UDP 端口上（借助 QUIC 原生的 Connection Migration 特性，换端口不断流），能有效缓解部分运营商对单条长时 UDP 会话的渐进式限速。

顺带提醒一个 Hysteria2 的常见误区：很多人看到配置里有个 **`obfs`（Salamander 混淆）** 选项，以为开了更隐蔽。其实恰恰相反——**开启 Salamander 混淆后，你的数据包就不再长得像标准 HTTP/3（QUIC），而是变成了纯高熵随机 UDP 流**，反而更容易触发白名单式 UDP 限速。除非你身处明确拦截标准 QUIC 握手但放行随机 UDP 的特殊环境，否则日常使用请保持关闭 `obfs`，让它老老实实伪装成标准 HTTP/3。

归根结底，这也是 sing-box 多协议混编最舒服的地方——**平时高丢包公网用 Hysteria2/TUIC（必要时开端口跳跃），一旦撞上运营商全端口限死 UDP，在面板里一秒切回同配置文件里的 Trojan 或 VLESS+REALITY 走 TCP 兜底，进退自如。**

### 2. 原生 `detour` 字段：零插件玩转“机场专线 + 独享纯净落地”二级套娃

做跨境办公、写代码调用海外 AI 接口或者看流媒体时，大家最常碰到一个两难：机场的 [IEPL/IPLC 专线](/routes/) 延迟低、晚高峰稳如狗，但万人骑的共享出口 IP 经常被风控弹验证码甚至封号；自己买一台海外冷门小厂 VPS 或静态住宅 IP 落地很干净，可从国内直接连过去晚高峰又慢得要死。

在 sing-box 里，不需要买中转机，也不需要敲复杂的 iptables 脚本，只需要在自己那台干净落地节点（比如一台自建的 SOCKS5、Shadowsocks、VLESS 或 WireGuard 出口）的 JSON 配置里加上短短一行：

```json
"detour": "机场专线组"
```

sing-box 就会自动在内存中完成二级套娃封装：**你的设备 → 机场专线入口 → 机场海外节点 → 你的独享纯净落地 IP → 目标网站**。既吃到了机场专线的过境低延迟，又向目标网站亮出了 100% 独享的干净 IP。

**这里有一个老手都常踩的隐蔽暗坑**：当你给第二跳落地节点配置了 `detour` 时，如果第二跳的 `server` 填的是**域名**（而不是纯 IP），一定要确认在 `outbounds` 或路由规则里给它配好了合适的 `domain_resolver`（或者干脆直接把第二跳服务器地址写成 IP），否则第一跳还没通、sing-box 又试图走代理去解析第二跳域名，很容易陷入“鸡生蛋蛋生鸡”的 DNS 解析死循环，日志直接报超时。

### 3. `urltest` 自动测速防抖与 WireGuard 落地出口的两个实战调优项

很多人在 sing-box 里把节点和链式代理配通了，用起来却总觉得“隔几分钟网页会卡顿一下，或者 IP 莫名其妙乱跳”——多半是下面两个细节没调好：

- **`urltest` 自动优选策略组千万别把参数设得太敏感**：`urltest` 有三个极其关键的防抖参数——`interval`（测速周期）、`tolerance`（延迟容差，单位毫秒）和 `idle_timeout`（空闲停止测速超时）。如果你把 `interval` 设成 `1m`、`tolerance` 设成 `10`，只要两个香港节点之间延迟波动了 15ms，sing-box 就会每隔一分钟把你的出口 IP 切来切去，不仅手机后台频繁唤醒掉电，而且正在登录的银行、AI 服务或流媒体平台会立刻因为出口 IP 剧烈跳变触发风控封号。稳妥的实战推荐是：`interval` 设成 **`10m` 到 `30m`**，`tolerance` 放宽到 **`50` 到 `100`**，`idle_timeout` 保持默认的 **`30m`**（不联网时自动停测省电）。
- **原生 WireGuard / Cloudflare WARP 落地出口的 `mtu` 与 `reserved` 坑**：用 sing-box 原生 `wireguard` 出站（或新版独立 `endpoints` 里的 WireGuard 端点）做链式纯净落地时，因为 WireGuard 跑在 UDP 封装之上且套在机场代理隧道里，外层已经吃掉了一截包头空间，如果把 WireGuard 的 `mtu` 保持在默认 `1408` 或 `1420`，经常会出现“能 ping 通、打得开小网页，但发图片、传文件或打开复杂网页直接卡死”的典型 MTU 黑洞现象。把 WireGuard 的 `mtu` 降到 **`1280`**（IPv6 标准最小安全 MTU）通常瞬间丝滑；如果是接 Cloudflare WARP，还要记得填对账号对应的 3 字节 `reserved` 字段（不同客户端导出的 Base64 `client_id` 需转为 3 个十进制整数数组），否则握手通过了却发不出业务包。

---

## 移动端功耗、桌面端吞吐与三大主流内核全维度对比

选内核不能只看参数表，把 **sing-box**、**`mihomo`（Clash Meta）** 和 **`Xray-core`** 放进同一个坐标系里横向比一比（协议层面的详细对比可看 [常见机场协议全维度对比](/guides/proxy-protocols-comparison/)）：

| 对比维度 | sing-box | mihomo (Clash Meta) | Xray-core |
| :--- | :--- | :--- | :--- |
| **核心定位** | 跨平台统一代理平台内核 | 桌面/路由生态最成熟的强分流内核 | 协议创新发源地与服务端主力 |
| **配置格式** | 严格强类型 **JSON** | 可读性强、支持注释的 **YAML** | 结构化 **JSON** |
| **现代协议覆盖** | **最全**（SS2022/VLESS/REALITY/Trojan/Hysteria2/TUIC/WG） | **极全**（紧跟 Xray 与 sing-box 全系新协议） | VLESS/Vision/REALITY/XHTTP 首发阵地；不含 Hysteria2/TUIC/WG |
| **内存与移动端表现** | **最优**（`.srs` 二进制规则集对 iOS 50MB 红线极友好） | 优秀（引入 `.mrs` 二进制规则集后大幅瘦身） | 较低（纯服务端与单协议转发极稳） |
| **机场原生订阅普及度** | 快速普及（技术型与头部机场普遍提供） | **全行业最高**（几乎 100% 机场默认提供 Clash YAML） | 较高（通用节点列表订阅） |
| **官方图形化客户端** | **官方亲儿子**（SFI / SFA / SFM / SFT） | 依赖第三方精品（Clash Verge Rev / FlClash） | 依赖第三方精品（v2rayN / v2rayNG） |
| **版本兼容稳定性** | 迭代激进，大版本常清理废弃字段 | 向后兼容性较好，老配置存活率高 | 向后兼容性较好 |

再按你手里的具体硬件算一笔功耗与吞吐账：
- **移动端（iOS / Android）续航与发热**：sing-box 在手机上的省电优势来自两头——一方面 `.srs` 规则集让常驻内存极低、GC（垃圾回收）频次极少，后台几乎不怎么唤醒大核；另一方面，只要你在配置里把 `urltest` 策略组的测速间隔设得克制一点（比如 `10m` 甚至 `30m`，别设成 `30s` 每半分钟把所有节点 ping 一遍），同时日常优先跑单层加密的 Trojan/VLESS/SS 节点，挂一整天的后台耗电几乎可以忽略不计。还要提醒一句：**如果手机在 5G 网络下长期跑高带宽 Hysteria2，因为 QUIC 跑在用户态 Go 协议栈且 Brutal 会主动多发重传包，机身发热和耗电会明显高于同带宽的 TCP 单层协议**，手机端日常浏览还是更推荐 TCP 系单层协议，只在弱网救命时切 QUIC。
- **桌面端（Windows / macOS / Linux）高吞吐**：在电脑上开启 TUN 并把 `stack` 设为 **`mixed`**，TCP 走操作系统原生内核栈配合 AES-NI / ARMv8 Crypto 硬件加速，跑满千兆宽带非常轻松，CPU 占用通常只有个位数。
- **嵌入式硬路由 / OpenWrt 软路由**：在 128MB–256MB 内存的硬路由上跑 OpenWrt 插件（如 `homeproxy`、`PassWall 2`），sing-box 凭借单二进制精简体积和 `.srs` 按需规则集，比过去挂着全量 GeoSite 的笨重方案稳得多，不容易把路由器内存撑爆重启。

---

## 一份现代 sing-box（1.11+）标准配置骨架逐段解剖

光听概念还是有点飘，下面给出一份精简但结构完全符合现代 sing-box 规范（摒弃了旧版 `geoip`、`inbound.sniff` 与 `dns` 出站）的 JSON 核心骨架，帮你把前面讲的五大模块彻底连成一张图：

```json
{
  "dns": {
    "servers": [
      { "tag": "dns-remote", "address": "https://1.1.1.1/dns-query", "detour": "proxy" },
      { "tag": "dns-direct", "address": "https://223.5.5.5/dns-query", "detour": "direct" }
    ],
    "rules": [
      { "outbound": "any", "server": "dns-direct" },
      { "rule_set": "geosite-cn", "server": "dns-direct" }
    ],
    "final": "dns-remote"
  },
  "inbounds": [
    {
      "type": "tun",
      "tag": "tun-in",
      "address": ["172.19.0.1/30"],
      "mtu": 1500,
      "auto_route": true,
      "strict_route": true,
      "stack": "mixed"
    }
  ],
  "outbounds": [
    { "type": "selector", "tag": "proxy", "outbounds": ["hk-trojan", "jp-reality", "us-hy2", "clean-landing"] },
    { "type": "direct", "tag": "direct" },
    {
      "type": "trojan",
      "tag": "hk-trojan",
      "server": "203.0.113.10",
      "server_port": 443,
      "password": "your-password",
      "tls": { "enabled": true, "server_name": "hk.example.com", "utls": { "enabled": true, "fingerprint": "chrome" } }
    },
    {
      "type": "socks",
      "tag": "clean-landing",
      "server": "198.51.100.88",
      "server_port": 1080,
      "detour": "hk-trojan"
    }
  ],
  "route": {
    "rules": [
      { "action": "sniff" },
      { "protocol": "dns", "action": "hijack-dns" },
      { "protocol": "quic", "action": "reject" },
      { "ip_is_private": true, "outbound": "direct" },
      { "rule_set": ["geosite-cn", "geoip-cn"], "outbound": "direct" }
    ],
    "rule_set": [
      {
        "tag": "geosite-cn",
        "type": "remote",
        "format": "binary",
        "url": "https://example.org/rule-set/geosite-cn.srs",
        "download_detour": "proxy"
      },
      {
        "tag": "geoip-cn",
        "type": "remote",
        "format": "binary",
        "url": "https://example.org/rule-set/geoip-cn.srs",
        "download_detour": "proxy"
      }
    ],
    "final": "proxy",
    "auto_detect_interface": true
  },
  "experimental": {
    "cache_file": { "enabled": true, "store_rdrc": true },
    "clash_api": { "external_controller": "127.0.0.1:9090" }
  }
}
```

把这份骨架里的五个关键工程巧思拎出来看一遍，你以后看任何机场的 sing-box 订阅都不会再犯晕：
1. **`dns.rules` 第一条 `{"outbound": "any", "server": "dns-direct"}`**：确保解析代理节点本身服务器域名时直接走国内直连 DNS，彻底防止还没连上代理就死循环去代理里解析节点域名的惨剧；
2. **`route.rules` 最前面的三条路由动作**：进门先 `sniff` 嗅探还原真实域名，接着 `hijack-dns` 接管 53 端口查询，紧接着一条 `reject` 干掉浏览器 `quic`（UDP 443），既防 DNS 泄漏又防运营商限死 QUIC 导致网页转圈；
3. **`ip_is_private: true` 走 `direct`**：确保你访问家里路由器后台、局域网 NAS、打印机和公司内网 IP 时永远直连，绝不会被 TUN 拐进海外节点；
4. **远程 `.srs` 规则集挂上 `download_detour: "proxy"`**：哪怕首次拉取规则集托管在 GitHub 上，也能自动借道代理节点下载并落盘进 `cache_file`；
5. **`clean-landing` 里的 `"detour": "hk-trojan"`**：短短一行代码，就把“香港专线过境 → 独享纯净落地出口”的二级链式代理跑起来了。

---

## 全平台 sing-box 客户端生态实操选型

很多新手不敢碰 sing-box，是以为必须天天开着黑框命令行手敲 JSON。其实 2026 年的 sing-box 图形化客户端生态已经极其成熟，按平台挑对软件就能直接扫码或粘贴订阅开箱即用（完整配置指引可看 [全平台客户端配置中心](/clients/)）：

- **苹果生态（iOS / iPadOS / macOS / Apple TV）**：直接去美区或外区 App Store 装官方开源的 **sing-box VT（SFI / SFM / SFT）**。最大爽点是**原生态 iCloud 订阅配置同步**——你在 Mac 上改好一份配置，iPhone 和客厅里的 Apple TV 几秒钟就自动同步生效，客厅电视开 4K 流媒体再也不用折腾旁路由；另外像 Shadowrocket、Stash 这类老牌商业 App 也已原生兼容 sing-box 生态的绝大多数现代协议。
- **Android 手机与平板**：首选官方 **sing-box for Android (SFA)**，轻量省电、按 App 包名分流（Per-App Proxy）极其顺手；如果你希望一套软件同时吃透 Clash 和 sing-box 订阅，**Hiddify** 与 **NekoBox for Android** 也是非常成熟的图形化方案。
- **Windows / Linux 桌面端**：**GUI.for.SingBox**（原生贴合 sing-box 生态，内置插件和可视化规则编辑）与 **Hiddify** 上手最简单；如果你本来就是 **v2rayN** 老用户，新版 v2rayN 已经支持直接把底层路由与代理核心切换为 sing-box，零迁移成本。
- **OpenWrt 软路由 / 硬路由**：推荐原生围绕 sing-box 打造的 **`homeproxy`** 插件（界面干净、直出原生 sing-box 配置、内存占用极低），或者支持多内核切换的 **`PassWall 2`**。

### 顺带一提：用单个 sing-box 进程把海外 VPS 服务端也一锅端

很多人只把 sing-box 当客户端用，其实它在海外 VPS 服务端上同样极其优雅。以前你要在自己的一台小内存 VPS（比如 512MB RAM）上同时跑“日常主力 VLESS + REALITY”、“晚高峰抗丢包 Hysteria2”和“备用 Shadowsocks AEAD-2022”，得装三个独立程序、配三套 systemd 守护进程、管三份日志和三套端口规则，光进程常驻内存就吃掉大半。

换成 **单二进制 sing-box 服务端** 后，全塞进同一份 `/etc/sing-box/config.json` 里的 `inbounds` 数组即可：
- **TCP 443 端口**：监听 `vless` 入站并启用 `reality` + `xtls-rprx-vision`，负责日常低耗电高隐蔽主力；
- **UDP 443 端口**（配 `iptables`/`nftables` 端口跳跃范围）：监听 `hysteria2` 入站，负责晚高峰公网高丢包时硬扛带宽；
- **出站分流（Server-side Routing）**：甚至可以直接在服务端的 `outbounds` 里挂上一条 Cloudflare WARP（WireGuard）出站，把访问特定流媒体或 AI 服务的流量在服务端自动切去干净出口，完全不需要客户端折腾链式代理。

每次手改完无论是客户端还是服务端的 JSON 配置，千万别直接重启服务赌运气——先在终端里跑两条 sing-box 自带的体检命令：
1. **`sing-box format -w -c config.json`**：一键把缩进和字段顺序格式化得整整齐齐；
2. **`sing-box check -c config.json`**：在不中断当前网络连接的前提下，提前把拼写错误、JSON 漏逗号以及新版本已经标记 `deprecated` 的过时字段全部揪出来。确认零报错、零致命警告再重载服务，运维体验丝滑无比。

---

## 从 Clash 迁移的概念映射、版本破坏性变更与一线报错排障实录

很多从 Clash（`mihomo`）转过来的朋友，第一次看 sing-box 的 JSON 会有点发懵，其实把核心概念一对一挂上钩，五分钟就能看懂全貌（各平台客户端安装见 [全平台客户端配置中心](/clients/)）：

| Clash / mihomo (YAML) 概念 | sing-box (JSON) 对应字段 | 迁移时最容易踩的差异坑 |
| :--- | :--- | :--- |
| `proxies`（节点列表） | `outbounds`（出站对象数组） | `direct`、`block` 与代理节点全平铺在 `outbounds` 里 |
| `proxy-groups`（策略组） | `outbounds` 里的 `selector` / `urltest` | 策略组本身就是一种出站，可直接被 `route` 或 `detour` 引用 |
| `rule-providers`（规则集） | `route.rule_set`（优先 `.srs` 格式） | 尽量别引明文 `.json` 源规则集，移动端必须用 `.srs` |
| `rules`（分流规则） | `route.rules`（配合 `action`） | 1.11+ 起嗅探与 DNS 劫持改为路由规则中的 `action: "sniff"` / `"hijack-dns"` |
| `dns.nameserver` / `fallback` | `dns.servers` + `dns.rules` | 不再靠 fallback 模糊竞速，而是按规则表明确指派每个域名走哪个 DNS |
| `client-fingerprint` | `tls.utls.fingerprint` | 别忘了同时写上 `tls.utls.enabled: true` |

### 必须死盯的“版本破坏性变更（Breaking Changes）”时间线

sing-box 最大的性格特点就是**架构洁癖极强、绝不惯着历史包袱**。隔一两个大版本就会把旧语法彻底扫地出门。如果你把机场去年生成的旧订阅导入今年刚在 App Store 更新的最新版 SFI，十有八九会当场报红字错。记住这几个关键版本分水岭，看一眼报错就能秒懂：

1. **1.8.x 分水岭**：正式废弃 `route.geoip` 与 `route.geosite` 数据库，全面改用 `route.rule_set`（`.srs`）。
2. **1.10.x – 1.11.x 分水岭**：废弃写在入站里的 `sniff`、`sniff_override_destination`、`domain_strategy`，以及特殊的 `type: "dns"` 出站和 `type: "block"` 出站，全部收编进 `route.rules` 的 `action`（`"sniff"`、`"resolve"`、`"hijack-dns"`、`"reject"`）。
3. **1.12.x+ 分水岭**：进一步收紧历史遗留字段，不仅将老模板里的废弃项（如 `outbound: dns`、旧式 `inbound.sniff`）从警告升级为直接拒绝启动，还把部分历史写法继续向强类型模块化收拢——比如把 `wireguard` 出站逐步重构为独立的顶层 `endpoints` 端点类型，并推进 `dns.servers` 从传统单行字符串地址（如 `"https://1.1.1.1/dns-query"`）向带显式 `type`（`"https"`、`"tls"`、`"udp"`）与 `server` 拆分的现代结构化对象演进。如果你在 1.12+ 新版客户端日志里看到针对 DNS 或 WireGuard 的 `deprecated` 黄字提示，说明虽然当前版本暂时还能跑，但下一个大版本大概率就会彻底砍掉兼容，趁早按官方文档或新版订阅模板同步改掉，省得某天 App Store 自动更新完突然断网措手不及。

**一句话应对法**：遇到语法报错，别怀疑节点挂了，先看你装的 sing-box 内核版本和机场订阅模板的适配版本是不是错代了。优先去机场控制台找标着 `sing-box 1.11+` 或 `1.12+` 的新版订阅链接；如果机场迟迟不更新模板，要么用支持最新 sing-box 语法的现代订阅转换工具过一道手，要么在桌面端切回对旧模板更宽容的 `mihomo` 客户端。

### 一线高频报错日志与排查实录

打开客户端日志窗口，遇到下面八种最常见的 sing-box 报错，直接照方抓药：

#### 排查实录 1：启动直接报错 `decode config: unknown field "geoip"` 或 `unknown field "sniff"`
- **真正原因**：典型的版本语法断层！机场给你的还是老版 sing-box（1.8 或 1.10 之前）的配置模板，但你本地客户端已经升到 1.11 / 1.12+ 了。
- **解决动作**：换用机场提供的新版 sing-box 订阅链接；若是自维护 JSON，按上文分水岭把 `geoip`/`geosite` 替换为 `rule_set`，把入站里的 `sniff` 和 `dns` 出站改写成 `route.rules` 里的 `action: "sniff"` 与 `action: "hijack-dns"`。

#### 排查实录 2：报错 `initialize rule-set[geosite-cn]: ... context deadline exceeded`
- **真正原因**：你的远程 `.srs` 规则集托管在 GitHub Raw 上，首次启动下载规则集时直连超时了，导致整个分流启动卡死或失败。
- **解决动作**：在 `route.rule_set` 对应项里加上 `"download_detour": "你的代理出站组"`，让规则集借道代理下载；或者改用国内可直连的镜像规则集源，并确保开启了 `experimental.cache_file` 把下载好的 `.srs` 存盘，下次启动就秒开了。

#### 排查实录 3：开启 TUN 模式后，国内网站打开奇慢无比，甚至提示“海外地区受限”
- **真正原因**：在 `dns.servers` 里配了国内 DNS 服务器，却忘了给它写 `"detour": "direct"`！结果 sing-box 默认把发往阿里/腾讯 DNS 的查询也顺手塞进了海外代理节点，国内网站全被解析成了海外 CDN IP。
- **解决动作**：给负责解析国内域名的 DNS 服务器显式加上 `"detour": "direct"`，并核对 `dns.rules` 里 `rule_set: "geosite-cn"` 是否排在默认海外规则之前。

#### 排查实录 4：开启 FakeIP 后，公司内网域名、路由器管理后台或局域网 SSH 连不上
- **真正原因**：FakeIP 把局域网或公司内网的私有域名也拦下来吐了一个 `198.18.x.x` 的假 IP，导致你的 SSH 或内网软件拿到假地址后无法直连内网真实机器。
- **解决动作**：在 `dns.rules` 里把公司内网后缀、`.local`、`.lan` 明确排除在 FakeIP 之外（走本地 DHCP/路由器直连 DNS）；如果在电脑上写代码经常连内网，干脆直接关掉 FakeIP，改用真 IP 分流 DNS 模式更省心。

#### 排查实录 5：配了 `detour` 二级链式代理，日志一直报 `dial tcp: lookup xxx: i/o timeout`
- **真正原因**：第二跳落地节点填的是域名，且解析它的 DNS 请求又被路由绕回了这个还没连上的链式节点里，形成了 DNS 死循环。
- **解决动作**：把第二跳落地节点的 `server` 直接改成纯 IP，或者在配置里明确指定该落地节点的域名通过直连 DNS（`domain_resolver`）解析。

#### 排查实录 6：Hysteria2 节点白天飞快，晚高峰连上几秒就掉速到 0 KB/s
- **真正原因**：并非 sing-box 出 Bug，而是当地宽带运营商在晚高峰对持续高带宽 UDP 流量触发了定向 QoS 限速或端口阻断；另一种可能是配置里的 `up_mbps` / `down_mbps` 填得远超你家宽带真实带宽，Brutal 狂发冗余包反而把自家光猫和运营商入口挤爆了。
- **解决动作**：先把 `up_mbps` / `down_mbps` 调回你家宽带真实测速的 70%–80% 测试；如果依然几秒后归零，就是运营商限 UDP，直接切同配置里的 Trojan 或 VLESS+REALITY（TCP）节点即可。

#### 排查实录 7：YouTube、Instagram 或部分网页在代理下加载图片缓慢、偶发转圈
- **真正原因**：浏览器默认尝试走基于 UDP 443 的 HTTP/3（QUIC），但你当前选的机场节点不支持 UDP、或者运营商对 UDP 443 严重丢包，导致浏览器一直在等 QUIC 超时才肯降级。
- **解决动作**：在 `route.rules` 里加一条经典规则：`{ "protocol": "quic", "action": "reject" }`，立刻干净利落地把浏览器的 QUIC 拦截掉，强制秒切回极稳的 HTTP/2 TCP 连接。

#### 排查实录 8：在 iPhone（SFI）上偶尔还是会掉后台
- **真正原因**：虽然用了 `.srs`，但配置里一次性挂载了十几个超大体积的全量广告拦截 + 追踪拦截规则集，或者开着极高频率的 `urltest` 测速和大量并发下载，依然把内存顶破了苹果的 50MB 红线。
- **解决动作**：精简不必要的超大型广告规则集（把去广告交给轻量模块或浏览器插件），只保留核心分流 `.srs`，并将 `urltest` 间隔拉长到 `10m` 以上。

#### 排查实录 9：Windows / macOS 开启 TUN 后，局域网 NAS、打印机或虚拟机 SSH 连不上了
- **真正原因**：TUN 入站开启了 `strict_route: true` 接管了全局路由表，但 `route.rules` 里漏掉了 `ip_is_private: true` 直连规则，或者没把局域网/公司内网网段加进 `route_exclude_address`，导致发往 `192.168.x.x` 或 `10.x.x.x` 的包被截进了虚拟网卡。
- **解决动作**：在 `route.rules` 最靠前位置补上 `{ "ip_is_private": true, "outbound": "direct" }`，并在 TUN 入站的 `route_exclude_address` 里明确排除公司内网或 Docker/虚拟机网段。

#### 排查实录 10：OpenWrt 路由器跑 sing-box 高并发下载时，日志狂刷 `too many open files` 并断网
- **真正原因**：OpenWrt 默认给单个进程分配的文件描述符上限（`ulimit -n`）通常只有 `1024`。全家十几台设备同时开着浏览器、游戏、BT 或大量并发连接时，sing-box 的套接字瞬间就把 1024 个名额吃光了。
- **解决动作**：在 OpenWrt 的启动脚本（`/etc/init.d/homeproxy` 或 `sing-box` service 配置）里把 `procd_set_param limits nofile="65535 65535"` 加上，重启服务后彻底根治。

---

## 选型定位：2026 年，你到底该不该切到 sing-box？

不吹不黑，把 sing-box 的适用人群划清楚，帮你省掉没必要的折腾成本：

- **强烈建议直接上 sing-box 的人群**：
  1. **iPhone / iPad / Apple TV 重度用户**：官方 SFI / SFT 配合 `.srs` 二进制规则集，在防 50MB 内存杀后台和跨苹果设备 iCloud 同步上的体验处于绝对第一梯队。
  2. **低内存 OpenWrt 硬路由玩家**：用单二进制内核和按需规则集，能把老路由器的稳定性救回来。
  3. **需要多协议混编与链式落地的进阶用户**：同时要在一条配置里调度专线 [Shadowsocks AEAD-2022](/guides/shadowsocks-ss-airport-guide/)、[Trojan](/guides/trojan-airport-guide/)、直连 [VLESS + REALITY](/guides/vless-protocol-guide/)、抗丢包 Hysteria2 以及 `detour` 链式 WireGuard 干净落地，sing-box 的原生表达力无可替代。

- **继续留在 `mihomo`（Clash Verge Rev / FlClash）同样极爽的人群**：
  1. **只用 Windows / macOS 桌面端，且手头的机场主要提供标准 Clash YAML 订阅**：你完全没必要为了追新强行去自己手写或转换 sing-box JSON，现代 `mihomo` 内核同样支持 VLESS+REALITY、Hysteria2、TUIC、SS AEAD-2022 以及 `.mrs` 二进制规则集，开箱即用更省心，也不必天天操心大版本破坏性语法变更。

归根结底，sing-box 最大的贡献不是让你去背复杂的 JSON 语法，而是把整个代理行业拉进了“**低内存、全现代协议、规则化 DNS 与二进制规则集**”的新基准线——哪怕你今天还在用 `mihomo`，享受到的 `.mrs` 规则集和全协议整合红利，背后也有 sing-box 倒逼出来的行业进化。
