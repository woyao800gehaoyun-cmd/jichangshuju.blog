---
title: "常见机场协议比较：SS、SSR、VMess、VLESS、Trojan 与 sing-box 全维度对比"
description: "从底层握手、加密套件、传输层承载、DPI 特征对抗、性能延迟、客户端生态与线路匹配七大维度，系统对比 Shadowsocks、SSR、VMess、VLESS、Trojan 与 sing-box 平台，给出清晰的机场协议选型决策矩阵。"
slug: "proxy-protocols-comparison"
category: "protocols"
categoryLabel: "协议百科"
primaryKeyword: "机场协议比较"
secondaryKeywords: ["代理协议对比", "SS与Trojan区别", "VLESS与VMess对比", "机场选什么协议", "sing-box协议", "协议选型"]
archiveCode: "ART-024"
publishedAt: "2026-12-16"
updatedAt: "2026-12-16"
answerFirst: "不存在“在所有网络条件下都绝对第一”的万能代理协议，协议选型必须与底层线路形态和终端环境绑定。核心决策结论如下：在 IEPL/IPLC 专线或国内中转机场中，优先选择 0-RTT 低开销的 Shadowsocks（AEAD / AEAD-2022）或均衡通用的 Trojan；在公网直连与高强度审查环境下，优先选择无双重加密且具备借壳伪装能力的 VLESS + XTLS-Vision + REALITY；在需要穿透 Cloudflare CDN 或受限企业网时，选择 VLESS/VMess + WebSocket + TLS；早已停更的 ShadowsocksR（SSR）应彻底淘汰；而 sing-box 并非单一传输协议，而是整合上述全部现代协议及 Hysteria2/TUIC 的新一代通用内核平台。"
featured: false
relatedSlugs: ["shadowsocks-ss-airport-guide", "vless-protocol-guide", "trojan-airport-guide", "sing-box-complete-guide"]
faqs:
  - question: "机场节点速度慢、晚高峰卡顿，换一个更先进的协议（比如把 SS 换成 VLESS）就能变快吗？"
    answer: "通常不能直接解决物理拥塞。代理协议决定的是加解密开销、握手往返次数（RTT）以及抗深度包检测（DPI）识别能力；而带宽上限与晚高峰是否丢包，主要由物理线路质量（如普通直连公网 vs BGP 中转 vs IEPL/IPLC 专线）与节点负载率决定。协议选型只有在“原有协议触发限速/阻断”或“旧设备因双重加密导致 CPU 满载”时，才会带来立竿见影的速度提升。"
  - question: "为什么常把 sing-box 放在 SS、VMess、Trojan、VLESS 一起比较？它到底是什么？"
    answer: "在日常讨论中，用户常把“协议”与“承载协议的内核平台”混在一起。严格来说，SS、SSR、VMess、VLESS、Trojan 是具体的网络传输协议，而 sing-box（与 mihomo、Xray-core 并列）是统一运行这些协议的新一代代理平台内核。选择 sing-box 生态意味着你可以用一个低内存核心同时调度 SS AEAD-2022、VLESS+REALITY、Trojan 以及 Hysteria2 等全部现代协议。"
  - question: "Shadowsocks AEAD-2022、Trojan 和 VLESS 哪一个最省电、对路由器最友好？"
    answer: "在同等带宽吞吐下，Shadowsocks（尤其是配合硬件 AES-GCM 或无 AES 设备上的 ChaCha20-Poly1305）的协议开销与握手延迟最低，最适合低功耗硬路由、软路由以及移动设备长时间后台挂机。Trojan 与 VLESS+TLS 紧随其后（均为单层 TLS 加密，无双重加密负担）；默认开启内层加密的 VMess+WS+TLS 算力与电量消耗相对最高。"
  - question: "同时面对多个协议节点，普通机场用户最省心的选型口诀是什么？"
    answer: "可以遵循四条极简原则：专线中转选 SS（AEAD-2022）或 Trojan；公网直连选 VLESS + REALITY；套 CDN 或穿严苛内网选 WS + TLS；老旧 SSR 一律放弃不用。同时尽量将本地客户端升级至支持 mihomo 或 sing-box 的现代软件，确保新协议开箱即用。"
sources:
  - "Shadowsocks SIP004/SIP007/SIP022 Specifications"
  - "Project V (V2Fly) & Project X (Xray-core) Protocol Specifications"
  - "Trojan Official Protocol Specification & RFC 8446 (TLS 1.3)"
  - "sing-box Universal Proxy Platform Documentation"
---

## 先拆掉一个执念：为什么不存在“宇宙第一代理协议”？

几乎每个折腾过机场或自建节点的人，都问过一个终极问题：“SS、VMess、Trojan、VLESS、sing-box 到底哪个最快、最稳、最不容易被封？”

如果你指望有人给你报一个唯一名字然后一劳永逸，那大概率会踩进第一个大坑。干网络工程的人看代理，第一眼永远先把**协议层（Protocol）**和**线路层（Route）**切开：
- **协议层**解决的是数据包怎么鉴权、加几层密、握手跑几个来回、怎么在公网审查网关面前伪装成正常流量；
- **线路层**解决的才是海底光缆拥不拥堵、晚高峰丢不丢包、跨国延迟是 35ms 还是 220ms（关于中转与专线的底层区别，可以直接看 [机场线路与中转架构解析](/routes/)）。

一条晚高峰丢包 20% 的廉价普通公网线路，你就是把最前沿的 VLESS + REALITY 配出花来，照样卡成幻灯片；反过来，一条物理隔离、晚高峰 0% 丢包的 IEPL/IPLC 专线，哪怕跑最朴素的 Shadowsocks AEAD，也能秒开 4K 视频。

动手对比之前，还得先把一个常被混为一谈的概念捋顺——别把“汽油”和“发动机”放在一起比：
- **五大传输协议**：[Shadowsocks (SS)](/guides/shadowsocks-ss-airport-guide/)、[ShadowsocksR (SSR)](/guides/shadowsocksr-ssr-airport-guide/)、[VMess](/guides/v2ray-vmess-airport-guide/)、[Trojan](/guides/trojan-airport-guide/)、[VLESS](/guides/vless-protocol-guide/)，它们决定数据包在网线里长什么样；
- **新一代通用内核平台**：[sing-box](/guides/sing-box-complete-guide/)（和 `mihomo`、`Xray-core` 同属内核层），它本身不是某一种传输协议，而是运行上述所有现代协议以及 Hysteria2 / TUIC 等 QUIC 新锐协议的统一引擎。

把这两层分开看，后面所有技术取舍都会瞬间豁然开朗。

---

## 全维度横向对比总表：六大角色一眼看清定位

先把五大传输协议和 sing-box 平台放在一张总表里，从维护状态、握手往返、加密层级、公网抗识别、时钟依赖、CDN 兼容和硬件友好度八个硬核维度拉通对齐：

