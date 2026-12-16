---
title: "sing-box客户端教程：JSON 入站出站配置、systemd 服务化与日志排查"
description: "sing-box 通用代理平台 Linux 命令行实战教程，详解安装校验、标准 JSON 入站/出站与路由结构、systemd 服务化开机自启、规则集更新以及日志排障方法。"
slug: "sing-box-client-tutorial"
category: "linux"
categoryLabel: "Linux客户端"
primaryKeyword: "sing-box客户端教程"
secondaryKeywords: ["sing-box配置教程", "sing-box Linux systemd", "sing-box JSON配置", "sing-box入站出站", "sing-box日志排查"]
archiveCode: "ART-040"
publishedAt: "2026-12-16"
updatedAt: "2026-12-16"
answerFirst: "sing-box 是新一代高性能通用代理平台，以单文件零依赖、原生全面支持 VLESS/Reality/Hysteria2/TUIC/Shadowsocks/WireGuard 以及极低的内存占用，成为 Linux 无头服务器与进阶桌面用户的首选内核。标准部署流程分为四步：通过官方包源或 Releases 安装 sing-box 二进制；编写并通过 sing-box check 校验包含 inbounds、outbounds、route 与 dns 的 JSON 配置文件；配置 systemd 单元文件实现后台守护与开机自启；日常借助 journalctl 与内置日志级别快速定位握手、DNS 与分流故障。"
featured: false
relatedSlugs: ["linux-airport-clients-guide", "airport-subscription-import-tutorial", "airport-connection-failure-troubleshooting", "airport-subscription-failure-troubleshooting"]
howToSteps:
  - name: "安装官方最新版 sing-box 二进制"
    text: "使用官方 APT/RPM 软件源或 GitHub Releases 安装对应 CPU 架构的 sing-box，并执行 sing-box version 确认版本与编译特性标签（如 with_utls、with_clash_api）。"
  - name: "构建最小可用 JSON 配置文件"
    text: "在 /etc/sing-box/config.json 中配置 log、dns、inbounds（如 mixed 本地混合端口或 tun）、outbounds（机场节点与 direct）以及 route 分流规则。"
  - name: "执行静态语法与结构校验"
    text: "在启动服务前运行 sing-box check -c /etc/sing-box/config.json，确保 JSON 语法、字段版本与策略引用全部合法无误。"
  - name: "配置 systemd 服务并设置开机自启"
    text: "创建或核对 /etc/systemd/system/sing-box.service，启用自动重启策略与文件描述符限制，执行 systemctl enable --now sing-box 拉起服务。"
  - name: "验证本地端口连通并掌握日志排查"
    text: "使用 curl 通过本地混合端口测试 204 响应，遇到异常时使用 journalctl -u sing-box -f 查看实时握手与路由匹配日志。"
faqs:
  - question: "sing-box 为什么更新版本后，旧的 JSON 配置文件突然报错无法启动？"
    answer: "sing-box 迭代节奏较快，且严格执行配置弃用周期（例如旧版 geoip/geosite 本地文件逐步迁移为 rule_set 二进制规则集，部分入站嗅探与旧式 dns/route 字段在不同大版本中有所调整）。每次升级 sing-box 前，务必先执行 sing-box check -c config.json 观察废弃警告（deprecated），并对照对应版本的官方 Migration 文档微调字段。"
  - question: "机场只提供了 Clash YAML 或 Base64 订阅，怎么给 sing-box 用？"
    answer: "如果机场后台已原生提供「sing-box 订阅链接」，直接拉取 JSON 即可；如果机场未提供原生 sing-box 订阅，可以在本地使用开源转换工具（如 sing-box 生态的 sub-store 或本地转换脚本）将节点列表转换为 sing-box JSON 格式，切忌将机场订阅链接提交到来源不明的公共在线转换网站以防节点凭证泄露。"
  - question: "sing-box 在 Linux 上开 mixed 入站和开 tun 入站可以同时配置吗？"
    answer: "完全可以。inbounds 是一个数组，可以同时包含 type 为 mixed 的本地 HTTP/SOCKS5 代理端口（例如 127.0.0.1:7897）以及 type 为 tun 的虚拟网卡入站。不过在远程无头服务器上，如果仅需终端按需代理，建议只保留 mixed 入站以防误接管 SSH 流量。"
  - question: "如何判断 sing-box 的某条域名到底走了直连还是走了代理节点？"
    answer: "将配置文件中 log.level 临时调整为 info 或 debug，重载服务后使用 journalctl -u sing-box -f 实时观察输出。每一条出站连接都会打印出类似 outbound/direct 或 outbound/proxy 的明确标签，排查完后记得改回 warn 或 error 以减少磁盘日志写入。"
sources:
  - "sing-box 官方配置参考手册与版本迁移文档"
  - "Linux systemd.service 与 journalctl 官方手册"
  - "机场数据 jichangshuju.blog Linux 代理运维实践"
---

如果你在 Linux 无头服务器、树莓派、实验室 GPU 算力机或者纯命令行开发机上折腾过代理，大概率经历过那种“一个协议装一个客户端”的混乱年代：跑 VMess 得装一套 Xray，跑 Hysteria2 得另拉一个二进制，跑 Clash 订阅又得配一遍 mihomo，最后一台 1GB 内存的小机器光代理守护进程和庞大规则库就吃掉两三百兆内存，排查日志还得满世界翻不同目录。

换到 **sing-box** 之后，整个世界瞬间清静了。它是一个彻头彻尾的现代化单文件通用代理内核：没有历史包袱、零外部运行库依赖，一个几十兆的二进制就能原生通吃 Shadowsocks、VMess、VLESS（含 XTLS-Vision 与 Reality）、Trojan、Hysteria2、TUIC、WireGuard 和 AnyTLS；配合预编译的 `.srs` 二进制规则集，常驻内存往往能压在十几到几十兆，连 512MB 内存的老款树莓派或最低配云主机都能轻松扛住高并发。

但我也把丑话说在前面：**sing-box 不是给“只想点一下鼠标连上网”的纯新手准备的。** 它的配置文件是极其严格的纯 JSON（多一个尾部逗号、漏一个引号就直接报错罢工），而且作者迭代速度极快，大版本升级时经常彻底清理旧版废弃字段——如果你习惯直接 `apt upgrade` 一路回车不看变更日志，某天重启完服务器可能会发现代理突然起不来。

这篇教程按我自己在线上 Linux 服务器和开发机长期运维 `sing-box` 的真实笔记来写：从官方源与二进制安装、核对编译特性标签、彻底拆解 JSON 五大核心模块、用 `-C` 多文件目录把“机场节点”和“手写路由”优雅解耦，到 `systemd` 最小权限托管、远程 TUN 逃生防失联、SSH 隧道安全连 Web 面板切节点、生产级原子校验自动更新脚本，以及 `journalctl` 实战排障，全部一步步讲透。如果你想先搞清楚 Linux 桌面端怎么选客户端，或者终端环境变量、`git` SSH、`docker` 代理怎么配，建议搭配阅读上一篇 [Linux机场客户端指南](/guides/linux-airport-clients-guide/)；各底层协议的特性差异可参考 [协议技术解析](/protocols/)。

---

## 一、为什么 Linux 服务器和极客开发机越来越偏爱 sing-box？