| 对比维度 | Shadowsocks (SS / AEAD-2022) | ShadowsocksR (SSR) | VMess (V2Ray) | Trojan | VLESS (Xray) | sing-box (内核平台) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **层级定位** | 轻量对称加密代理协议 | 早期插件化分叉协议 | 模块化有状态代理协议 | 标准 TLS 1.3 伪装协议 | 零冗余加密现代协议 | **全协议通用代理平台内核** |
| **当前维护状态** | 活跃（SIP022 AEAD-2022） | **已停更多年（淘汰）** | 成熟稳定（强制 AEAD） | 成熟稳定（现代内核接管） | **高度活跃**（生态前沿） | **高度活跃**（行业新基线） |
| **握手额外往返** | **0-RTT**（极速首包） | 0-RTT / 伪装单包 | 0-RTT（裸连）/ 2-3 RTT（WS+TLS） | 1-RTT（TLS 1.3） | 1-RTT（TLS 1.3 / REALITY） | 视所调协议（支持 QUIC 0-RTT） |
| **是否存在双重加密** | 否（单层 AEAD） | 否（旧流加密+混淆） | **是**（WS+TLS 默认双重加密） | **否**（纯 TLS 1.3 单层） | **否**（`encryption=none`） | 视所调协议而定 |
| **公网直连抗识别** | 弱（高熵全随机流易识别） | **极弱**（静态伪装已失效） | 中（依赖 WS+TLS / gRPC） | **强**（真 TLS + HTTPS 回落） | **极强**（Vision + REALITY） | 支持全套现代抗识别与 QUIC |
| **系统时间强依赖** | 标准 AEAD 无；**2022 ±30s** | 部分插件依赖时间 | **强依赖（±90 秒）** | 仅需证书有效期正常 | 协议本身无（REALITY 视配置） | 视所运行协议而定 |
| **CDN 穿透兼容** | 不支持（需老旧插件） | 不支持 | **极强**（WS+TLS 标配） | 需改用 Trojan-WS | **极强**（VLESS+WS+TLS） | 原生支持 WS / gRPC / HTTPUpgrade |
| **客户端覆盖率** | 标准 AEAD 极高；2022 中高 | 已被现代内核移除 | **极高** | **极高** | 高（需现代 Xray/mihomo/sing-box） | 提供官方 SFI/SFA/SFM 与多端 GUI |
| **核心生态位** | **专线/中转主力、低配路由** | 仅限古董设备兜底 | CDN 穿透、老牌机场通用 | **中转与直连最均衡通吃** | **高审查公网直连天花板** | 移动端低内存、多协议混合分流 |

---

## 握手字节级速览：五大协议在网线里到底发了什么？

在进入多维度打分之前，先花两分钟把网线里的抓包画面在脑子里过一遍。只要你看懂了这五个协议发出第一个数据包时“长什么样”，后面关于延迟、耗电、抗封锁和排障的所有结论，你自己都能推演出来：

1. **[Shadowsocks (SS / AEAD-2022)](/guides/shadowsocks-ss-airport-guide/)：极简裸密文派**
   TCP 三次握手一结束，客户端直接往网线里吐出一串从第 1 个字节开始就全随机的密文：最前面是一段随机盐值（Salt，AEAD-2022 中包含时间戳与会话头），紧接着是被 AES-GCM 或 ChaCha20-Poly1305 加密打包的目标地址和真实业务载荷。网线里没有任何明文协议头、没有任何额外握手对话，快得像闪电，但信息熵逼近理论极限——在公网白名单防火墙眼里极其扎眼，放到物理隔离的 IEPL/IPLC 专线里则是无敌效率王。
2. **[ShadowsocksR (SSR)](/guides/shadowsocksr-ssr-airport-guide/)：硬贴假标签派（已淘汰）**
   在早期流加密密文外面，用写死的混淆插件硬拼上一小段看起来像 HTTP `GET` 请求或 TLS 1.2 ClientHello 的假头部。因为没有真实的协议状态机、JA3 指纹死板，审查网关发一个主动探测包过去就当场露馅，而且项目早已停更，现代内核（如 `sing-box`）已彻底拒绝支持。
3. **[VMess (V2Ray)](/guides/v2ray-vmess-airport-guide/)：重甲模块化派**
   每次建连先拿本机 UTC 时间戳 + 随机数 + CRC32 用 UUID 派生密钥加密成 16 字节 `Auth ID`（服务端只认 ±90 秒内的请求），再跟一段 AEAD 加密的指令头（里面临时协商本次连接的数据密钥、响应校验字节和内层加密算法），最后把业务数据切成带长度混淆的分块发出去。为了过公网审查，通常还要在外面再裹一层 WebSocket 帧（带 32 位 Masking 异或掩码）和标准 TLS 1.3——安全且能穿透全球 CDN，但代价是默认双重加密耗电、握手多 1 个 RTT 且对本机时钟极其娇气。
4. **[Trojan](/guides/trojan-airport-guide/)：真身融入 HTTPS 派**
   自己不写加密算法，直接和服务器完成一次货真价实的标准 TLS 1.3 握手；隧道打通后，首包只发 `56 字节 SHA224 密码哈希 + 换行 + SOCKS5 目标地址 + 换行 + 业务载荷`，紧接着纯透明转发。如果来的不是合法用户（比如扫描器或普通浏览器），服务端连连接都不带断的，直接把流量原样转给后端真 Nginx 网站返回正常网页。单层加密省电、不挑设备时钟、全平台几乎 100% 兼容。
5. **[VLESS (Xray)](/guides/vless-protocol-guide/)：零冗余 + 借壳大厂派**
   吸取 VMess 和 Trojan 的全部教训，直接把应用层加密砍成 `encryption=none`，首包只发 1 字节版本 + 16 字节原始 UUID + 扩展流控位（Addons）+ 目标地址，紧跟业务数据。外层套上 **REALITY** 后，甚至不需要自己买域名和申请证书——合法客户端通过 uTLS 模拟真浏览器把加密凭证藏在 TLS 1.3 原本就随机的 32 字节 `SessionId` 里完成建连，主动探测则被服务端四层原样透传给外部真实大厂官网；再配合 **XTLS-Vision** 在内层 TLS 握手期做双向随机填充，连 TLS-in-TLS 嵌套轮廓一并抹平。

看清了这五张“X 光片”，你就再也不会被各种玄乎的宣传词忽悠了。

---

## 协议背后的密码学与加密套件速通：别再盲目迷信“数字越大越好”

不管是选 [Shadowsocks](/guides/shadowsocks-ss-airport-guide/) 的加密方法，还是看 TLS 1.3 握手日志里协商出来的密码套件，你天天都会撞见 `AES-128-GCM`、`AES-256-GCM`、`ChaCha20-Poly1305`、`2022-blake3-aes-128-gcm` 这些词。很多新手凭直觉觉得“256 比 128 翻倍安全，选大的准没错”，但在真实代理工程里，选对套件讲究的是**硬件指令集匹配**：

1. **AEAD 认证加密是铁底线，老旧流加密彻底进垃圾桶**
   早年的 `rc4-md5`、`aes-256-cfb`、`chacha20` 都属于没有完整认证标签的流加密，早已在学术界被证实存在重放篡改和主动探测漏洞。现代所有安全代理协议（SS AEAD / 2022、VMess AEAD、TLS 1.3 下的 Trojan/VLESS）全部统一采用 **AEAD（带关联数据的认证加密）**，每一块密文后面都焊着 16 字节认证标签，中间人改一个比特位服务端就能当场识破。
2. **`AES-128-GCM` vs `AES-256-GCM`：日常代理选 128 往往更聪明**
   在可预见的密码学算力下，128 位密钥的 AES-GCM 暴力破解难度早已远超宇宙物理极限，安全性完全过剩；而 AES-256 需要执行 14 轮加密运算（AES-128 只需 10 轮），在没有极致合规要求的个人上网场景下，**`AES-128-GCM`（以及 SS 的 `2022-blake3-aes-128-gcm`）比 256 版本更省 CPU、吞吐更高、手机更省电**。
3. **`ChaCha20-Poly1305`：无 AES 硬件加速老设备的救命恩人**
   凡是近十年的 Intel/AMD 桌面 CPU（带 AES-NI）以及现代中高端手机（带 ARMv8 Crypto），跑 `AES-128-GCM` 都是硬件直出，快得飞起；但如果你手里是一台**没有硬件 AES 指令集的百元级硬路由（如 MT7621）或老旧嵌入式盒子**，纯软件模拟算 AES 会慢到怀疑人生，而 `ChaCha20-Poly1305` 天生就是为纯软件通用 CPU 设计的，在老路由器上吞吐经常能比 AES-GCM 翻出一两倍。
4. **`X25519` 椭圆曲线与前向保密（PFS）**
   你在 TLS 1.3（Trojan / VLESS）和 REALITY 里反复看到的 `X25519`，负责的是每次建连时双方现场协商出一把一次性的临时会话密钥（ECDHE）。它的核心价值是**前向保密**——就算黑客今天把你一年的加密流量全录下来存进硬盘，三年后又攻破服务器偷走了私钥，他也依然解不开三年前录下来的任何一条会话。

---

## 五大核心技术维度硬核拆解

光看表格只能留个印象，真正决定你刷网页跟不跟手、手机烫不烫手、晚高峰断不断流的，是下面五个底层工程细节的差距。

### 维度一：握手 RTT 账本与首包体感（TTFB）

很多人测速时只盯下载带宽，但日常刷推特、看网页、点开 Telegram 图片时，决定“跟手程度”的其实是**建连握手要跑几个来回（RTT）**。我们拿一条单程往返延迟（RTT）为 **150ms** 的跨国链路，实打实算一笔首包账：

1. **0-RTT 极速梯队（Shadowsocks / 裸 TCP VMess）**：
   客户端和服务器完成 1 次 TCP 三次握手（150ms）后，第一个数据包直接塞入加密目标地址和真实业务首包，**应用层 0 个额外往返**。150ms 就能开始把请求递给海外目标网站，高频短连接场景下爽脆感拉满。
2. **1-RTT 均衡梯队（Trojan / VLESS + TLS 1.3 / VLESS + REALITY）**：
   先走 1 次 TCP 三次握手（150ms），再走 1 次标准 TLS 1.3 握手（150ms，注意老旧 TLS 1.2 需要 2 个 RTT），隧道打通瞬间首包直接带上 56 字节 Trojan 哈希或 16 字节 VLESS UUID 外加业务载荷。总共消耗 **2 个 RTT（300ms）**，在专线（RTT 30–50ms）上这点差距几乎零体感，在跨洋直连上也非常干脆。
3. **建连最重的梯队（VMess / VLESS / Trojan + WebSocket + TLS）**：
   必须老老实实走完 `TCP 三次握手（150ms）` → `TLS 1.3 握手（150ms）` → `HTTP/1.1 Upgrade: websocket 握手（150ms）` 三关，光握手就要吃掉 **3 个 RTT（450ms 起步）**！这就是为什么哪怕物理延迟一样，刷瀑布流小图时 `WS + TLS` 节点总觉得比同线路的 SS 或 Trojan 慢半拍。虽然可以通过 WebSocket Early Data（`?ed=2048`）把首包塞进 HTTP 请求头里省掉第 3 个 RTT，但只要中间 CDN 或老旧反代不兼容，就会当场吃一个 `400 Bad Request`。
4. **QUIC 0-RTT 新锐梯队（sing-box / mihomo 下的 TUIC v5 / Hysteria2）**：
   基于 UDP 的 QUIC（RFC 9000）把传输层建连和 TLS 1.3 加密握手合并成了 1-RTT，配合会话恢复甚至能做到 0-RTT 建连，在跨洋高延迟链路上首包反应极快。

### 维度二：TLS 指纹、uTLS 演进与三代抗 DPI 博弈

把过去十几年代理协议和深度包检测（DPI）的猫鼠游戏拉成一条时间线，正好对应着**三代抗识别范式**，每跨一代都是降维打击：

- **第一代：追求“完全无特征”的全随机流（Shadowsocks、裸 TCP VMess）**
  早年的思路是“只要我把每个字节都加密成均匀分布的随机乱码，你就看不出我在传什么”。结果现代边界网关直接换成了白名单和熵值统计思维：正常互联网流量 95% 以上都是规规矩矩的 TLS、HTTP、SSH 或已知协议，突然冒出一条从第一个字节起信息熵逼近理论极限、长连接持续跑大流量的未知 TCP 流，不用解密就能直接标记。所以今天**第一代全随机协议只适合跑在 IEPL/IPLC 专线或国内加密中转隧道里，严禁直接拿海外 VPS 公网裸连**。
- **第二代：静态模板混淆（SSR、simple-obfs）**
  试图在随机流外面硬贴一段写死的假 HTTP 头或假 TLS 1.2 报文。既没有真实的 TLS 状态机，JA3 指纹又死板得像刻出来的，审查系统随便发个主动探测包过去，服务端回不出正常网页直接露馅。这一代已经彻底退出历史舞台。
- **第三代：彻底融入真实 TLS 1.3 生态（Trojan、VLESS + XTLS-Vision + REALITY）**
  放弃造假协议，直接运行货真价实的标准 TLS 1.3，并且叠上了三层现代护甲：
  1. **uTLS 浏览器指纹伪装**：解决 Go 语言标准库 `crypto/tls` 或原生 OpenSSL 发出的 ClientHello 在 **JA3 / JA4 指纹**上与真实浏览器格格不入的问题。打开 `chrome` / `safari` / `randomized` 指纹后，握手包自动带上真实的 GREASE 值和 Chrome 110+ 扩展乱序特征；
  2. **真实网站回落与借壳（Fallback / REALITY）**：[Trojan](/guides/trojan-airport-guide/) 把未通过 56 字节密码校验的探测流量原样转给本地真 Nginx 网站；[VLESS + REALITY](/guides/vless-protocol-guide/) 更进一步，直接把探测流量四层透传给外部真实大厂官网，连自有域名和证书都省了；
  3. **XTLS-Vision 消除 TLS-in-TLS 嵌套轮廓**：传统 Trojan 和普通 VLESS+TLS 无法掩盖“外层 TLS 刚建好，内层立刻出现 ClientHello (~517B) → 大块证书链回包 → 极短确认包”的嵌套包长节奏；Vision 在内层 TLS 握手初期精准插入随机填充打散长度分布，握手一结束立刻退场恢复高速直通，把最后一块短板也补齐了。