在无头服务器、CI/CD 构建机、容器宿主机和家庭软路由上跑代理，我们最看重的从来不是界面好不好看，而是**省内存、不崩溃、配置能进 Git 版本管理、出了错能十秒看懂日志**。

| 评估维度 | sing-box 真实表现 | 对运维和开发者的实际价值 |
| :--- | :--- | :--- |
| **内存与启动速度** | Go 编写，配合 `.srs` 二进制规则集，常规配置常驻内存往往只有 15MB–40MB | 低配 VPS、树莓派、OpenWrt 软路由长期挂机毫无压力，冷启动毫秒级完成 |
| **协议覆盖面** | 原生集成 Shadowsocks（含 2022）、VMess、VLESS-Reality、Trojan、Hysteria2、TUIC、WireGuard、AnyTLS | 一套内核通吃目前几乎所有主流机场和自建节点，再也不用维护多套工具 |
| **工程化预校验** | 原生自带 `sing-box check` 静态校验和 `sing-box format` 自动格式化 | 改完配置先跑校验再重载，彻底告别少写个逗号把线上代理搞挂的惨案 |
| **多文件自动合并** | 支持 `-C /etc/sing-box` 读取整个目录的多个 `.json` 自动合并 | 可以把基础入站/DNS/路由和定时拉取的机场节点拆分存放，互不覆盖 |
| **客观门槛与局限** | 严格 JSON 语法（不支持原生注释和尾部逗号），跨次版本配置字段变更较勤 | 需要懂基础 Linux 终端命令，升级前必须养成查 `deprecated` 警告的习惯 |

如果你手里的机场已经原生提供了「sing-box 订阅链接」，或者你习惯用开源本地转换工具把节点规整成干净的 JSON 自己掌控，选 `sing-box` 会越用越上瘾。反过来，如果你在无头服务器上只有一条标准 Clash YAML 订阅、压根不想研究 JSON 结构，直接跑 `mihomo` 纯命令行内核会更省事。

---

## 二、安装 sing-box、核对编译特性与版本升级防踩坑

### 2.1 安装方式选择：官方软件源 vs 手动部署单二进制

安装前先敲一行 `uname -m` 确认机器架构：`x86_64` 对应 `amd64`，`aarch64` 对应 `arm64`（树莓派 4/5、ARM 云服务器）。

1. **Debian / Ubuntu / Fedora 推荐走官方包源**：
   按照 sing-box 官方文档导入仓库签名密钥和源地址后，直接用包管理器安装：
   ```bash
   sudo apt update
   sudo apt install sing-box
   ```
   走包源最大的好处是顺带帮你把标准的 `/usr/lib/systemd/system/sing-box.service`、配置目录 `/etc/sing-box/` 和工作目录 `/var/lib/sing-box/` 全建好了，省去手工写目录权限的麻烦。Arch Linux 用户则可以直接从官方社区源或 AUR 安装 `sing-box` / `sing-box-bin`。
2. **受限环境或指定稳定版本，走官方 GitHub Releases 手动部署**：
   如果你需要锁死某一个经过验证的稳定小版本（比如防止系统更新不小心跨大版本把配置搞崩），直接去官方 GitHub Releases 下载对应架构的 `.tar.gz` 压缩包（如 `sing-box-x.y.z-linux-amd64.tar.gz`），解压把二进制放进 `/usr/local/bin/sing-box` 并赋可执行权限：
   ```bash
   tar -xzf sing-box-*.tar.gz
   sudo install -m 755 sing-box-*/sing-box /usr/local/bin/sing-box
   sudo mkdir -p /etc/sing-box /var/lib/sing-box
   ```

### 2.2 装完第一件事：查版本和编译特性标签（Build Tags）

别急着写配置，先在终端跑一遍：
```bash
sing-box version
```
除了确认版本号，**重点盯紧输出里的 `Tags:` 这一行**。`sing-box` 编译时通过条件标签决定编进哪些模块，官方预编译包通常会自带这几个核心标签：
- **`with_quic`**：支持 Hysteria2、TUIC、HTTP/3 与 DoQ/DoH3 的前提，缺了它导入 Hysteria2 节点会直接报错；
- **`with_utls`**：支持模拟 Chrome / Firefox / Safari 等主流浏览器 TLS 指纹（Reality 节点必用）；
- **`with_clash_api`**：允许你开启本地控制接口，配合 Metacubexd 等 Web 面板在浏览器里可视化测速和切换机场节点；
- **`with_gvisor`**：开 TUN 模式时如果选用 `gvisor` 或 `mixed` 协议栈，必须带这个标签。

如果你是从某些精简第三方源装的包，发现缺了上面某个关键标签，赶紧换回官方源或官方 GitHub Releases 二进制。

### 2.3 老运维的保命习惯：锁住版本，拒绝盲目跨大版本自动升级

`sing-box` 的开发节奏非常果断——在一个次版本里标记为 `deprecated`（已弃用）的配置字段，往往在下个次版本就直接移除报错（比如老版本里广泛使用的 `geoip`/`geosite` 本地 `.db` 文件、部分旧式入站 `sniff` 字段和旧版 `dns` 写法，在新版大版本里都陆续演进到了 `rule_set` 和新式路由动作）。

所以在 Debian / Ubuntu 上，只要你把生产服务器上的 `sing-box` 调顺跑稳了，**强烈建议给包加上版本锁定**，避免哪天顺手敲 `sudo apt upgrade` 时把它静默升跨了大版本导致半夜断网：
```bash
# 锁定 sing-box 版本，日常 apt upgrade 不会自动改动它
sudo apt-mark hold sing-box

# 以后想主动升级时，先看官方 Migration 变更说明，再解锁升级
sudo apt-mark unhold sing-box
```
每次准备升级前，把新版二进制先解压到 `/tmp/sing-box-new` 跑一遍 `/tmp/sing-box-new check -c /etc/sing-box/config.json`，看到没有任何报错和刺眼的弃用警告再正式替换重启，永远零事故。

### 2.4 从 Xray / V2Ray 或 Clash 迁到 sing-box，先扭转这三个思维习惯

很多老玩家手搓过 Xray 或 Clash 配置，刚切到 `sing-box` 时最容易顺手写错三处结构：

1. **策略组和真实节点全都平级放在 `outbounds` 里**：在 Clash YAML 里，节点写在 `proxies`、策略组写在 `proxy-groups`，两家分居；但在 `sing-box` 里，`selector`（手选组）、`urltest`（自动测速组）、具体的 `vless`/`trojan`/`hysteria2` 节点以及 `direct` 直连出口，**全部平级放进同一个 `outbounds` 数组里**，彼此只靠唯一的 `"tag"` 名字互相引用。所以只要你改了某个节点的 `tag`，别忘了把引用它的策略组里对应的名字一并改掉，否则 `sing-box check` 会立刻报 `outbound not found`。
2. **告别旧版 `freedom` / `blackhole` 命名**：写惯了 V2Ray/Xray 的人常顺手把直连出站写成 `"protocol": "freedom"`、拦截写成 `"blackhole"`；在 `sing-box` 里直连统一叫 `"type": "direct"`，而拒绝/拦截连接、DNS 劫持、流量嗅探在较新版本里已经统一收拢成路由规则里的 `action`（如 `reject`、`hijack-dns`、`sniff`），整体设计比老内核干净规整得多。
3. **标准 JSON 绝不允许注释和末尾多余逗号**：在 Clash YAML 里写 `# 注释`、在 JSONC 里写 `// 注释` 习惯了，直接搬进 `sing-box` 配置文件里会当场报 `invalid character`。如果你确实想给复杂路由留说明，建议把注释写在独立的 README 或脚本模板里，真正喂给 `sing-box` 的 `.json` 文件保持绝对纯净的标准 JSON 格式。