### 维度三：移动端功耗、桌面端吞吐与低配路由器的真实算力账

同样跑一条 100Mbps 的 4K 视频流，不同协议在手机、电脑和路由器上烧掉的算力和电量天差地别：

- **单层纯对称加密派（SS AEAD / AEAD-2022）**：只跑一遍对称加密（有硬件 AES 时走 `AES-GCM`，无硬件 AES 的老路由器走 `ChaCha20-Poly1305`），没有 TLS 非对称密钥交换，没有 HTTP/WS 帧头，**手机最省电、低配硬路由（如 MT7621）最能跑出高吞吐**。
- **单层 TLS 1.3 零冗余派（Trojan / VLESS + Vision + REALITY）**：外层 TLS 1.3 加密一遍，应用层彻底不加密，也没有 WebSocket 掩码运算。在现代手机和带 AES-NI / ARMv8 Crypto 的电脑上，长连接大吞吐和续航表现非常接近 SS；在无 AES 指令集的老路由器上，TLS 1.3 协议栈会自动把 `TLS_CHACHA20_POLY1305_SHA256` 排在首位救场，只是高并发建连时的 X25519 握手峰值仍略高于 SS。
- **双重加密 + 掩码开销派（默认配置下的 VMess + WS + TLS）**：外层 TLS 1.3 加密一遍，内层 VMess 默认 `security: "auto"` 再加密一遍，中间 WebSocket 层按 RFC 6455 标准还得对客户端上行每个字节做一遍 32 位 Masking 异或拷贝。在桌面电脑上靠 CPU 性能硬扛还能跑快，放到手机上连续看剧机身容易温热掉电，放到百元硬路由上直接把单核顶到 100% 掉线。如果必须走 WS+TLS 过 CDN，优先选零内层加密的 **`VLESS + WS + TLS`**（或自建 VMess 明确在真 TLS 下把内层加密设为 `none`）。
- **用户态 QUIC 暴力发包派（Hysteria2 / TUIC）**：QUIC 协议栈跑在用户态 Go 程序里，无法像 TCP 那样充分借用操作系统的内核卸载（TSO/GSO），再加上 Hysteria2 的 Brutal 拥塞控制在高丢包时会主动多发冗余包抢带宽——在桌面电脑上救活晚高峰烂公网爽到飞起，但**在手机 5G 环境下长期高带宽挂 Hysteria2，机身发热和耗电会明显高于同带宽的 TCP 单层协议**，手机端更适合拿它当弱网应急备胎，日常还是走 TCP 单层协议更省电。

### 维度四：UDP 转发与弱网抗丢包三流派

打跨服游戏、挂 Discord 语音、开视频会议以及刷默认走 HTTP/3（UDP 443）的 YouTube，比拼的就是协议处理 UDP 的方式：

1. **原生无状态 UDP（Shadowsocks）**：每个 UDP 包独立做一次 AEAD 加密，直接经底层 UDP 发出去，没有任何 TCP 队头阻塞，在专线机场里还能轻松拿到游戏机梦寐以求的 Full Cone NAT（NAT1/NAT2）。唯一天敌是封死出站 UDP 的校园网/企业网，或晚高峰限死 UDP 的家用宽带。
2. **UDP-over-TCP 隧道（Trojan、VMess、VLESS）**：把 UDP 数据报装进 TCP/TLS 字节流里过海。优点是只要 443 端口 TCP 通就能稳稳穿透严苛内网；缺点是一旦公网发生 5% 以上丢包，底层 TCP 重传会把后面的实时语音包全堵死（TCP Meltdown），游戏瞬间瞬移、语音变机器人。
3. **原生 QUIC 承载（sing-box / mihomo 下的 Hysteria2 / TUIC v5）**：TUIC v5 支持 `native` 模式走 QUIC Datagram 帧独立传 UDP，彻底告别队头阻塞；Hysteria2 则靠 Brutal 拥塞控制硬扛 15% 以上的跨国公网丢包。但只要遇到当地运营商晚高峰“Q 死 UDP”，就要果断一键切回 TCP 系协议。

### 维度五：客户端兼容门槛与“时间同步娇气度”

工程上最好用的协议，往往不是纸面参数最炫的，而是**最不容易因为一点环境小毛病就罢工的**：

- **时钟容错红黑榜**：
  - **最娇气**：[SS AEAD-2022](/guides/shadowsocks-ss-airport-guide/)（容忍 **±30 秒**）、[VMess AEAD](/guides/v2ray-vmess-airport-guide/)（容忍 **±90 秒**），外加开启了 `maxTimeDiff` 严格校验的 REALITY 服务端。只要你的 Windows/Linux 双系统时钟差了几分钟，或者廉价路由器断电重启没跑起 NTP，这类节点立刻集体静默超时。
  - **最皮实**：[Trojan](/guides/trojan-airport-guide/)、标准 **VLESS + TLS** 和传统 **SS AEAD**。只要设备年份没离谱到让 SSL 证书看起来“过期”，时钟差个十分钟照样秒连。
- **客户端内核门槛**：
  - 标准 SS AEAD、VMess、Trojan 几乎通吃过去五年发布的所有客户端和老路由器固件；
  - SS AEAD-2022、VLESS + Vision + REALITY、Hysteria2 / TUIC 则必须告别停更的原版 Clash，升级到 **`mihomo`（Clash Verge Rev / FlClash）**、**[sing-box](/guides/sing-box-complete-guide/)（SFI / SFA / SFM / Hiddify）**、**`Xray-core`（v2rayN / v2rayNG）** 或新版 **Shadowrocket / Stash**（完整选型见 [全平台客户端配置中心](/clients/)）。

### 跨客户端字段命名与订阅转换避坑总表

日常同时在 Windows、macOS、iPhone 和路由器上折腾多协议订阅时，最让人血压升高的往往不是协议不懂，而是**同一个意思的参数，在四个客户端生态里叫四个不同的名字**，一不小心就会在手改配置或订阅转换时填串：

| 参数真实含义 | Clash (`mihomo`) YAML | `sing-box` JSON | `Xray-core` / v2rayN | Shadowrocket / URI 常见名 | 最常踩的兼容暗坑 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **加密方式（SS/VMess）** | `cipher` | `method` (SS) / `security` (VMess) | `method` / `security` | `scy` (VMess) / `method` | 把 Clash 的 `cipher` 抄进 sing-box 会直接报 `unknown field` |
| **TLS 证书校验域名** | `sni` / `servername` | `tls.server_name` | `serverName` | `sni` / `peer` | 中转节点改入口 IP 时，切忌把 `sni` 顺手改成 IP |
| **跳过证书验证** | `skip-cert-verify` | `tls.insecure` | `allowInsecure` | `allowInsecure` | 公网直连务必 `false`，切勿当修错万能开关 |
| **uTLS 浏览器指纹** | `client-fingerprint` | `tls.utls.fingerprint` | `fingerprint` | `fp` / 插件指纹 | REALITY 模式下必填（如 `chrome`），sing-box 还需配 `enabled: true` |
| **VLESS 流控模式** | `flow` | `flow` | `flow` | `flow` | 仅限纯 TCP 填 `xtls-rprx-vision`；WS/gRPC 必须留空 |
| **WS 早期数据优化** | `ws-opts.max-early-data` | `transport.max_early_data` | `path` 后拼 `?ed=2048` | `path` 后拼 `?ed=2048` | 老转换器常把 `?ed=2048` 当普通路径发给 Nginx 导致 `404`/`400` |
| **VMess 额外 ID** | `alterId` | `alter_id` | `alterId` | `aid` | 2026 年一律强制填 **`0`**，填 `64` 会被现代内核直接拒连 |

用在线订阅转换工具（或者自建 Sub-Store）把通用节点转成 Clash YAML / sing-box JSON 时，如果发现转换后突然连不上，九成就是上面表格里的某一项字段没对齐——比如把 `alterId` 默认补成了旧值、漏掉了 REALITY 的 `client-fingerprint: chrome`，或者把 `sing-box 1.11+` 已经废弃的 `geoip`/`inbound.sniff` 塞进了新版配置里。对照这张表查一圈，基本都能一针见血。

### 顺手理清三种机场订阅格式：为什么同一家机场要发三套链接？

打开机场控制台，你会看到“通用订阅（Base64）”、“Clash 订阅（YAML）”和“sing-box 订阅（JSON）”好几个按钮。搞明白它们的设计差别，选对订阅格式能帮你省掉一半的配置排障时间：
- **通用节点列表订阅（Base64 编码的 `ss://`、`vmess://`、`trojan://`、`vless://`、`hysteria2://` 链接集合）**：只包含纯节点信息，**不自带分流规则和 DNS 配置**。适合 `v2rayN`、`v2rayNG` 和 `Shadowrocket` 这类由客户端自己管分流规则的软件；缺点是各协议 URI 扩展参数（比如 `fp`、`ed`、`alpn`）在老转换器里容易解析丢失。
- **Clash / `mihomo` 订阅（YAML）**：不仅包含所有节点，还打包了机场维护好的**策略组（自动测速、流媒体分流、AI 专属分组）和规则表**。桌面端（Clash Verge Rev / FlClash）和 Stash 用户拿来就能直接用，开箱体验最省心。
- **`sing-box` 专属订阅（JSON）**：打包了现代全协议节点、`.srs` 二进制规则集引用和独立分流 DNS 引擎，**iOS 官方 SFI、Apple TV SFT 和 Android SFA 用户直接粘贴即可丝滑上车**。唯一要注意的就是前文反复强调的：确认机场下发的 JSON 模板版本（如 1.11+ / 1.12+）与你本地安装的 sing-box App 版本匹配，避免撞上破坏性语法变更。

---

## 容易被忽略的另一半：`应用层协议 × 传输层承载` 组合矩阵

很多新手看机场节点列表只看协议名字，其实决定真实体验的永远是 **`应用层协议 × 传输层承载（Transport）`** 的完整乘积。同样写着 VLESS，跑在 `Raw TCP + REALITY` 上和跑在 `WS + TLS + CDN` 上，延迟、吞吐和抗封锁逻辑完全是两个物种：

| 传输层承载 | 底层协议 | 典型搭配协议 | 握手与开销 | CDN 兼容 | 一句话核心边界 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Raw TCP（裸连）** | 纯 TCP | SS AEAD-2022、裸 VMess | **最低（0-RTT）** | 不支持 | 吞吐天花板；**仅限 IEPL/IPLC 专线或加密中转，严禁公网直连** |
| **Standard TLS 1.3** | TCP + TLS 1.3 | Trojan、VLESS + Vision | **很低（1-RTT）** | 不支持 | 单层真加密 + 网站回落；中转与常规直连最均衡通吃 |
| **REALITY** | TCP + 改造 TLS 1.3 | VLESS + Vision | **很低（1-RTT）** | 不支持 | 免域名免证书、借壳大厂指纹；当前高审查公网直连天花板 |
| **WebSocket (WS+TLS)** | HTTP/1.1 + TLS | VLESS、VMess、Trojan-WS | 中（3 RTT + 掩码） | **极佳** | 穿 Cloudflare CDN 救砖与过严苛企业 HTTP 代理的保底神器 |
| **gRPC + TLS** | HTTP/2 + TLS | VLESS、VMess、Trojan | 中（H2 复用） | 较好 | 减少高频建连；公网高丢包下易触发单连接队头阻塞 |
| **HTTPUpgrade / XHTTP** | HTTP/1.1–3 + TLS | VLESS、VMess | 中低 | 较好 | 剥离 WS 掩码开销或拆分上下行流；高吞吐 CDN 穿透的新方向 |
| **QUIC / UDP** | UDP + TLS 1.3 | Hysteria2、TUIC v5 | 低（支持 0-RTT） | 不支持 | 晚高峰高丢包烂公网的物理救星；需防运营商晚高峰限 UDP |

---

## 高频四组两两对决：帮你在节点列表里一秒拍板

在翻阅 [协议百科](/protocols/) 时，大家 90% 的纠结其实就集中在下面四组对决里，直接给你干脆利落的结论：

### 1. Shadowsocks (AEAD-2022) vs Trojan：专线和中转机场怎么选？
- **怎么选**：在 IEPL/IPLC 专线或优质国内中转机场里，**两条都是绝对主力，哪个延迟低、不掉速用哪个**。
- **细微取舍**：追求极致 0-RTT 网页秒开、家里是低算力百元硬路由，或者需要原生 UDP 打游戏，优先选 **SS AEAD-2022**（注意保持设备时间同步在 ±30 秒内）；如果你所在地的宽带运营商晚高峰喜欢对高位端口未知随机流偷偷限速，或者懒得操心双系统时钟漂移，**Trojan** 走标准 TLS 1.3 往往更稳当。

### 2. VMess vs VLESS：老牌功勋与零冗余继任者
- **怎么选**：只要你的客户端支持，**能选 VLESS 就别选 VMess**。
- **核心差距**：同样套 `WS + TLS` 过 CDN，VLESS 直接卸掉了 VMess 的内层二次加密和 ±90 秒时钟强校验，手机更省电、路由器更轻松、永远不会因为时钟慢两分钟全线超时；而在公网直连上，VLESS 更独占 XTLS-Vision 和 REALITY 两张王牌。VMess 今天的价值在于老牌机场存量专线节点的稳健运行，以及兼容极老旧的终端设备。

### 3. Trojan vs VLESS + REALITY：公网直连谁更稳？
- **怎么选**：**强审查公网直连自建首选 VLESS + Vision + REALITY；追求 100% 全端老设备兼容和中转通吃选 Trojan。**
- **核心差距**：两者都是单层 TLS 1.3 零冗余加密，大流量吞吐几乎打平。Trojan 胜在全平台兼容无死角，但直连服务端必须买域名、续证书、搭伪装站，且缺少对抗 TLS-in-TLS 嵌套轮廓的原生流控；VLESS + Vision + REALITY 彻底免除域名和证书运维，借用高信誉大厂指纹并抹平嵌套特征，唯一门槛是客户端必须升级到现代内核。