---

## 三、彻底吃透 sing-box JSON 配置文件的五大核心模块

打开一份几百行的 `sing-box` 配置新手容易头晕，但剥掉枝叶，它永远只由五大顶层模块组成：**`log`（日志）、`dns`（域名解析）、`inbounds`（入站监听）、`outbounds`（出站节点与策略组）和 `route`（路由分流）**，外加一个可选的 `experimental`（放 Clash API 面板和缓存开关）。

下面这份是我精简打磨过的 **Linux 服务器/开发机本地混合端口最小可用骨架**（部署时把出站节点替换成你自己的机场参数，并按你机器安装的 `sing-box` 版本跑一遍 `sing-box check` 校验）：

```json
{
  "log": {
    "level": "warn",
    "timestamp": true
  },
  "dns": {
    "servers": [
      {
        "tag": "dns_remote",
        "address": "https://1.1.1.1/dns-query",
        "detour": "proxy"
      },
      {
        "tag": "dns_local",
        "address": "223.5.5.5",
        "detour": "direct"
      }
    ],
    "rules": [
      {
        "outbound": "any",
        "server": "dns_local"
      }
    ],
    "final": "dns_remote",
    "strategy": "ipv4_only"
  },
  "inbounds": [
    {
      "type": "mixed",
      "tag": "mixed-in",
      "listen": "127.0.0.1",
      "listen_port": 7897
    }
  ],
  "outbounds": [
    {
      "type": "selector",
      "tag": "proxy",
      "outbounds": [
        "auto",
        "node-hk-01",
        "node-jp-01",
        "direct"
      ],
      "default": "auto"
    },
    {
      "type": "urltest",
      "tag": "auto",
      "outbounds": [
        "node-hk-01",
        "node-jp-01"
      ],
      "url": "https://www.gstatic.com/generate_204",
      "interval": "10m",
      "tolerance": 50
    },
    {
      "type": "vless",
      "tag": "node-hk-01",
      "server": "hk.example.com",
      "server_port": 443,
      "uuid": "00000000-0000-0000-0000-000000000000",
      "flow": "xtls-rprx-vision",
      "tls": {
        "enabled": true,
        "server_name": "hk.example.com",
        "utls": {
          "enabled": true,
          "fingerprint": "chrome"
        }
      }
    },
    {
      "type": "trojan",
      "tag": "node-jp-01",
      "server": "jp.example.com",
      "server_port": 443,
      "password": "your-node-password",
      "tls": {
        "enabled": true,
        "server_name": "jp.example.com"
      }
    },
    {
      "type": "direct",
      "tag": "direct"
    }
  ],
  "route": {
    "rules": [
      {
        "ip_is_private": true,
        "outbound": "direct"
      }
    ],
    "final": "proxy",
    "auto_detect_interface": true
  }
}
```

把上面五个区块里最容易让新手栽跟头的实战细节逐个拆开讲透：

### 3.1 `dns` 模块：防死循环铁律与 `ipv4_only` 提速技巧

新手写 `sing-box` 配置踩得最狠的坑就是 **DNS 代理死循环**。

想象一下：你的机场节点 `server` 填的是域名 `hk.example.com` 而不是纯 IP。启动服务时，`sing-box` 想连上 `hk.example.com`，必须先做 DNS 解析查出它的 IP；如果你的 `dns` 配置里把所有域名查询一股脑全扔给了需要走 `proxy` 的 `dns_remote`（`1.1.1.1`），内核就彻底懵了——**“要解析机场域名就得先连上代理，要连上代理又得先解析机场域名”**，当场死锁，日志里狂刷 `dial tcp: lookup hk.example.com: no such host` 或 `i/o timeout`。

解法就在上面骨架的 `dns.rules` 里：**必须保证用于连接出站服务器自身域名的 DNS 查询，一律强制走 `detour: "direct"` 的国内本地 DNS（`dns_local`，如 `223.5.5.5` 或 `119.29.29.29`）！**（注：在不同大版本的 `sing-box` 中，解析出站域名的写法已逐步向 `route.default_domain_resolver` 演进，具体以你机器上 `sing-box check` 的提示为准）。

另外，注意骨架里的 **`"strategy": "ipv4_only"`**。国内很多双栈宽带、校园网或云服务器支持 IPv6，但机场落地节点往往只配了 IPv4。如果不限制解析策略，程序优先拿到目标网站的 IPv6（AAAA）记录塞进隧道，结果远端发不出去干等超时，每个网页白白多顿几秒；在明确机场落地不支持 IPv6 时，加上 `ipv4_only` 响应会立刻变干脆。

### 3.2 `inbounds` 模块：`mixed` 混合端口 vs `tun` 虚拟网卡

- **`mixed` 入站（无头服务器首选）**：一个端口（如 `7897`）同时吃 HTTP 和 SOCKS5 协议。监听地址一定写死 **`127.0.0.1`**，绝不随便写 `0.0.0.0` 或 `::` 裸奔到公网。如果确有局域网共享需求（比如给同一内网的另一台开发机、Docker 网桥容器或树莓派共用），一方面必须在 `mixed` 入站里配置 `users` 用户名/密码认证，另一方面要用宿主机防火墙（`ufw` / `nftables`）把来源 IP 严格限制在局域网私有网段内；如果你的部分本机工具习惯连 IPv6 回环地址 `::1`，与其把监听改成 `::` 暴露公网，不如再单独加一条仅监听 `::1` 的本地入站，把攻击面彻底锁死在本机回环里。
- **`tun` 入站（桌面端或软路由全机接管）**：需要接管所有不认环境变量的软件时，在 `inbounds` 数组里再加一个 `"type": "tun"` 对象，配好虚拟网段（如 `172.19.0.1/30`）、`auto_route: true` 和 `strict_route: true`。
  - **协议栈 `stack` 怎么选**：Linux 上性能最高、开销最低的是 **`system`**（直接走内核原生 TCP/IP 栈）；如果你遇到某些奇葩内核版本或容器网络下 `system` 栈兼容异常，再退而求其次选 **`mixed`**（TCP 走 system、UDP 走 gvisor）或纯 **`gvisor`**。
  - **MTU 别忘了按网络微调**：PPPoE 宽带环境下，把 TUN 的 `mtu` 设为 **`1400`**（而不是默认偏大的值），可以彻底避开大文件传输和 Git 大仓库拉取卡在 0% 的 MTU 黑洞。
  - **远程云主机开 TUN 前先埋逃生炸弹**：在远程 SSH 服务器上测试 `tun` 入站前，一定先在 `route.rules` 最顶部放行你的公网管理 IP 和 SSH 端口，并提前敲一条 `sudo systemd-run --on-active=5min /bin/systemctl stop sing-box`，确认新开窗口能正常 SSH 登录再取消定时停止，绝不拿服务器冒险。