### 4. sing-box vs mihomo (Clash Meta)：客户端内核怎么挑？
- **怎么选**：**苹果全家桶（iOS / Apple TV）、低内存硬路由、以及爱折腾多协议/WireGuard 链式落地的玩家优先上 sing-box；Windows/macOS 桌面端且只吃机场现成 Clash YAML 订阅的用户留在 mihomo 最省心。**
- **核心差距**：`mihomo` 吃透了全行业最庞大的 Clash YAML 订阅生态，Clash Verge Rev / FlClash 桌面体验极其成熟，对老配置向后兼容宽容；`sing-box` 靠 `.srs` 二进制规则集和官方 SFI/SFA/SFM 客户端在 **iOS 50MB 内存红线防杀后台**、规则化 DNS 引擎和架构洁癖上领先半个身位，但大版本破坏性语法变更较勤，对机场订阅模板更新速度要求更高。

---

## 三端硬件差异化调优：电脑、手机、路由器到底该怎么配协议？

同样一份多协议机场订阅，导入电脑、手机和家里路由器之后，**千万别偷懒三台设备全锁死在同一个协议和同一套参数上**。三类设备的物理瓶颈完全不同，按硬件特性差异化搭配，体验能直接提升一个档次：

### 1. 桌面端（Windows / macOS / Linux）：吃满千兆宽带与低延迟跟手
- **硬件特征**：供电无限、散热充裕，现代 x86_64 芯片自带 AES-NI、Apple Silicon 自带 ARMv8 Crypto，单核加解密算力严重过剩。
- **协议与内核建议**：专线/中转机场直接用 **Shadowsocks AEAD-2022** 或 **Trojan**，公网直连首选 **VLESS + XTLS-Vision + REALITY**，晚高峰烂公网切 **Hysteria2**。开启 TUN 虚拟网卡模式时，协议栈优先选 **`mixed`**（TCP 走系统内核栈保住千兆吞吐，UDP 走用户态 `gvisor` 栈保住 NAT 精度）。
- **避坑提醒**：桌面端写代码、连公司内网或跑 Docker 时，如果开启 FakeIP 导致内网域名解析错乱，干脆改用**真 IP 分流加密 DNS**（国内域名直连阿里/腾讯 DoH，海外域名走代理 DoH），省心度拉满。

### 2. 移动端（iOS / Android）：死守续航、不发烫、防后台被杀
- **硬件特征**：电池和散热极其金贵，5G/Wi-Fi 频繁切换，且 **iOS 给第三方 VPN 扩展划了 50MB 物理内存死红线**。
- **协议与内核建议**：手机端尽量**坚决避开默认双重加密的 `VMess + WS + TLS`**（连续刷高清视频机身发热和掉电非常明显），也尽量不要在 5G 环境下全天候拿高耗电的 Hysteria2 当主力；日常主力锁定单层加密的 **Trojan**、**VLESS + REALITY** 或 **Shadowsocks**。iOS 用户强烈推荐配合 **`sing-box`（SFI）的 `.srs` 二进制规则集**或精简规则的 Shadowrocket，把常驻内存死死压在 50MB 红线之下，锁屏一整天也不掉后台。
- **避坑提醒**：把策略组自动测速（`urltest`）间隔调大到 10–30 分钟，别设成每 30 秒全节点测速一遍，否则手机基带和 CPU 永不休眠，一晚上待机掉电 20% 都是常态。

### 3. 家用硬路由与 OpenWrt 软路由：算力与内存精打细算
- **硬件特征**：百元级硬路由（如 MT7621、IPQ4019 等老架构）往往**没有硬件 AES 加速指令**，且总内存只有 128MB–256MB；近年的 ARM64 路由器或 x86 软路由（如 N100/J4125）算力则宽裕得多。
- **协议与内核建议**：无硬件 AES 加速的入门级硬路由，跑专线机场首选 **`Shadowsocks (ChaCha20-Poly1305 / 2022-blake3-chacha20-poly1305)`**，把纯软件加密效率榨干；如果必须跑 TLS 类协议（Trojan / VLESS），确保客户端优先协商 `TLS_CHACHA20_POLY1305_SHA256` 套件，同时在 OpenWrt 上优先选用加载 `.srs` / `.mrs` 二进制规则集的 `sing-box`（`homeproxy`）或 `mihomo` 插件，别把笨重的全量明文规则塞进 128MB 内存里。

---

## 实战场景决策矩阵：7 类真实环境直接抄作业

不用背参数，对照你此刻所处的网络环境和手里的设备，直接从下表里拿走最优组合：

| 你的真实使用场景 | 首选协议组合 | 备选兜底方案 | 工程师避坑提醒 |
| :--- | :--- | :--- | :--- |
| **IEPL / IPLC 专线或优质国内中转机场** | **Shadowsocks (AEAD / AEAD-2022)** | **Trojan** | 专线负责物理稳态，SS 发挥 0-RTT 与极低 CPU 优势；遇运营商 QoS 限速立刻切 Trojan |
| **海外 VPS 自建或高强度公网直连** | **VLESS + XTLS-Vision + REALITY** | **Trojan (完整回落 + uTLS)** | 免域名免证书、抹平 TLS-in-TLS 特征；务必开启 `fp=chrome` 并关闭 `Mux` |
| **海外直连 IP 路由劣化，需套 Cloudflare CDN** | **VLESS + WS + TLS** | **VMess + WS + TLS** | WS 原生穿透 CDN；优先用 VLESS 砍掉双重加密，ALPN 设为 `["http/1.1"]` |
| **严苛企业内网 / 校园网（仅放行 80/443）** | **Trojan (443)** 或 **VLESS + WS + TLS** | **VMess + WS + TLS** | 外观 100% 等同普通 HTTPS 网页浏览；遇强制 HTTP 透明代理时切 WS+TLS |
| **百元低算力硬路由 / OpenWrt 全屋代理** | **Shadowsocks (ChaCha20 / AES)** | **Trojan (sing-box 内核)** | 坚决避开双重加密；无 AES 指令集路由器优先用 ChaCha20，配 `.srs` 省内存 |
| **iOS / Android 手机全天后台挂机** | **sing-box (SFI/SFA) + Trojan/VLESS/SS** | **Shadowrocket + 单层协议** | 用 `.srs` 规则集死守 iOS 50MB 内存红线；日常尽量少用高耗电的双重加密或暴力 QUIC |
| **晚高峰跨国普通公网高丢包 / 大流量视频** | **Hysteria2 / TUIC（sing-box / mihomo）** | 更换专线中转机场 | QUIC 拥塞控制专治高丢包烂公网；若当地晚高峰限死 UDP，秒切回 TCP 节点 |

---

## 跨协议四层排障方法论与 6 个典型故障现场

订阅里躺着五六种协议，一旦断网或变慢，最忌讳像无头苍蝇一样一个个点着试。按下面这**四层排查顺序**，两分钟就能把病根锁死：

1. **第一层：核对系统时钟与客户端内核版本**
   如果只有 VMess 或 SS AEAD-2022 全线超时，而同机场的 Trojan / 普通 VLESS 活蹦乱跳，99% 是本机系统时间歪了（校准 NTP 秒恢复）；如果导入订阅后某些节点直接蒸发或报 `unsupported`，99% 是你还在用停更的老版 Clash 或古董客户端。
2. **第二层：区分“协议被拦截”还是“物理线路拥塞”**
   白天能跑满宽带、一到晚上 8 点全协议一起延迟飙升丢包，那是国际骨干网或中转带宽物理堵车，换同线路下的其他 TCP 协议基本没用，要么换专线，要么切 QUIC 节点硬扛；如果全天候连不上、切到 TLS/REALITY 或套 CDN 节点立刻丝滑，那才是原有协议特征撞上了网关过滤。
3. **第三层：核对传输层与安全字段（SNI、ALPN、fp、flow、Mux）**
   WS+TLS 报 `400/404` 查 `path`、`host` 和 `?ed=2048`；Trojan 报 `x509` 查 `sni` 和本地系统年份；REALITY 报 `handshake failed` 查 `pbk`、`sid`、`fp` 是否留空以及是否错把 `xtls-rprx-vision` 配在了 WS 上或顺手开了 `Mux`。
4. **第四层：排查本地 DNS 分流、TUN 路由与运营商 UDP 限速**
   日志明明显示代理握手成功、网页却死活转圈，多半是本地 DNS 污染、国内 DNS 漏写 `direct` 导致国内网站绕海外、FakeIP 拦住了公司内网域名，或者浏览器走 HTTP/3（QUIC）撞上了运营商 UDP 443 限速（在路由里 `reject` 掉 `protocol: quic` 立马清静）。

### 跨协议高频报错日志关键字速查表

遇到节点飘红连不上，打开客户端日志复制报错关键字，直接对照下表锁定根因，省去满网搜过期教程的时间：

| 日志报错关键字 | 常见涉及协议/内核 | 90% 的真实病根 | 一句话修复动作 |
| :--- | :--- | :--- | :--- |
| `i/o timeout` / `EOF`（仅部分协议） | VMess / SS AEAD-2022 | 本机系统时钟偏差超过 ±90s 或 ±30s | 系统日期时间里强制执行一次 NTP 同步 |
| `AEAD required` / `invalid user` | VMess | 订阅仍下发远古 `alterId: 64` | 将节点 `alterId`（`aid`）手动改为 **`0`** |
| `x509: certificate is valid for...` | Trojan / VLESS / VMess+TLS | `sni` 填错或被误改成中转 IP | 把 `sni` 改回落地机证书真实域名，切勿开跳过校验 |
| `x509: certificate expired / unknown` | 所有 TLS 类协议 | 服务端证书过期、本机年份错乱或路由器缺根证书 | 核对设备年份；OpenWrt 补装 `ca-bundle` |
| `websocket: bad handshake (400/404)` | WS + TLS 节点 | `path` 大小写错、`host` 错配或反代不支持 `?ed=2048` | 核对路径斜杠与 Host，先删掉末尾 `?ed=2048` 测试 |
| `REALITY requires uTLS` / `invalid public key` | VLESS + REALITY | 漏填 `fp` 指纹，或把服务端私钥误填进客户端公钥 | 补全 `fp: chrome`，逐字符核对服务端 `PublicKey` |
| `flow not supported` | VLESS + Vision | 把 `xtls-rprx-vision` 配在了 WS/gRPC 上，或开了 `Mux` | WS/gRPC 清空 `flow`；纯 TCP REALITY 关闭 `Mux` |
| `decode config: unknown field` | `sing-box` 1.11/1.12+ | 机场订阅模板语法落后于本地新版内核 | 换用机场新版 `sing-box` 订阅，或用现代转换工具更新语法 |
| `too many open files` | OpenWrt / Linux 软路由 | 系统默认文件描述符上限 `1024` 被高并发打满 | 在服务启动脚本里将 `nofile` 上限调至 `65535` |

### 6 个真实高频排障速查现场
- **现场 A：刚切完双系统，VMess 和 SS AEAD-2022 全军覆没，Trojan 却正常** → 立刻打开系统日期时间设置，强制 NTP 同步一次时间。
- **现场 B：机场刚上新了 VLESS + REALITY 和 Hysteria2，更新订阅后列表里压根看不见** → 卸载停更的原版 Clash，升级至 Clash Verge Rev / FlClash（`mihomo`）或 sing-box 客户端。
- **现场 C：WS + TLS 节点刷网页正常，但挂 SSH 终端每隔一分钟准点假死断线** → WebSocket 反代/CDN 空闲超时机制所致，给 SSH 加上心跳包，或把 SSH 流量分流给纯 TCP 的 Trojan / SS / VLESS 节点。
- **现场 D：网页测速很快，但开着下载或多线程同步动不动断流归零** → 检查是否在客户端里全局开启了 `Mux` / `smux` 多路复用，立刻关掉！
- **现场 E：Hysteria2 刚连上几秒飙到几百兆，半分钟后速度直接归零断联** → 检查配置的上下行带宽是否填爆了自家宽带，调回真实带宽的 70%–80%；若依然如此，说明遭遇运营商晚高峰 UDP QoS，立刻切回同机场 TCP 节点。
- **现场 F：手机挂代理半天就发烫掉电，或者 iPhone 锁屏几分钟 VPN 图标自己消失** → 检查主力节点是不是默认双重加密的 `VMess + WS + TLS`（改用单层 Trojan/VLESS/SS），同时在 iOS 上换用支持 `.srs` 二进制规则集的客户端避免突破 50MB 内存红线。

---

## 写给朋友的四个选型避坑忠告

最后用四句掏心窝的大白话收尾，帮你绕开代理圈最常见的营销话术和折腾陷阱：

1. **别把“支持最新协议”等同于“线路质量好”**
   有些低价直连机场会在宣传页里把“全节点 VLESS + REALITY + Hysteria2”写得天花乱坠，但底层租的依然是晚高峰炸裂的廉价普通公网机房。新协议只能提高**防封存活率**或在丢包下多抢一点带宽，永远替代不了优质 BGP 中转或 IEPL/IPLC 专线带来的低延迟与稳态。挑服务时，协议和线路两张牌必须合在一起看。
2. **彻底远离只剩 SSR 和废弃流加密的老旧服务**
   如果到了 2026 年，还有服务商只给你下发 [ShadowsocksR (SSR)](/guides/shadowsocksr-ssr-airport-guide/) 订阅，或者 SS 节点还在用 `rc4-md5`、`aes-256-cfb` 这类早已被密码学界和现代内核扫地出门的加密方式，说明其后端运维早已停摆，既不安全也无法兼容 `sing-box` 等新一代客户端，趁早换掉。