### 3.3 `outbounds` 模块：策略组防抖、四大协议细节与链式落地绝活

骨架里我们用 `selector`（手动选择组）包住了一个 `urltest`（延迟自动优选组）和具体节点。有几个实操细节直接决定长期运行的稳健度：

1. **策略组防抖参数**：`urltest` 的 **`interval` 设为 `"10m"`（10 分钟）以上**，**`tolerance` 设为 `50`（毫秒）**——既不会高频探测浪费带宽和 CPU，又防止两个延迟只差十几毫秒的节点在晚高峰来回横跳把长连接（比如正在跑的 `git clone` 或大模型流式输出）直接切段。
2. **四大主流机场协议在 sing-box 中的关键避坑点**：
   - **VLESS-XTLS-Vision-Reality**：核对 `"flow": "xtls-rprx-vision"`、`"utls": { "enabled": true, "fingerprint": "chrome" }` 以及 `reality` 块里的 `public_key` 和 `short_id` 一字不差。**切记绝对不要给 XTLS-Vision 节点额外开启 `multiplex`（多路复用）**，Vision 协议本身禁止套娃多路复用，开了不是直接报错就是断流。
   - **Hysteria2**：基于 QUIC/UDP，速度爆发力极强，但参数里的 `up_mbps` 和 `down_mbps` 千万别乱填成几千 Mbps 虚标（填成贴合你实际宽带上下行带宽的真实数值，拥塞控制才稳）。如果在公司宽带或校园网跑 Hysteria2 发现前两秒满速、第三秒归零，那是运营商触发了 UDP QoS 限流，切回同机场的 TCP/Reality 节点即可。
   - **Trojan**：结构最简单稳定，唯一要注意的是 `tls.server_name`（SNI）必须和服务端证书域名一致，不要随手为了跳过校验去开 `insecure: true`，免得失去 TLS 证书防中间人保护。
   - **Shadowsocks 2022（如 `2022-blake3-aes-128-gcm`）**：性能极高且抗重放攻击能力强，但对本机系统时间精度要求极严，如果服务器时间漂移超过几十秒会直接被服务端静默丢包，务必确保 `timedatectl` 的 NTP 校时开启。
3. **一行配置搞定链式代理（`detour` 绝活）**：
   如果你需要在 Linux 服务器上高频调用对 IP 纯净度要求极高的海外 API（比如 OpenAI、Claude、Stripe 或跨境业务接口），普通机场的共享落地 IP 经常触发风控，而自己买的干净住宅/独立 IP 小鸡直连回国又慢又丢包。`sing-box` 的每个出站节点都原生支持 **`"detour"`** 字段——只要在你自建干净落地节点的 JSON 里加上一行 `"detour": "node-hk-01"`，流量就会自动先走机场高速香港中转专线出国，再加密跳转到你的干净独立 IP 落地机出站！不用写任何复杂的分流绕弯，一行字段把“专线低延迟”和“独立干净 IP”的优点全占了。
4. **机场没给原生 sing-box JSON 订阅怎么办？**
   越来越多中高端机场已经在后台直接提供「sing-box 订阅」了，拉下来就能用；如果你的机场只给 Clash YAML 或 Base64 通用订阅，**千万别把带着你个人 Token 和节点密码的订阅链接，随便贴到网上搜出来的公共在线转换网站里！** 稳妥的做法是在自己电脑、NAS 或这台 Linux 上用 Docker 跑一套开源本地转换服务（例如 `Sub-Store` 或开源 Python/Go 转换脚本）在本地离线转成 `sing-box` JSON，凭证一步都不离开你自己的机器。

### 3.4 `route` 与 `.srs` 二进制规则集：如何优雅实现国内外分流与本地编译？

上面最小骨架里我们只写了 `ip_is_private: true` 让局域网直连、其余全走代理（最适合只跑海外开发/拉镜像的无头服务器）。如果你在桌面开发机或软路由上需要**国内网站直连、海外走代理**，新版 `sing-box` 全面采用轻巧极速的 **`.srs` 二进制规则集（`route.rule_set`）**，彻底淘汰了过去动辄几十兆、解析缓慢的旧版 `.db` 文件。

配置 `.srs` 规则集有三条必须记牢的实操经验：
1. **配好 `download_detour` 防止冷启动卡死**：社区维护的 `geosite-cn.srs`、`geoip-cn.srs` 通常托管在 GitHub 上。如果这台机器直连 GitHub 很慢或不通，在远程 `rule_set` 条目里把 `download_detour` 指向你的代理出站（如 `"proxy"`），并把 `update_interval` 设为 `"7d"`（一周更新一次足矣，没必要天天拉）。更稳的生产做法是先手动把 `.srs` 下载到 `/var/lib/sing-box/rules/` 目录里，配置成 `"type": "local"` 离线加载，启动零等待、哪怕断网重连也不受 GitHub 波动影响。
2. **用 `sing-box rule-set compile` 自己编译专属内网/业务规则集**：如果你们公司有几十个私有内网域名或你想把自维护的屏蔽列表单独抽出来管理，可以写一份极简的源 JSON 规则文件（`custom.json`），敲一行 `sing-box rule-set compile custom.json -o /var/lib/sing-box/rules/custom.srs`，立刻生成二进制 `.srs` 文件，在主配置里像标准规则集一样直接引用，加载速度和匹配效率拉满。
3. **开启 `experimental.cache_file`**：把 `cache_file.enabled` 设为 `true`，`sing-box` 就会把下载好的远程 `.srs` 规则集和你在 Web 面板里手动选中的节点记忆持久保存在 `/var/lib/sing-box/cache.db` 里，每次重启服务不仅规则秒加载，连你上次选定的节点都不会重置回默认项！

#### 路由表的黄金排布顺序与“屏蔽 QUIC 治视频卡顿”小技巧

`sing-box` 的 `route.rules` 严格按**从上到下，命中即止**执行。很多新手明明写了国内直连规则，实际跑起来却总觉得分流怪怪的，八成是规则顺序排倒了。一套经得起长期考验的路由金字塔，建议按下面这个顺序从顶到底排：

1. **协议嗅探与 DNS 劫持动作置顶**：在开启了 `tun` 或本地 DNS 转发时，先让内核识别出 53 端口的 DNS 流量并交给内部 `dns` 模块处理，同时通过流量嗅探（`sniff`）从加密握手包里还原出真实目标域名，确保就算客户端拿 IP 直连也能准确按域名分流。
2. **可选的 UDP 443（QUIC）回退规则**：如果你在看 YouTube 或刷国外图床时，发现网页文字秒开、视频却一直转圈卡顿，大概率是本地宽带或机场落地对 HTTP/3（QUIC/UDP）支持不好。在路由靠前位置加一条针对 `"protocol": "quic"` 的拒绝规则，浏览器会瞬间无感回退到极其稳定的 TCP HTTPS，卡顿立刻消失（注意别把自己的 Hysteria2 出站流量拦了，规则只作用于入站请求）。
3. **局域网与私有网段直连（`ip_is_private: true`）**：保证访问本机回环、家里路由器、内网 NAS、公司内网服务器和 Docker 容器永远直连不绕路。
4. **个人置顶强制规则（AI / 开发 / 公司内网）**：比如把 `openai.com`、`anthropic.com`、`claude.ai` 强制指向美国或日本专用节点组，把公司内网后缀强制指向 `direct`。
5. **国内 `.srs` 规则集直连（`geosite-cn` 与 `geoip-cn`）**：把绝大多数国内域名和 IP 段放行直连，既降延迟又省机场月流量。
6. **最终兜底（`final: "proxy"`）**：前面全没命中的未知海外新域名，统统送进主力代理组。