3. **管住手，别把 `Mux` 和 `skip-cert-verify` 当成“万能提速/修错开关”**
   在已经跑着 HTTP/2、TLS、WS 或 XTLS-Vision 的现代连接上强开全局 `Mux`，99% 的结果是越开越卡、制造队头阻塞；而在公网直连节点上随手勾选 `skip-cert-verify` / `allowInsecure`，等于亲手拆掉 TLS 的防中间人城墙。排障时临时测五秒可以，日常使用务必统统关掉。
4. **永远保留“主力协议 + 互补兜底协议”的双保险**
   有了现代多协议内核（[sing-box](/guides/sing-box-complete-guide/) 与 `mihomo`），你根本不需要在一棵树上吊死。最从容的日常配置永远是**双保险搭配**：主力用一条省电、低延迟的专线 **SS AEAD-2022 或 Trojan**；订阅里同时留好 **VLESS + REALITY**（应对高审查直连）、**WS + TLS**（应对严苛企业内网或 CDN 救砖）以及 **Hysteria2**（应对晚高峰高丢包弱网）。不管你出差连酒店 Wi-Fi、进公司内网还是遇到晚高峰运营商抽风，点一下切换就能无缝续命。

### 附：四类典型用户的“拿来就用”黄金配方
- **日常通勤 / 刷推看视频 / 苹果全家桶**：`sing-box (SFI/SFM/SFT)` + `.srs` 精简规则集 + 专线 **Trojan / SS AEAD-2022** 主力 + 一条 **VLESS + WS + TLS** 备用。
- **开发者 / 跨境办公 / AI 工具重度用户**：桌面端 `Clash Verge Rev (mihomo)` 或 `sing-box`（TUN `mixed` 栈 + 真 IP 分流加密 DNS）+ 专线节点主力 + 通过 `detour` 链式挂载一条独享静态纯净落地出口，彻底告别高频验证码与风控。
- **联机游戏 / Discord 语音玩家**：专线 **Shadowsocks AEAD-2022（原生 UDP）** 优先，搭配 **TUIC v5（`native` UDP）** 备选，尽量避开公网高丢包链路下的 UDP-over-TCP 协议。
- **海外 VPS 自建极客**：一台主机同时起 **`VLESS + XTLS-Vision + REALITY`**（日常主力低耗电高隐蔽）与 **`Hysteria2`（配端口跳跃）**（晚高峰骨干网丢包应急），客户端统一交给 `sing-box` 或 `mihomo` 调度，既省域名证书钱，又把全天候存活率拉到最高。

### 附：一秒看懂机场节点命名背后的真实协议栈

打开一家主流多协议机场的节点列表，里面满屏都是缩写和黑话。把下面五种最常见的节点命名拆解开，你点选节点时心里立刻就有底了：
- **标着 `IEPL / IPLC` + `SS` 或 `SS2022`**：跨境段走私有专线，协议走 0-RTT 单层对称加密。最适合日常刷网页、高频短连接、低配硬路由和原生 UDP 联机游戏，唯独注意 `SS2022` 要保证本机时间偏差在 ±30 秒以内。
- **标着 `BGP中转` + `Trojan`**：国内多线 BGP 入口做四层转发到海外 Trojan 落地机，全程标准 TLS 1.3 单层加密。抗运营商晚高峰 QoS 限速能力极强，不娇气不挑时钟，手机电脑路由器全平台通吃，是最省心的日常“水桶机”。
- **标着 `直连` + `VLESS-REALITY`**：没有国内中转机，你的设备直连海外服务器 IP，靠 REALITY 借壳大厂真实证书和 XTLS-Vision 抗嵌套特征过公网。白天和线路不拥堵时极其丝滑省电，如果晚高峰遇到国际出口丢包变慢，属于物理链路拥塞而非协议失效。
- **标着 `CDN / 优选 / CF` + `WS-TLS`**：流量先连到 Cloudflare 等全球 CDN 的边缘节点再回源。握手比纯 TCP 多一次 HTTP Upgrade，延迟略高，但专治直连 IP 路由劣化和只放行 80/443 的严苛企业内网，是绝佳的应急保底通道。
- **标着 `Hy2 / Hysteria2 / TUIC`**：底层走 UDP/QUIC。专为晚高峰高丢包普通公网直连准备的带宽救星，看 4K 视频和大文件拉取往往有奇效；一旦在当地宽带遇到几秒后断崖掉速，多半是撞上了运营商 UDP 限速，秒切回前面的 TCP 节点即可。

### 往前看一步：TLS 0-RTT、ECH 与多协议共存的未来演进

如果你好奇接下来两三年代理协议还会往哪个方向卷，盯着三个关键词就够了：
1. **为什么主流 TLS 代理依然谨慎对待 TLS 1.3 0-RTT（PSK 会话恢复）？** 因为密码学规范明确指出 TLS 0-RTT 早期数据天生不防重放攻击，攻击者把截获的 0-RTT 代理首包反复重放给服务器可能暴露侧信道响应特征，因此在安全与极速之间，现代主流方案宁可稳扎稳打守住 1-RTT 完整前向保密握手。
2. **ECH（Encrypted Client Hello）的逐步铺开**：随着主流浏览器、DNS over HTTPS 和大型 CDN 逐步支持把握手第一枪里的明文 SNI 也一并加密，未来传统基于明文 SNI 的精准域名过滤难度会进一步抬升，而像 `sing-box` 这样的现代内核已经提前把 ECH 能力接进了底层 TLS 栈。
3. **传输形态彻底走向“正常互联网协议融合”**：无论是 REALITY 借壳真实大厂网站、XHTTP 把代理流打散成标准短 HTTP 请求，还是 Hysteria2/TUIC 全面拥抱 HTTP/3（QUIC），大趋势已经板上钉钉——**孤立造轮子的全随机加密流只留在私有专线里，公网对抗全面融入标准 HTTPS 与 HTTP/3 洪流**。

### 每季度一次的“协议与节点健康度”四步自检清单
不管你是长期用机场还是自己维护 VPS，每两三个月花三分钟按这四步做个小体检，基本可以全年稳如老狗：
1. **查内核与客户端版本**：确保桌面和手机客户端里的 `mihomo`、`sing-box` 或 `Xray-core` 保持在近半年活跃版本，及时拿到最新的 uTLS 浏览器指纹库（Chrome 每年都会迭代新指纹特征）和安全补丁。
2. **查证书校验与明文隐患**：翻一遍当前主力节点配置，确认 `skip-cert-verify` / `allowInsecure` 处于关闭状态、VMess 的 `alterId` 全为 `0`、没有任何残留的 `rc4-md5` / `cfb` / SSR 老节点。
3. **查晚高峰实感与 UDP 可用性**：在晚上 9 点左右分别测一下主力 TCP 节点与备用 QUIC 节点的延迟抖动和 YouTube 4K 拖动缓冲速度，提前验证备用协议随时可用，别等主节点真出状况了才发现备胎早已过期。
4. **查 DNS 泄漏与国内外分流**：随便打开一个国内测速站和海外 DNS 泄漏检测页，确认国内网站拿到的依然是本地最近 CDN 节点，海外域名解析完全走代理加密 DNS、没有漏给本地宽带运营商。