### 3.5 老玩家最爱的工程化绝活：用 `-C` 多文件目录解耦配置

很多人在用 `sing-box` 时都把几千行全塞进一个 `/etc/sing-box/config.json` 里，结果每次机场更新节点都要拿脚本去动整个文件，一不小心把自己的 `inbounds` 和 `route` 也给改坏了。

`sing-box` 原生支持 **`-C /etc/sing-box`** 参数，它会自动按文件名顺序读取该目录下的**所有 `.json` 文件并在内存里智能合并**！我们可以直接把配置拆成三块干净的模块：
- `/etc/sing-box/00-base.json`：放你自己手写且几乎不动的 `log`、`dns`、`inbounds`、`experimental` 和基础 `route` 规则；
- `/etc/sing-box/10-nodes.json`：专门放定时脚本从机场拉取并校验好的 `outbounds` 节点与策略组；
- `/etc/sing-box/20-custom-rules.json`：放你临时追加的公司内网直连、特定 AI 域名分流等个人小规则。

从此以后，定时更新机场节点时只需要替换 `10-nodes.json` 这一个文件，你的入站端口、DNS、Clash API 密钥和个人路由永远纹丝不动，还能把 `00-base.json` 和 `20-custom-rules.json` 放心推进私有 Git 仓库做版本管理！

### 3.6 铁律：任何修改上线前，必跑 `check` 和 `format`

改完 JSON 千万别直接 `systemctl restart`，先敲两行：
```bash
# 1. 自动美化缩进（顺手抓出低级语法错）
sudo sing-box format -w -c /etc/sing-box/config.json

# 2. 完整静态校验（如果用了多文件目录，把 -c 换成 -C /etc/sing-box）
sudo sing-box check -C /etc/sing-box
```
只有终端安静返回退出码 `0`（没有任何 `FATAL` 报错），才说明所有括号、逗号、策略组标签引用和字段版本完全合法。

---

## 四、`systemd` 生产级托管、最小权限原则与防火墙协同

如果你是通过手动下载二进制部署到 `/usr/local/bin/sing-box` 的，自己建一份干净的 `systemd` 单元文件 `/etc/systemd/system/sing-box.service` 来接管生命周期。

### 4.1 区分权限：纯 `mixed` 端口用低权限账号，开 `tun` 再按需给能力

很多网上的教程不管三七二十一直接用 `root` 跑代理服务，这在生产机或多人共用服务器上风险极大。按最小权限原则，应该分开写：

**先创建一个没有登录 Shell 的专用系统账号**：
```bash
sudo useradd --system --no-create-home --shell /usr/sbin/nologin sing-box
sudo chown -R sing-box:sing-box /etc/sing-box /var/lib/sing-box
sudo chmod 600 /etc/sing-box/*.json
```

**场景 A：无头服务器仅开 `mixed` 本地混合端口（最安全，零特权）**：
```ini
[Unit]
Description=sing-box proxy service
Documentation=https://sing-box.sagernet.org
After=network-online.target nss-lookup.target
Wants=network-online.target

[Service]
Type=simple
User=sing-box
Group=sing-box
ExecStart=/usr/local/bin/sing-box -D /var/lib/sing-box -C /etc/sing-box run
ExecReload=/bin/kill -HUP $MAINPID
Restart=on-failure
RestartSec=10s
LimitNOFILE=infinity

[Install]
WantedBy=multi-user.target
```

**场景 B：需要开启 `tun` 虚拟网卡接管全局流量（仅授予最小网络能力，仍无需完整 root）**：
在上面 `[Service]` 区块里追加两行 Linux Capabilities 授权即可：
```ini
CapabilityBoundingSet=CAP_NET_ADMIN CAP_NET_BIND_SERVICE CAP_SYS_PTRACE CAP_DAC_READ_SEARCH
AmbientCapabilities=CAP_NET_ADMIN CAP_NET_BIND_SERVICE CAP_SYS_PTRACE CAP_DAC_READ_SEARCH
```

注意单元文件里的两个关键细节：
1. **`-D /var/lib/sing-box`**：指定工作目录，让 `cache.db` 和下载的 `.srs` 规则集老老实实待在 `/var/lib/sing-box` 里，确保 `sing-box` 用户对这个目录有读写权限，不然启动直接报 `permission denied`。
2. **`LimitNOFILE=infinity`**：彻底解除 Linux 默认 `1024` 个打开文件描述符的紧箍咒，防止高并发拉取 Docker 镜像或爬虫时日志狂刷 `too many open files` 直接崩掉。

### 4.2 启用服务并核对防火墙与 `systemd-resolved`

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now sing-box
sudo systemctl status sing-box
```

如果启用了 `tun` 模式却发现整机突然断网，别怀疑 JSON 写错了，立刻检查两处系统底层冲突（详细排障命令也可对照 [Linux机场客户端指南](/guides/linux-airport-clients-guide/)）：
- **防火墙拦截 TUN 转发**：Fedora/RHEL 的 `firewalld` 需要把虚拟网卡加入 `trusted` 区；Ubuntu/Debian 开了严格 `ufw` 时需放行虚拟网卡转发；
- **反向路径过滤 `rp_filter`**：运行 `sysctl net.ipv4.conf.all.rp_filter`，如果是严格模式 `1`，临时改成宽松模式 `2`（`sudo sysctl -w net.ipv4.conf.all.rp_filter=2`）测试，往往一改秒通；
- **不要硬抢 `systemd-resolved` 的 `53` 端口**：如果你在 `sing-box` 里开了本地 DNS 服务，千万别监听在 `127.0.0.1:53` 跟系统自带的 `127.0.0.53:53` 打架，改听非特权端口或交由 TUN 规则自动劫持 DNS 流量最稳。

### 4.3 在 Docker 宿主机或桌面机开 TUN：千万别漏配 `route_exclude_address`

很多开发者在跑着十几个 Docker 容器的开发机上兴冲冲打开了 `sing-box` 的 `tun` 入站，结果外网是通了，宿主机却突然连不上自己本地的容器服务，或者容器之间互相调 API 全部超时。

罪魁祸首几乎每次都是同一个：**`tun` 的 `auto_route: true` 把 Docker 网桥网段（常见 `172.17.0.0/16`、`172.18.0.0/16`）和局域网私有网段一股脑全吞进虚拟网卡路由表里了！**

正确的写法是在 `tun` 入站配置里，显式加上 **`route_exclude_address`**（排除路由网段），把局域网网段和 Docker 默认网桥网段直接从内核策略路由层摘出去——数据包根本不进 `sing-box` 虚拟网卡，既零损耗又不破坏容器网络和公司内网：
- 常见必排除网段：`10.0.0.0/8`、`172.16.0.0/12`（刚好覆盖 Docker 默认所有桥接网段）、`192.168.0.0/16`。
- 如果同时在 `tun` 下启用了 Fake-IP（例如 `198.18.0.0/15`），记得把 `dns.rules` 里针对局域网私有后缀（`.local`、`.internal`、`.lan`）的解析指向真实本地 DNS 而非 Fake-IP，防止内网域名拿到虚拟 IP 后连不上 NAS 或内网 GitLab。

### 4.4 `systemd` 进阶运维：热重载、内存封顶与多实例模板

把 `sing-box` 长期放进生产或低配 VPS 跑，下面三个 `systemd` 小技巧非常趁手：

1. **给小内存机器加上内存保护伞**：在 512MB 或 1GB 内存的小机器上，可以在 `[Service]` 里顺手加一行 `MemoryMax=256M`。平时 `sing-box` 只吃二三十兆内存，绝不会触及上限；万一哪天误引入了超大型规则集或者遭遇异常流量泛洪导致内存暴涨，systemd 会只重启 `sing-box` 而不会连累把你机器上的数据库或 SSH 守护进程一起 OOM 杀掉。
2. **改完配置用 `reload` 还是 `restart`？**：我们在单元文件里配了 `ExecReload=/bin/kill -HUP $MAINPID`，发 `HUP` 信号会让 `sing-box` 重新加载配置文件。但在实际排障或跨大改 `inbounds` 端口/网卡时，`sudo systemctl restart sing-box` 往往更干脆彻底，能一并清空旧的半开连接和残留缓存。
3. **同一台机器跑两套互不干扰的配置（模板服务）**：如果你既想让 `7897` 端口稳定给全机业务跑主力机场，又想在 `17897` 端口临时测试一套新机场或新版本规则，可以建一个 `sing-box@.service` 模板（把配置路径写成 `-C /etc/sing-box-%i`），用 `systemctl start sing-box@main` 和 `systemctl start sing-box@test` 两个完全隔离的实例并行跑，测试稳了再切，彻底告别改坏主配置的焦虑。

---

## 五、进阶运维实战：Web 面板安全遥控、原子校验自动更新与容器对接

把 `sing-box` 作为常驻服务跑起来只是第一步。下面这三套实战技巧，能让你在无头服务器上用得比图形桌面端还顺手。

### 5.1 开启 Clash API + SSH 端口转发：公网零暴露的可视化面板

平时在无头服务器上想看一眼哪个节点延迟最低、哪条连接走了直连、或者临时把出口从香港切到美国，难道每次都要 SSH 上去改 JSON 再重启？完全不用！

在配置里加上一个 `experimental` 区块：
```json
{
  "experimental": {
    "clash_api": {
      "external_controller": "127.0.0.1:9090",
      "secret": "换成一段你自己生成的32位强随机密码"
    },
    "cache_file": {
      "enabled": true,
      "path": "cache.db"
    }
  }
}
```
注意看，`external_controller` 死死绑在 **`127.0.0.1:9090`**，服务器公网防火墙连一个端口都不用放行！需要切换节点或看实时流量时，在自己本地电脑终端敲一条 SSH 隧道转发：
```bash
ssh -N -L 9090:127.0.0.1:9090 user@你的服务器IP
```
然后在自己电脑浏览器打开开源静态面板（如 Metacubexd 或 Yacd），后端地址填 `http://127.0.0.1:9090`，填上你设的 `secret`，立刻获得跟桌面端 Clash Verge 一模一样的图形化测速、策略组切换和实时连接追踪界面。用完把本地 SSH 隧道一关，控制入口瞬间隐身。

### 5.2 生产级机场订阅自动更新：拒绝裸奔覆盖，写一份“原子校验替换”脚本

如果你的机场原生提供 `sing-box` JSON 订阅链接，或者你在本地自建了转换接口，千万不要写一行 `curl -o /etc/sing-box/config.json URL && systemctl restart sing-box` 就丢进 `crontab`——只要某天半夜机场官网临时 502 返回一页报错 HTML，你的线上代理配置就会被瞬间覆盖报废。

下面这份不到 35 行的更新脚本（存为 `/usr/local/sbin/update-singbox.sh` 并 `chmod 700`）自带**非空检查 + 非报错页检查 + `sing-box check` 静态校验 + 备份回滚 + 原子替换**五道护栏，直接套用即可：

```bash
#!/usr/bin/env bash
set -euo pipefail

SUB_URL="https://你的原生sing-box订阅链接"
TARGET="/etc/sing-box/config.json"
TMP_FILE="/tmp/sing-box-update.json"
BACKUP="/etc/sing-box/config.json.bak"

# 1. 下载到临时文件（如订阅域名被挡，可加 -x http://127.0.0.1:7897 走现有代理拉取）
curl -fsSL --max-time 25 "$SUB_URL" -o "$TMP_FILE"

# 2. 基本体积校验（小于 512 字节大概率是空文件或报错短文本）
if [ ! -s "$TMP_FILE" ] || [ "$(wc -c < "$TMP_FILE")" -lt 512 ]; then
  echo "[ERROR] 下载内容过小，终止更新"
  rm -f "$TMP_FILE"
  exit 1
fi

# 3. 核心闸门：调用 sing-box check 静态校验新配置，失败立刻退出，绝不碰在线文件
if ! /usr/local/bin/sing-box check -c "$TMP_FILE"; then
  echo "[ERROR] sing-box check 校验未通过，保持原配置运行"
  rm -f "$TMP_FILE"
  exit 1
fi

# 4. 备份当前运行配置，修正权限并原子替换
cp -p "$TARGET" "$BACKUP" 2>/dev/null || true
chown sing-box:sing-box "$TMP_FILE"
chmod 600 "$TMP_FILE"
mv -f "$TMP_FILE" "$TARGET"

# 5. 重载服务生效
systemctl restart sing-box
echo "[OK] sing-box 配置校验通过并已完成热更新"
```

把这份脚本挂进 `root` 的 `crontab` 或 `systemd timer` 每 24 小时凌晨跑一次，既能自动同步机场新线路，又稳得像磐石一样绝不翻车。

**两个在真实运维里特别管用的补充细节**：
- **订阅域名直连被屏蔽时的“自举更新”**：如果你的机场订阅地址在服务器本地直连经常超时，把脚本里那行 `curl` 加上 `-x http://127.0.0.1:7897`（走当前还在跑的旧节点拉取新订阅），并且如果走了代理拉取失败，还可以写个兜底回退到直连再试一次；万一两头都拉不动，脚本在第 2 步就会干净退出，绝不会把你原本还能用的旧节点给冲掉。
- **主备双机场拆分托管**：结合前面讲的 `-C /etc/sing-box` 多文件合并机制，如果你手里同时养着主力专线和备用按量两家机场，完全可以把两家机场的节点分别更新到 `10-main-nodes.json` 和 `11-backup-nodes.json` 两个文件里（注意确保两份文件里节点的 `tag` 名字不要撞车，比如分别加上 `main-` 和 `bak-` 前缀），然后在 `00-base.json` 的主 `selector` 里把两家节点组统统列进来。就算哪天主力机场凌晨挂了，备用机场照样在线，打开 SSH 隧道连上 Web 面板点一下就能秒切。

### 5.3 与终端环境变量、Git SSH 和 Docker 的无缝衔接

`sing-box` 在后台稳稳听住 `127.0.0.1:7897` 之后，日常在终端里怎么调用它？
- **日常命令（`curl` / `wget` / `pip` / `npm` / `git` HTTPS）**：在自己 `~/.bashrc` 里配好 `proxy_on` / `proxy_off` 快捷函数，同时导出大小写 `http_proxy`、`https_proxy`、`all_proxy=socks5h://127.0.0.1:7897` 以及包含 `localhost,127.0.0.1,10.0.0.0/8,172.16.0.0/12,192.168.0.0/16` 的 `no_proxy`；
- **`git@github.com` SSH 拉代码**：在 `~/.ssh/config` 配好 `ProxyCommand nc -X 5 -x 127.0.0.1:7897 %h %p`；
- **`docker pull` 拉镜像**：在 `/etc/systemd/system/docker.service.d/http-proxy.conf` 为 `dockerd` 单独配置代理环境变量并重启 Docker。

这些周边工具的完整配置片段与 `pip` 缺 `pysocks`、容器内访问宿主机网桥等排坑细节，前面在 [Linux机场客户端指南](/guides/linux-airport-clients-guide/) 第四、五章已经全部列出，这里不再重复占篇幅。

### 5.4 生产主机与多人共享服务器的四项安全基线检查

在一台常年联网的 Linux 主机上把 `sing-box` 托管成后台守护进程后，正式交付使用前建议花两分钟逐项过一遍这四条安全底线：

1. **凭证文件权限必须收紧到 `600`**：`/etc/sing-box/` 下的 JSON 配置里明文写着你的机场节点密码、UUID、Reality 私钥/公钥以及 Clash API 的 `secret`。如果这台服务器是课题组或团队多人共用的，务必把配置文件属主设为 `sing-box:sing-box`、权限设为 `600`（`chmod 600 /etc/sing-box/*.json`），防止同机其他普通用户一条 `cat` 命令把你的节点全抄走。
2. **用 `ss -tulpn` 确认没有意外暴露在 `0.0.0.0` 公网**：检查 `7897`（代理入站）和 `9090`（Clash API 控制端）的本地监听地址是不是清一色的 `127.0.0.1`。如果确实为了局域网共享放开了内网监听，一定要同时配好入站账号密码和 `nftables` / `ufw` 源 IP 白名单，绝不给公网扫描器留一丝口子。
3. **大版本升级坚持“旁路灰度先验”**：下载新版 `sing-box` 二进制后，先在 `/tmp` 下直接拿它对现有配置跑 `check`，甚至临时起一个监听 `17897` 端口的测试实例跑几条 `curl` 验证握手和规则集完全没报错，再去替换 `/usr/local/bin/sing-box` 重启正式服务。
4. **控制日志落盘并定期检查自动更新脚本状态**：确认生产配置里的 `log.level` 已经从排障时的 `debug` 降回 `warn`，并偶尔瞄一眼 `journalctl -u sing-box --since "1 day ago"`，看看定时拉取订阅的脚本有没有连续报错或出现大量节点失效告警。

### 5.5 一次学会，全平台通吃：把 Linux 配置平滑复用到手机与软路由

花半小时把 Linux 上的 `sing-box` JSON 结构彻底理顺之后，你会收获一个特别大的隐性红利：**你在 Android（sing-box for Android / SFA）、iOS（sing-box for Apple / SFI）、macOS（SFM）以及 OpenWrt 家庭软路由上，几乎可以零学习成本直接复用同一套配置逻辑！**

具体跨端复用时，只需要注意下面三处针对不同平台的微调即可：
- **同步到手机端（Android SFA / iOS SFI）**：`outbounds`（机场节点与策略组）、`dns` 和 `route` 几乎可以原封不动搬过去；唯一的改动是在 `inbounds` 里把桌面/服务器用的 `mixed` 端口换成移动端标准的 `tun` 入站。特别提醒 iPhone/iPad 用户，iOS 的 Network Extension 同样卡着 **50MB 物理内存硬红线**，搬到手机上时务必只保留最精简的几个 `.srs` 规则集（`sing-box` 的二进制 `.srs` 内存占用远低于传统文本规则，但也不能无节制堆叠十几套广告大合集）。
- **同步到 OpenWrt / 树莓派家庭软路由**：软路由上通常配合 `nftables` TProxy 或 `tun` 接管全屋局域网流量，同样直接沿用你在 Linux 服务器上调顺的 `dns` 防死循环和 `.srs` 分流规则，记得开启内核 `net.ipv4.ip_forward = 1` 并把家里局域网网段加进 `route_exclude_address`，既能让 Apple TV、Switch、智能电视无感出海，又绝不拖慢家里 NAS 的千兆内网传输。
- **配置统一进私有 Git 仓库管理**：把去除了真实节点密码的模板文件（如 `00-base.json`、`20-custom-rules.json`）存进你的私有 Git 仓库，以后新开一台云主机、重装开发机或者换新路由器，克隆下来填入机场节点跑一遍 `sing-box check`，三分钟就能原样复刻出一模一样的顺手环境。

---

## 六、日志排查实战：`journalctl` 定位握手、DNS 与分流故障

`sing-box` 最好用的地方之一，就是它的日志结构极其规整，每一条入站连接、命中了哪条路由、最终发给了哪个出站标签、卡在哪一步握手报错，全给你打印得明明白白。

### 6.1 日常排障最常用的四条 `journalctl` 命令

```bash
# 1. 实时滚动盯紧日志（一边开这个窗口，另一边开新窗口跑 curl 复现故障）
sudo journalctl -u sing-box -f

# 2. 只看最近 10 分钟内的日志，过滤掉陈年旧账
sudo journalctl -u sing-box --since "10 minutes ago" --no-pager

# 3. 只看报错和警告级别，一眼抓出致命异常
sudo journalctl -u sing-box -p err..warning -n 50 --no-pager

# 4. 绕过所有终端环境变量，直接测试 sing-box 混合端口是否真正打通海外
curl -v --max-time 8 -x http://127.0.0.1:7897 https://www.gstatic.com/generate_204
```

### 6.2 两分钟看穿“某条域名到底走了直连还是走了代理？”

怀疑某个海外开发接口漏分流走了直连，或者某个国内镜像源误走了代理浪费流量时，别盲猜：
1. 临时把配置文件里 `log.level` 从 `"warn"` 改成 `"info"`（需要看详细 DNS 解析过程时改 `"debug"`），重启 `sing-box`；
2. 开一个终端跑 `sudo journalctl -u sing-box -f`，另一个终端发起一次测试请求；
3. 盯着日志输出，你会清清楚楚看到类似 `inbound/mixed[mixed-in]: inbound connection to api.github.com:443` 紧跟着 `outbound/vless[node-hk-01]: outbound connection to api.github.com:443`（或者 `outbound/direct[direct]: ...`）。看到哪个出站标签，分流结果立刻铁证如山。
4. **顺手用两条 `curl` 交叉验证真实出口 IP**：排查国内直连和海外代理是不是各走各的，最快的方法是连续跑两次请求——先敲 `curl -s -x http://127.0.0.1:7897 https://ipinfo.io/json` 确认返回的国家和城市就是你选中的海外节点（如果你配了 `detour` 链式落地，这里显示的应该是你最终干净落地机的独立 IP）；再敲 `curl -s -x http://127.0.0.1:7897 https://myip.ipip.net` 确认在开启了国内 `.srs` 分流规则的前提下，它返回的依然是你服务器或宽带原本的国内归属地。如果连国内查 IP 站点都变成了香港或美国，说明你的国内 `.srs` 规则集没加载成功或者排在了 `final` 后面。
5. **排完故障务必立刻把 `log.level` 改回 `"warn"` 或 `"error"`！** 并且建议在 `/etc/systemd/journald.conf` 里设一条 `SystemMaxUse=200M`，防止高并发跑脚本时忘记降级日志把小容量系统盘写爆。

### 6.3 sing-box 高频报错速查对照表

| 日志关键词 / 真实故障现象 | 高频根因定位 | 一步到位的排查与修复动作 |
| :--- | :--- | :--- |
| **`decode config: json: invalid character`** | JSON 语法不合法（多写了尾部逗号、漏闭合花括号、混入了中文引号或 `//` 注释） | 运行 `sing-box check -C /etc/sing-box`，按提示行号删掉多余逗号或注释（标准 JSON 不允许注释） |
| **升级完软件后报 `unknown field` 或 `deprecated` 导致起不来** | 跨次版本升级，旧版配置字段已被官方正式移除（如老版 `geoip`/`geosite` 或旧入站嗅探写法） | 对照官方对应版本的 Migration 文档迁移为 `rule_set` 及新版字段，跑通 `sing-box check` 后再重启；日后用 `apt-mark hold` 锁版本 |
| **`bind: address already in use`** | `inbounds` 或 `clash_api` 监听端口（如 `7897` / `9090`）已被旧进程或其他代理占用 | 跑 `sudo ss -tulpn \| grep 7897` 找出占坑进程，停掉旧服务或更换监听端口 |
| **`tls: failed to verify certificate` / `EOF` / `connection reset`** | 本机系统时间偏差过大、节点入口被阻断、SNI/Reality 公钥参数填错或套餐到期 | 跑 `timedatectl` 确认 NTP 校时正常；更新机场最新订阅参数；切其他地区节点排查 |
| **`dial tcp: lookup xxx: no such host` 或 DNS 超时** | 解析机场节点自身域名误走了需要代理的远程 DNS，形成 DNS 代理死循环 | 核对 `dns` 配置，确保出站服务器自身域名解析强制走 `detour: "direct"` 的本地 DNS |
| **`permission denied`（启动时或读写 `cache.db` 报错）** | 手动部署时 `/var/lib/sing-box` 或 `/etc/sing-box` 归属权不是 `sing-box` 用户，或 Fedora 上被 SELinux 拦截 | 执行 `chown -R sing-box:sing-box /etc/sing-box /var/lib/sing-box`；Fedora 执行 `sudo restorecon -v /usr/local/bin/sing-box` |
| **`too many open files`** | 高并发场景撞破了默认 `1024` 文件描述符上限 | 在 `sing-box.service` 的 `[Service]` 中加入 `LimitNOFILE=infinity` 并 `daemon-reload` 重启 |
| **服务显示 `active (running)`，但 `curl` 一直超时** | 终端没开代理环境变量、选中的落地节点已失效，或开 TUN 后被 `firewalld` / `rp_filter` 拦住 | 先用 `curl -v -x http://127.0.0.1:7897` 绕过环境变量直测入站端口；切节点或检查 `journalctl` 真实出站报错 |

### 6.4 遇到故障别乱改：一套 4 步结构化排障心法

新手面对命令行代理报错最容易犯的错，就是一边怀疑 JSON 语法、一边怀疑机场节点、一边又去改防火墙，改到最后自己都忘了哪一步把原本正常的配置改坏了。以后不管碰到什么异常，死按下面这四步自底向上查，三分钟一定出结果：

1. **第一步查进程活没活**：跑 `sudo systemctl status sing-box`。如果直接是 `failed` 或一直在 `activating (auto-restart)`，别去测网络了，立刻跑 `sudo sing-box check -C /etc/sing-box` 看语法报错，或者用 `journalctl -u sing-box -n 30` 看是不是权限不够或端口被占。
2. **第二步查本地端口听没听**：进程 `active (running)` 之后，跑 `sudo ss -tulpn | grep sing-box`，确认它监听的端口和你想用的一模一样（很多时候你以为听在 `7897`，实际配置里写成了 `10808`）。
3. **第三步绕过环境变量直测代理**：敲 `curl -v --max-time 8 -x http://127.0.0.1:7897 https://www.gstatic.com/generate_204`。如果这一步直接返回 `204 No Content`，说明 `sing-box` 内核、路由和远端节点**100% 没问题**！剩下的问题全在你的终端环境变量、Git SSH 配置、Docker 守护进程或浏览器设置上，别再去折腾 `sing-box` 的 JSON 了。
4. **第四步抓实时日志看卡在哪一跳**：如果第三步都超时或报错，把 `log.level` 临时改成 `info` 或 `debug` 重启，开着 `journalctl -u sing-box -f` 再敲一遍 `curl`：看报错是出在 `lookup`（DNS 死循环）、`tls handshake`（系统时间错或节点被阻断），还是 `outbound/direct`（规则写错走成了直连），对号入座一击必杀。

### 6.5 真实复盘：什么场景最值得投入时间学 sing-box？

折腾完这一整套流程，你应该能切身感受到 `sing-box` 的鲜明性格：**它把前期 20 分钟的配置门槛，换成了后面一整年的省心、省内存和工程级可控。** 和同样在 Linux 服务器上很受欢迎的 `mihomo`（Clash.Meta）相比，两者的取舍非常直观：如果你手里的机场只给标准 Clash YAML、你只想复制链接三分钟跑起来，选 `mihomo` 最快；如果你追求更极致的内存占用、更前沿的原生协议支持、严格的 `check` 静态校验、一行 `detour` 链式落地以及多文件目录 `-C` 解耦，`sing-box` 绝对是目前最值得深耕的底座内核。

无论你是无头 Linux 服务器、树莓派、CI 构建机、家庭软路由用户，还是习惯把个人基础设施配置放进 Git 仓库里清晰管理的技术玩家，只要养成**“改配置先跑 `check`、更新订阅走原子校验脚本、大版本升级前先锁版本看迁移说明、排完障立刻降级日志”**这四个习惯，`sing-box` 就能在你的机器后台悄无声息地稳跑一整年。

### 延伸阅读

- 如果排查完本地 `sing-box` 配置和日志，确认报错全部来自远端节点超时或订阅拉取失败，请继续对照 [机场连接失败排查](/guides/airport-connection-failure-troubleshooting/) 与 [机场订阅失效排查](/guides/airport-subscription-failure-troubleshooting/) 定位服务商侧问题。
- 需要配置终端函数、Git SSH、Docker 守护进程以及 WSL2 镜像网络代理，回看配套篇 [Linux机场客户端指南](/guides/linux-airport-clients-guide/)。
- 想把同一套机场订阅扩展到 Windows、macOS、Android 和 iPhone 全设备，继续查阅 [机场订阅导入教程](/guides/airport-subscription-import-tutorial/) 与 [客户端中心](/clients/)。
