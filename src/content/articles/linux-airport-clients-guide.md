---
title: "Linux机场客户端指南：桌面端与无头服务器代理环境变量、TUN 与内核选型"
description: "面向 Ubuntu、Debian、Arch 等 Linux 桌面端与无头服务器的机场代理实战指南，详解 mihomo 与 sing-box 内核选型、Clash Verge/FlClash 桌面部署、环境变量代理与 TUN 全局接管方案。"
slug: "linux-airport-clients-guide"
category: "linux"
categoryLabel: "Linux客户端"
primaryKeyword: "Linux机场"
secondaryKeywords: ["liunx机场", "Linux代理客户端", "Ubuntu代理设置", "Linux TUN模式", "Linux终端代理环境变量"]
archiveCode: "ART-039"
publishedAt: "2026-12-16"
updatedAt: "2026-12-16"
answerFirst: "Linux 平台部署机场代理必须区分「图形桌面端」与「无头（Headless）服务器/纯终端」两大场景。桌面端用户（Ubuntu、Fedora、Arch、Manjaro）首选基于 mihomo 内核的 Clash Verge Rev 或 FlClash，支持系统代理一键切换与 TUN 虚拟网卡接管；无头服务器、WSL2 或容器宿主机则强烈推荐直接使用纯命令行内核 sing-box 或 mihomo 配合 systemd 守护进程运行，再按需通过 HTTP_PROXY/HTTPS_PROXY 环境变量或 TUN 路由表接管流量，避免引入臃肿的图形界面依赖。"
featured: false
relatedSlugs: ["sing-box-client-tutorial", "clash-subscription-import-tutorial", "airport-subscription-import-tutorial", "airport-connection-failure-troubleshooting"]
howToSteps:
  - name: "区分使用场景确定客户端形态"
    text: "带桌面环境的开发机优先选用 Clash Verge Rev 或 FlClash（AppImage/deb/rpm/AUR）；纯命令行无头服务器优先选用 sing-box 或 mihomo 二进制核心。"
  - name: "安装并核对目标架构与内核版本"
    text: "使用 uname -m 确认系统架构（amd64/x86_64 或 arm64/aarch64），从官方 GitHub Releases 或可信包仓库获取对应二进制包。"
  - name: "导入机场订阅或部署本地配置文件"
    text: "桌面端直接导入 Clash YAML 订阅并启用规则模式；服务器端通过脚本拉取配置并验证端口监听（如 7890/7897 或 10808）。"
  - name: "配置终端代理环境变量与包管理器代理"
    text: "为 curl、git、apt、pip、docker 等工具配置 http_proxy/https_proxy/all_proxy 与 no_proxy，避免命令行工具忽略桌面系统代理设置。"
  - name: "按需启用 TUN 模式或 systemd 持久化服务"
    text: "对不遵守代理环境变量的软件启用 TUN 虚拟网卡（需赋予 CAP_NET_ADMIN 权限），并在服务器环境中通过 systemd 实现开机自启与自动拉起。"
faqs:
  - question: "Linux 桌面端明明开启了「系统代理」，为什么终端里的 curl、git clone 和 docker pull 还是直连超时？"
    answer: "Linux 的「系统代理（GNOME/KDE 设置）」仅对部分图形界面浏览器和遵守桌面环境规范的应用生效。绝大多数终端命令行工具（curl、wget、git、pip、npm）只读取当前 Shell 的 http_proxy / https_proxy / all_proxy 环境变量，而 Docker 守护进程（dockerd）和 apt 甚至需要独立的 daemon/配置文件代理，或者直接启用客户端的 TUN 模式接管底层流量。"
  - question: "Linux 上用 TUN 模式和用环境变量代理有什么本质区别，服务器应该选哪个？"
    answer: "环境变量代理属于应用层代理，只影响显式读取代理变量的进程，安全边界清晰、绝不会影响 SSH 远程管理连接，最适合无头服务器日常按需拉取镜像或代码。TUN 模式通过创建虚拟网卡修改系统路由表来接管所有三层流量，覆盖范围最全，但若在远程云服务器上路由配置不当，极易导致当前 SSH 会话瞬间失联，务必谨慎配置直连回环与 SSH 端口绕过。"
  - question: "在 Linux 上配置代理环境变量时，大小写（http_proxy vs HTTP_PROXY）有区别吗？"
    answer: "有区别。Linux 生态中不同编程语言和工具对大小写的读取习惯并不统一：curl 优先认小写的 http_proxy，而部分 Go/Python/Java 工具链或旧版脚本只认大写的 HTTP_PROXY。稳妥做法是在设置快捷函数时同时导出大小写两套变量，并务必设置 no_proxy 排除 localhost、127.0.0.1 及内网网段。"
  - question: "Ubuntu/Debian 上为什么开启 Clash Verge 的 TUN 模式提示权限不足？"
    answer: "创建 TUN 虚拟网卡和修改内核路由表需要 root 权限或 CAP_NET_ADMIN 能力。在桌面端需要安装并启动客户端自带的 Service Mode（系统服务模式），或使用 setcap 为核心二进制文件授予 cap_net_bind_service 和 cap_net_admin 权限。"
sources:
  - "Linux Kernel TUN/TAP 设备驱动与 Capabilities 文档"
  - "mihomo (Clash.Meta) / sing-box / Clash Verge Rev 官方文档"
  - "机场数据 jichangshuju.blog Linux 运维与代理排障知识库"
---

从 Windows 或 macOS 切到 Linux 写代码、跑实验或者管服务器，很多人栽的第一个大跟头，就是把桌面系统那套“点一下系统代理开关就万事大吉”的习惯照搬了过来。

你可能已经经历过这种令人血压飙升的瞬间：Ubuntu 桌面上明明开着 Clash Verge Rev，浏览器里刷 GitHub、查文档飞快，结果切回终端一敲 `git clone git@github.com:...` 直接卡死超时；敲 `sudo apt update` 慢如蜗牛；敲 `docker pull` 拉镜像干脆报 `TLS handshake timeout`；一气之下点开 TUN 模式，结果防火墙 `nftables` / `firewalld` 跟 `systemd-resolved` 打起架来，连国内网站一块断网；更惨的是在远程 SSH 连着的无头云服务器上随手开了个 TUN，回车敲下去的一瞬间，SSH 终端直接卡死失联，只能灰溜溜跑去云厂商网页控制台重启机器。

我自己常年在 Ubuntu 桌面主力机、Arch 开发机、无头 Debian 生产服务器、树莓派 ARM 节点和 Windows 11 WSL2 里混用机场代理。踩遍这些坑之后，其实 Linux 代理的底层逻辑特别清晰——**桌面端与无头服务器必须分开治，应用层环境变量与三层 TUN 路由必须各司其职**。

这篇实战笔记不讲空话，直接按真实装机和运维排障的顺序，把 Linux 客户端与内核选型、桌面端部署、TUN 虚拟网卡权限与防火墙放行、无头服务器 `systemd` 托管与防 SSH 失联红线、终端环境变量函数、Git SSH / APT / Pip / Docker / Podman 独立代理配置、`systemd-resolved` DNS 冲突以及 WSL2 零配置共用宿主机代理全部写透。想顺便看其他平台的客户端生态，可以去 [客户端中心](/clients/) 翻阅。

---

## 一、先分场景选工具：图形桌面端 vs 无头服务器

Linux 平台上的代理软件分成两大阵营：**带图形外壳的桌面客户端**，以及**纯命令行单文件二进制内核**。千万别在没有显示器的远程服务器上硬装 Electron / WebKit 图形客户端，也别强迫只习惯鼠标点节点的 Ubuntu 桌面新手天天手搓 JSON。

| 工具名称 | 运行形态 | 底层内核 | 常见安装格式 | 核心特点 | 最适合的场景 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Clash Verge Rev** | 图形桌面端 | mihomo (Clash.Meta) | `.deb` / `.rpm` / `AppImage` / AUR | Tauri 轻量外壳、内置 Service Mode 方便提权开 TUN、原生支持覆写脚本 | Ubuntu / Debian / Fedora / Arch 图形桌面主力开发机 |
| **FlClash** | 图形桌面端 | mihomo (Clash.Meta) | `.deb` / `.rpm` / `AppImage` | Flutter 跨平台界面，与 Windows、macOS、Android 操作逻辑完全一致 | 多系统切换、希望桌面和手机界面统一的开发者 |
| **v2rayA** | Web UI 服务端 | Xray / V2Ray / sing-box | `.deb` / Docker / 二进制 | 浏览器打开管理面板，内置 TProxy / Redirect 透明代理选项 | 家用软路由、NAS、树莓派或习惯浏览器管内网网关的机器 |
| **sing-box** | 纯命令行内核 | sing-box | 官方源 `.deb`/`.rpm` / 单二进制 | 单文件零依赖、`.srs` 二进制规则极省内存、协议全覆盖、原生 `systemd` 友好 | **无头服务器、CI/CD 构建机、低内存 VPS、极客主力首选** |
| **mihomo (Clash.Meta)** | 纯命令行内核 | mihomo | 单二进制 / Docker | 原生直接吃机场 Clash YAML 订阅，配 Metacubexd Web 面板远程切节点 | 已有现成 Clash 订阅、想在无头服务器快速后台常驻的用户 |

### 1.1 真实选型建议

- **带桌面的开发机（Ubuntu / Fedora / Arch / Mint）**：优先装 **Clash Verge Rev** 或 **FlClash**。导入机场的 Clash YAML 订阅直接用，平时只开混合端口配合终端快捷函数，遇到不认环境变量的软件（Steam、IDE 某些底层二进制插件、Electron 客户端）再点开 TUN 模式一键接管，体验最接近 macOS。
- **无头服务器、实验室 GPU 计算节点、树莓派**：坚决只用纯命令行内核 **sing-box** 或 **mihomo**，交给 `systemd` 托管在后台监听 `127.0.0.1`。如果机场给了原生 sing-box 订阅或你喜欢用 Git 管严谨的 JSON 配置，直接看配套长文 [sing-box客户端教程](/guides/sing-box-client-tutorial/)；如果你手头只有标准 Clash YAML 订阅不想折腾转换，直接跑 `mihomo` 二进制最省事。

### 1.2 下载前第一件事：查清 CPU 架构和 AppImage 依赖坑

Linux 机器不只有 x86 笔记本，树莓派、Oracle/AWS ARM 云主机、Apple Silicon 上的 Linux 虚拟机全都是 ARM64。下载前先敲一行：

```bash
uname -m
```

- 输出 **`x86_64`**：认准文件名带 **`amd64`** 或 **`x86_64`** 的包；
- 输出 **`aarch64`**：认准文件名带 **`arm64`** 或 **`aarch64`** 的包。

**Ubuntu 22.04 / 24.04 新手装 `.AppImage` 的经典小坑**：很多人从 GitHub Releases 下了个 `.AppImage`，`chmod +x` 之后双击或者终端运行直接报错 `dlopen(): error loading libfuse.so.2`。这不是安装包坏了，而是新版 Ubuntu 默认移除了 FUSE 2 运行库。Debian/Ubuntu 桌面用户**强烈建议直接下载 `.deb` 包**用 `sudo apt install ./xxx.deb` 安装（自动补齐依赖还能生成桌面快捷方式）；如果非要跑 AppImage，装一个 `sudo apt install libfuse2t64`（Ubuntu 24.04）或 `libfuse2`（Ubuntu 22.04）即可。

### 1.3 三大主流发行版桌面装机的真实差异避坑

同样是装图形代理客户端，不同 Linux 发行版踩的坑完全不一样，提前打好预防针能省掉一小时查论坛的时间：

1. **Ubuntu / Debian（GNOME 桌面）**：原生 GNOME 桌面早就砍掉了传统右上角状态栏托盘图标。很多人点关闭窗口后，客户端缩到后台找不着了，以为软件闪退。装一个 `gnome-shell-extension-appindicator` 并启用 `AppIndicator and KStatusNotifierItem Support` 扩展，右上角就会乖乖出现小猫/小飞机托盘图标，切节点、开关系统代理顺手得多。另外，Ubuntu 上用 Snap 安装的浏览器（比如默认 Snap 版 Firefox）有时会因为沙箱隔离读取系统代理发抽，如果发现换了代理模式浏览器反应迟钝，直接换成 `.deb` 原生源的 Chrome 或 Firefox，或者配合浏览器插件管理会干脆很多。
2. **Fedora / RHEL / Rocky Linux（Wayland + SELinux）**：Fedora 默认全程跑 Wayland 并且强开 SELinux。如果你自己从 GitHub 下了一个二进制内核放进 `/usr/local/bin/` 或 `/opt/`，在写 `systemd` 服务拉起时遇到诡异的 `Permission denied`（明明已经 `chmod +x` 过了），九成是被 SELinux 的安全上下文拦住了。用 `sudo restorecon -v /usr/local/bin/sing-box` 恢复一下标准执行上下文即可，千万别为了图省事把整个系统的 SELinux 给关了。
3. **Arch Linux / Manjaro（AUR 生态）**：用 `yay` 或 `paru` 从 AUR 装客户端时，务必认准带 **`-bin`** 后缀的预编译包（比如 `clash-verge-rev-bin`、`sing-box-bin`）。不带 `-bin` 的包会直接把 Rust、Node.js 或 Go 源码拉下来在你电脑上现场编译，老笔记本风扇狂转半小时还可能因为内存不够直接编译失败。

---

## 二、图形桌面端部署、TUN 提权与防火墙路由排障

在 Ubuntu / Fedora / Arch 桌面上装好 **Clash Verge Rev** 或 **FlClash** 之后，把机场后台的 Clash YAML 订阅链接导进去，确认出站模式停在「规则模式（Rule）」（具体 YAML 导入排错可看 [Clash订阅导入教程](/guides/clash-subscription-import-tutorial/)）。

这时如果你只打开客户端里的 **「系统代理（System Proxy）」**，它本质上只是帮你在 GNOME (`gsettings`) 或 KDE 设置里写入了 HTTP/SOCKS 代理地址。Chrome、Firefox 和遵守桌面规范的图形软件会立刻走代理，但终端里的命令、Docker、以及大量硬编码直连的桌面软件会彻底无视它。

### 2.1 开启 TUN 模式：提权方式与底层验证

想让全机三层流量（包括不看环境变量的程序、UDP/ICMP、部分游戏与 IDE 插件）都老老实实按规则分流，就要开 **TUN 模式**。TUN 需要在 Linux 内核里新建一块虚拟网卡（常见名字 `Meta`、`utun`、`tun0`）并接管路由表，普通桌面用户没有这个权限，所以直接点开关往往会报错“权限不足”或开关弹回。

正确的提权方式有两种：
1. **在桌面端直接装「服务模式（Service Mode）」**：在 Clash Verge Rev 的设置里找到「服务模式」，点击安装并输入一次 `sudo` 密码。它会在系统里注册一个极轻量的后台提权守护进程，以后你随时开关 TUN 都不用再输密码。
2. **用 Linux Capabilities 精确授最小权限（推荐进阶用户）**：如果你是自己手动跑 `mihomo` 或 `sing-box` 二进制，千万别为了开 TUN 就把整套图形程序用 `sudo` 以 root 身份跑起来（极其不安全，还会搞乱 `~/.config` 文件归属权）。只给核心二进制文件赋予网络管理与绑定特权端口的能力就行：
   ```bash
   sudo setcap cap_net_bind_service,cap_net_admin=+ep /usr/local/bin/mihomo
   ```

开启 TUN 开关后，别光看界面变绿，打开终端敲两条命令验明正身：
```bash
# 1. 确认虚拟网卡已拉起，通常能看到 198.18.0.1/16 或 172.19.0.1/30 网段
ip addr show | grep -E "Meta|tun|utun" -A 3

# 2. 查看策略路由表是否已将出站流量引向虚拟网卡
ip rule show
ip route show table all | head -n 30
```

### 2.2 开完 TUN 整机断网？排查 `nftables` / `firewalld` / `ufw` 与 `rp_filter`

这是 Linux 桌面和服务器开 TUN 最经典、也最折磨人的怪病：**明明节点延迟全绿，只要一开 TUN 开关，整个系统瞬间全网失联，关掉 TUN 又秒好。** 十有八九是发行版自带防火墙或内核反向路径过滤（`rp_filter`）把虚拟网卡的转发包给拦截了。

1. **Fedora / RHEL / Rocky Linux（默认启用 `firewalld`）**：
   `firewalld` 对陌生虚拟网卡默认按严格区域过滤，经常直接丢弃从物理网卡和 TUN 网卡之间流转的数据包。把虚拟网卡（假设叫 `Meta` 或 `tun0`）放进信任区，通常立刻痊愈：
   ```bash
   sudo firewall-cmd --zone=trusted --add-interface=Meta --permanent
   sudo firewall-cmd --reload
   ```
2. **Ubuntu / Debian（手动开启了严格规则的 `ufw`）**：
   如果你在机器上开了 `ufw`，或者想把这台 Linux 当局域网透明网关共享代理，检查一下 `sudo ufw status verbose` 里的默认转发（`routed`）策略。若被设为 `deny (routed)`，需要放行虚拟网卡上的转发流量，或检查 `/etc/default/ufw` 中的 `DEFAULT_FORWARD_POLICY`。
3. **内核反向路径过滤（`rp_filter`）冲突**：
   Linux 的严格模式 `rp_filter=1` 会检查数据包进来的网卡和回程路由出去的网卡是不是同一块。开了 TUN 策略路由之后，进出网卡不一致，内核会直接把合法回包当成伪造包悄悄丢弃！用下面命令查一下并改成宽松模式（`2`）测试：
   ```bash
   sysctl net.ipv4.conf.all.rp_filter net.ipv4.conf.default.rp_filter
   # 临时测试改为宽松模式（2）
   sudo sysctl -w net.ipv4.conf.all.rp_filter=2
   sudo sysctl -w net.ipv4.conf.default.rp_filter=2
   ```
   如果一改成 `2` 瞬间通网，把它写进 `/etc/sysctl.d/99-tun-rpfilter.conf` 持久化即可。
4. **`nftables` 后端兼容性**：
   较新版本的 Ubuntu 24.04、Debian 12+、Arch Linux 已经默认全面转向 `nftables` 而不再预装老旧的 `iptables-legacy`。如果你用的代理客户端或透明代理脚本还硬编码调用老版 `iptables`，很容易出现规则加不进去或混用冲突。确保你的 `mihomo` / `sing-box` 处于最新官方版本（它们均已原生支持现代 `nftables` 自动路由配置）。

### 2.3 桌面开发机日常顺手度优化：浏览器分流、IPv6 与双网卡冲突

把桌面端客户端跑起来之后，还有三个细节决定你日常敲代码到底舒不舒服：

- **别把所有浏览器的流量都绑死在系统代理上**：做 Web 开发时，经常一边要调试公司内网后台和 `localhost` 微服务，一边又要查 GitHub、StackOverflow 和 AI 文档。与其反复去桌面客户端切规则模式，不如给主力 Chrome 装一个开源代理切换插件（如 ZeroOmega），把“国内直连 + 海外走 `127.0.0.1:7897`”和“纯直连调试”做成两个快捷情景模式，同时客户端里只开混合端口不开全局系统代理。浏览器、终端、本地开发服务三者互不干扰，清清爽爽。
- **桌面端遇到海外网站打开慢半拍，先查 IPv6**：现在不少高校校园网和宽带光猫默认下发 IPv6 地址，但你的机场落地节点可能只支持 IPv4。如果你在桌面端开了 TUN 模式却没关内核的 IPv6 路由，浏览器优先拿到的 AAAA 记录在隧道里兜一圈超时后再退回 IPv4，每个页面白白多卡三五秒。把代理配置文件里的 `ipv6: false` 关掉，或者在客户端网络设置里取消勾选 IPv6 转发，页面秒开感立刻回来。
- **台式机双网卡（有线接公司内网 + 无线连外网/热点）时的路由打架**：如果你同时插着公司内网网线又连着手机 Wi-Fi，系统默认会给有线网卡更高的路由优先级（更低的 metric 值），结果你的代理客户端拼命往没外网权限的公司内网发握手包，自然全线超时。在 NetworkManager 里把纯内网网卡勾选“仅将此连接用于其网络上的资源”，或者在代理配置里显式绑定出口物理网卡名称（`interface-name`），就能彻底治好双网卡发包错乱。
- **笔记本合盖休眠唤醒后的半开连接恢复**：Linux 笔记本（特别是装了 Ubuntu 或 Arch 的轻薄本）从睡眠状态合盖再打开、或者带着电脑从公司 Wi-Fi 切换到家里 Wi-Fi 时，物理网卡的 IP 和默认网关已经变了，但代理内核里还留着一批旧的半开 TCP/QUIC 套接字，表现为刚唤醒那半分钟浏览器和终端都在转圈。桌面端客户端可以在设置里保持网络变化自动重载连接，或者干脆手动点一下重启内核；如果是 `systemd` 托管的纯命令行服务，顺手跑一条 `sudo systemctl restart mihomo`（或 `sing-box`）两秒就能清空所有僵尸连接。平时也建议在配置文件里至少备好两家不同线路的机场订阅，主力机场万一晚高峰波动，切个分组就能立刻无缝继续干活。

---

## 三、无头服务器 `systemd` 托管与“防 SSH 失联”运维红线

在远程云主机、高校实验室 GPU 算力机、NAS 或者树莓派上部署机场代理，**心态必须从“个人玩具”切换成“生产运维”**。在无头服务器上瞎折腾，轻则同事的定时任务全挂，重则你把自己锁在 SSH 门外。

### 3.1 无头服务器最稳的架构：纯二进制 + `systemd` + 仅监听 `127.0.0.1`

在绝大多数无头服务器上，你其实根本不需要开全局 TUN——你只是想在 `git clone`、`pip install`、`docker pull`、`curl` 请求海外 API 时能顺畅走代理，平时服务器本身的业务端口、SSH 端口、内网数据库完全不受任何打扰。

此时最佳实践非常简单：
1. 下载纯命令行内核 **sing-box**（详细 JSON 与服务化配置见 [sing-box客户端教程](/guides/sing-box-client-tutorial/)）或 **mihomo** 放到 `/usr/local/bin/`。
2. 配置文件只开一个本地混合端口（例如 `mixed-port: 7897`），监听地址死锁在 **`127.0.0.1`**，关闭 `allow-lan` 和 `tun`。
3. 写一个干净的 `systemd` 单元文件（以 `mihomo` 为例，放在 `/etc/systemd/system/mihomo.service`）实现后台常驻、崩溃自拉起和开机自启：

```ini
[Unit]
Description=mihomo proxy daemon
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
# 仅开本地混合端口时，用低权限专用账号运行最安全，无需 root
User=mihomo
Group=mihomo
ExecStart=/usr/local/bin/mihomo -d /etc/mihomo
Restart=on-failure
RestartSec=5s
LimitNOFILE=infinity

[Install]
WantedBy=multi-user.target
```

配好之后把 `/etc/mihomo/config.yaml` 权限收紧为 `600`（`chown -R mihomo:mihomo /etc/mihomo && chmod 600 /etc/mihomo/config.yaml`，防止同机器其他普通用户偷看你的机场节点密码），再执行：
```bash
sudo systemctl daemon-reload
sudo systemctl enable --now mihomo
sudo systemctl status mihomo
```
用 `ss -tulpn | grep 7897` 看到 `127.0.0.1:7897` 正在监听，再用 `curl -v -x http://127.0.0.1:7897 https://www.gstatic.com/generate_204` 拿到 `204 No Content`，整台服务器的代理底座就稳稳立住了。如果你还想在本地电脑用漂亮的网页面板切节点、看测速，把 `external-controller` 绑定在 `127.0.0.1:9090` 并设强 `secret`，本地电脑敲一条 `ssh -L 9090:127.0.0.1:9090 user@服务器IP`，就能在本地浏览器安全遥控，公网连一个额外端口都不用开。

### 3.2 远程服务器必须死守的三条安全红线

1. **确实要在远程服务器开 TUN 时，先埋好“5 分钟逃生自毁定时炸弹”**：
   如果某个奇葩程序死活不认环境变量、逼着你必须在远程 SSH 机器上开 TUN，动开关之前**务必先做两件事**：一是在路由规则最顶部显式把你当前公网管理 IP、内网段和 SSH 端口放行直连；二是在启动 TUN 服务前，先用 `systemd-run` 埋一个 5 分钟后自动停掉代理服务的保险：
   ```bash
   # 启动测试前先定时 5 分钟后强制停止代理服务，防止路由配错永久失联
   sudo systemd-run --on-active=5min /bin/systemctl stop mihomo
   ```
   然后新开一个终端窗口测试能不能重新 SSH 连上这台服务器。确认新老 SSH 全部稳如老狗之后，再取消那个定时回滚任务；万一真的把路由搞断了，喝杯水等五分钟，服务自动停掉，SSH 自己就恢复了！
2. **绝不把无密码代理端口暴露到 `0.0.0.0` 公网**：
   全网每分钟都有无数自动化扫描器在扫 `7890`、`7897`、`1080`、`10808` 这些常见代理端口。只要你为了图省事把监听地址改成了 `0.0.0.0` 又没配防火墙白名单和认证密码，不出半小时就会被扫成公共肉鸡代理，一晚上把你的机场年付流量全刷空。确实要给同一局域网设备共享，必须同时做到两件事：**开启用户名/密码认证 + 用 `ufw`/`nftables` 仅放行局域网私有网段（如 `192.168.0.0/16`）**。
3. **多人共用服务器，绝不把代理变量写死进全局 `/etc/environment` 或 `/etc/profile`**：
   写进全局系统环境变量后，只要某天你的代理进程退出了或者机场流量用光了，整台机器上其他同事的训练脚本、定时同步任务和监控探针会瞬间集体断网。所有代理变量必须只写在**当前用户自己的 `~/.bashrc` 或 `~/.zshrc`** 里按需呼出。

### 3.3 无头服务器订阅自动更新与日志防撑爆规范

服务器常年不重启，机场却会隔三差五更换中转入口 IP 或者增删落地节点。很多新手图省事，往 `crontab` 里直接丢一行 `curl -o /etc/mihomo/config.yaml 订阅链接 && systemctl restart mihomo`。这么干迟早翻车——只要某天半夜机场官网临时维护返回一个 502 错误 HTML 页面，或者拉取到一半网络中断写了个空文件，你的 `config.yaml` 就被原地覆盖报废，第二天整个服务起不来。

**稳健的服务器订阅更新脚本必须带“先验后换”三道护栏**：
1. 先用 `curl -fsSL --max-time 20` 把远程订阅下载到 `/tmp/config.yaml.new` 临时文件，检查文件存在且大小合理（比如大于 1KB），避免把报错短文本当成配置；
2. 用内核自带的静态校验命令验证新文件是否合法（`mihomo -t -f /tmp/config.yaml.new` 或 `sing-box check -c /tmp/config.json.new`），只有退出码为 `0` 才允许继续往下走；
3. 把当前在线配置备份一份成 `.bak`，再用 `mv` 原子替换正式文件，最后执行 `systemctl reload-or-restart` 平滑重载。这样哪怕半夜机场官网挂了，你服务器上原本能用的老节点依然纹丝不动继续跑。

顺手提醒一下日志体积：排障时我们常把日志级别临时调到 `debug`，但一台高频拉取数据或跑爬虫的 Linux 服务器，开着 `debug` 一天能往 `/var/log/journal` 里狂写好几个 GB，把云主机本来就不大的系统盘直接写满导致数据库崩溃。排完问题立刻把日志级别降回 `warning` 或 `error`，并检查 `/etc/systemd/journald.conf` 里的 `SystemMaxUse=200M`，给系统日志封顶。

---

## 四、终端代理环境变量：最稳的快捷函数与四个经典陷阱

在 Linux 终端里干活，最优雅的姿势不是永远全局挂着代理变量，而是在自己的 `~/.bashrc`（或 `~/.zshrc`）里写一对 `proxy_on` 和 `proxy_off` 快捷函数——需要拉 GitHub、装海外依赖时顺手敲一下 `proxy_on`，干完活敲一下 `proxy_off` 立刻切回纯净直连。

假设你本地的代理混合端口是 `7897`（Clash Verge Rev 默认常见 `7897`，旧版 Clash 常见 `7890`，v2ray/sing-box 常见 `10808` 或 `2080`，按你自己的实际端口改）：

```bash
# 按需开启当前终端会话代理，支持传参临时指定端口，如：proxy_on 10808
proxy_on() {
  local port="${1:-7897}"
  export http_proxy="http://127.0.0.1:${port}"
  export https_proxy="http://127.0.0.1:${port}"
  export all_proxy="socks5h://127.0.0.1:${port}"
  export HTTP_PROXY="$http_proxy"
  export HTTPS_PROXY="$https_proxy"
  export ALL_PROXY="$all_proxy"
  export no_proxy="localhost,127.0.0.1,::1,10.0.0.0/8,172.16.0.0/12,192.168.0.0/16,.local,.internal"
  export NO_PROXY="$no_proxy"
  echo "[proxy] enabled -> 127.0.0.1:${port}"
}

# 一键清空当前终端会话代理
proxy_off() {
  unset http_proxy https_proxy all_proxy HTTP_PROXY HTTPS_PROXY ALL_PROXY no_proxy NO_PROXY
  echo "[proxy] disabled"
}

# 快速测试代理是否真正打通海外
proxy_test() {
  curl -I -s --max-time 5 https://www.gstatic.com/generate_204 | head -n 1
}
```

写完 `source ~/.bashrc` 生效。别小看这十几行脚本，它帮你一次性绕过了 Linux 终端代理最容易踩的四个暗坑：

1. **为什么大小写两套变量必须同时导出？**
   Linux 生态没有强制标准：`curl` 优先认小写 `http_proxy`；部分 Python、Go、Java 工具链和老旧脚本偏偏只认大写 `HTTP_PROXY`。两套全写上，省得莫名其妙某个工具不生效。
2. **为什么 `all_proxy` 写 `socks5h://` 而不是 `socks5://`？**
   末尾多出来的这个 **`h`** 极其关键！写 `socks5://` 时，终端程序会先在本机用国内运营商 DNS 把域名解析成 IP（大概率拿到被污染的假 IP），再把假 IP 发给代理；写成 **`socks5h://`**（`h` 代表 Hostname），终端会直接把原始域名塞进 SOCKS5 隧道交给代理节点远端解析，彻底规避本地 DNS 污染。
3. **为什么 `no_proxy` 绝对不能省？**
   不写 `no_proxy`，你在本机启动一个 `http://127.0.0.1:8000` 的后端 API 或者访问公司内网 `192.168.1.50` 的 GitLab，`curl` 和程序会把请求拐弯抹角发给代理端口，代理再往回连，极易撞上环路报错 `502 Bad Gateway` 或超时。
4. **`sudo` 会悄悄清空你的代理变量！**
   很多人在终端里先敲了 `proxy_on`，紧接着敲 `sudo apt update`，结果依然直连超时。因为 Linux 的 `sudo` 出于安全策略默认会重置环境变量，把 `http_proxy` 全给剥掉了！解决办法是在调用 `sudo` 时加上 `-E` 参数保留当前环境变量（`sudo -E apt update`），或者按下面第五章给包管理器配专属代理。

### 4.2 不认环境变量的程序怎么救？`proxychains4` 与 SSH 反向隧道绝活

在无头服务器上不开 TUN，偶尔还是会撞上某些根本不读 `http_proxy` 的老牌命令行工具，或者遇到一台权限卡得极死、连代理二进制都不方便上传的临时远程服务器。老运维手里有两件顺手的工具专门治这类疑难杂症：

1. **用 `proxychains4`（`proxychains-ng`）强行劫持单个命令的联网**：
   装好 `proxychains4` 后，把 `/etc/proxychains4.conf` 最底部的代理行改成 `socks5 127.0.0.1 7897`（并开启 `proxy_dns` 防止本地 DNS 泄漏），以后运行顽固程序只需在前面套个前缀，例如 `proxychains4 curl https://ipinfo.io`。
   **但一定要知道它的三个天然边界，别对着不支持的程序干瞪眼**：第一，它底层靠 `LD_PRELOAD` 拦截动态链接库的套接字调用，所以对 **静态编译的 Go 语言二进制程序**（包括很多云原生 CLI）和带 `SUID` 权限位的命令完全无效；第二，它只管 TCP 流量，**对基于 ICMP 的 `ping` 命令彻底无效**，千万别跑 `proxychains4 ping google.com` 测代理，永远测不通！第三，高并发场景下稳定性不如原生环境变量或 TUN，只适合临时救场。
2. **用 `ssh -R` 反向端口转发，把本地电脑的机场代理借给远程服务器（极度实用）**：
   假设你有一台远程实验机或内网隔离服务器，上面既没装代理软件，也不方便往里传机场订阅链接，但你急着在上面 `git clone` 或者拉一个海外大权重文件。其实根本不用在服务器上装任何代理客户端！直接从你自己已经开着代理（假设本地端口 `7897`）的电脑上，用一条反向隧道命令连过去：
   ```bash
   ssh -R 127.0.0.1:17897:127.0.0.1:7897 user@你的服务器IP
   ```
   连进服务器终端之后，在服务器上把 `http_proxy`、`https_proxy` 和 `all_proxy` 指向 `127.0.0.1:17897`，服务器上所有下载流量就会顺着你这条加密 SSH 隧道倒灌回你本地电脑的代理端口直接出海！等干完活退出 SSH，隧道自动销毁，服务器上不留任何配置文件、不留任何订阅密钥，干净得像没来过一样。

---

## 五、开发工具与容器代理全速查：Git SSH、包管理器、Docker & Podman

Linux 生态最让人头疼的地方就是碎片化——哪怕你在终端里敲了 `proxy_on`，下面这批核心开发工具里有一大半依然各玩各的。把这份速查笔记收藏好，遇到哪个直接抄哪段：

### 5.1 Git：HTTPS 仓库与 SSH 仓库完全是两套逻辑

- **HTTPS 协议（`https://github.com/xxx/yyy.git`）**：
  只要终端里执行了 `proxy_on`，直接生效。也可以用 `git config --global http.proxy http://127.0.0.1:7897` 单独针对 Git 生效（不用时 `git config --global --unset http.proxy` 取消）。
- **SSH 协议（`git@github.com:xxx/yyy.git`）——90% 开发者踩过的坑！**
  Git 走 SSH 协议时底层调的是 OpenSSH 客户端，**彻底无视 `http_proxy` / `all_proxy` 环境变量！** 必须在 `~/.ssh/config` 里为 `github.com` 单独配置 `ProxyCommand` 隧道：
  ```sshconfig
  Host github.com
    HostName github.com
    User git
    # Debian/Ubuntu 安装 netcat-openbsd 后用这条（通过本地 SOCKS5 端口转发）：
    ProxyCommand nc -X 5 -x 127.0.0.1:7897 %h %p
    # 如果你是 Fedora/RHEL/Arch 装的是 nmap-ncat，把上面那行换成：
    # ProxyCommand ncat --proxy-type socks5 --proxy 127.0.0.1:7897 %h %p
  ```
  如果公司防火墙连 22 端口都封了，可以把上面的 `HostName` 改成 `ssh.github.com` 并加上 `Port 443`，走 443 端口穿透代理极稳。

### 5.2 Python (`pip`)、Node (`npm`)、Go 与 Rust (`cargo`)

- **`pip` 经典报错 `Missing dependencies for SOCKS support`**：
  因为 `proxy_on` 里同时导出了 `all_proxy=socks5h://...`，部分旧版 `pip` / `requests` 看到 `ALL_PROXY` 会优先尝试走 SOCKS5，偏偏环境里没装 `pysocks` 直接崩溃报错！两种秒解法：要么装一下 `pip install pysocks`（先临时 `unset all_proxy ALL_PROXY` 再装），要么在跑 `pip` 时临时只用 HTTP 代理：`ALL_PROXY= all_proxy= pip install xxx`。
- **`npm` / `yarn` / `pnpm` / `go` / `cargo`**：
  现代版本基本都原生遵守 `HTTP_PROXY` / `HTTPS_PROXY` 环境变量。如果同时用了国内镜像源（比如 `GOPROXY=https://goproxy.cn,direct`），记得不用开代理就能飞快拉包；拉纯海外私有模块时再 `proxy_on`。

### 5.3 系统包管理器（`apt` / `dnf` / `pacman`）

- **Debian / Ubuntu (`apt`)**：
  临时走一次代理最干净，用完不留痕迹：
  ```bash
  sudo apt -o Acquire::http::Proxy="http://127.0.0.1:7897/" -o Acquire::https::Proxy="http://127.0.0.1:7897/" update
  ```
  如果确实需要长期生效，写入 `/etc/apt/apt.conf.d/99proxy`，**切记停掉代理时要注释掉它，不然本地直连更新全报错**。
- **Fedora / RHEL (`dnf`)**：在 `/etc/dnf/dnf.conf` 里按需写 `proxy=http://127.0.0.1:7897`，或临时 `sudo -E dnf update`。
- **Arch Linux (`pacman`)**：直接 `sudo -E pacman -Syu` 即可继承当前 Shell 代理变量。

### 5.4 Docker 与 Podman：一定要分清“宿主机拉镜像”和“容器内部联网”！

这是 Linux 开发者踩坑率排第一的场景：明明终端敲了 `proxy_on`，结果 `docker pull` 依然超时；好不容易把 `docker pull` 配通了，进容器里跑 `apt update` 或调 OpenAI API 却又连不上网！

原因在于 Docker 的代理分成**完全独立的两层**：

**第一层：Docker 守护进程（`dockerd`）拉取镜像代理**
`docker pull` 是后台常驻的 `dockerd` 服务在干活，它不看你当前终端的 Shell 变量！必须给 `docker.service` 加 systemd drop-in 配置：
```bash
sudo mkdir -p /etc/systemd/system/docker.service.d
sudo tee /etc/systemd/system/docker.service.d/http-proxy.conf << 'EOF'
[Service]
Environment="HTTP_PROXY=http://127.0.0.1:7897"
Environment="HTTPS_PROXY=http://127.0.0.1:7897"
Environment="NO_PROXY=localhost,127.0.0.1,::1,10.0.0.0/8,172.16.0.0/12,192.168.0.0/16,.local"
EOF

sudo systemctl daemon-reload
sudo systemctl restart docker
# 验证守护进程确实读到了代理变量
systemctl show --property=Environment docker
```

**第二层：容器构建（`docker build`）与容器内部程序联网代理**
容器有自己独立的网络命名空间！在容器里面写 `http://127.0.0.1:7897` 指向的是**容器自己**，根本连不到宿主机上跑着的代理端口！想让容器内部也能安全走宿主机代理，有两条干净路子：
1. **临时构建或单容器用 `--network=host`**：最省事，容器直接共享宿主机回环，`127.0.0.1:7897` 直接能通，适合 `docker build --network=host --build-arg http_proxy=http://127.0.0.1:7897 ...`。
2. **默认桥接网络下通过宿主机网桥 IP 访问**：
   - 在宿主机代理客户端里开启 `allow-lan: true`（或仅绑定在 `docker0` 网桥 IP `172.17.0.1` 上，**绝不要对公网开放**，用防火墙仅放行 `172.17.0.0/16` 访问 `7897` 端口）；
   - 启动容器时传入 `--add-host=host.docker.internal:host-gateway -e http_proxy=http://host.docker.internal:7897 -e https_proxy=http://host.docker.internal:7897`（或直接写进 `~/.docker/config.json` 的 `proxies.default` 字段自动注入给所有新容器）。
3. **Podman 用户更省心**：Rootless Podman 在拉取镜像时直接继承当前终端的 `HTTP_PROXY` / `HTTPS_PROXY` 环境变量，不用折腾 `systemd` 重启守护进程；容器内部访问宿主机代理则可直接指向 `http://host.containers.internal:7897`。

### 5.5 开发者与科研人员高频工具：VS Code Remote-SSH、Conda 与 HuggingFace

如果你在 Linux 上跑深度学习训练或者做远程开发，下面这三个具体卡点几乎人人都踩过：

1. **VS Code / Cursor 的 Remote-SSH 死卡在 `Downloading VS Code Server`**：
   每次本地编辑器升级完，第一次连远程 Linux 服务器时，它会在服务器上现场去微软官网下载几十兆的 `vscode-server` 压缩包。因为远程服务器没开全局代理，进度条直接卡死十分钟报错。最稳的解法是先在远程服务器的终端里配好本文的代理服务，并在本地 VS Code 设置里搜索 `remote.SSH.localServerDownload`，改成 **`always`**——以后由你本地已经挂着代理的电脑先把 `vscode-server` 秒下下来，再通过 SSH 直接传给远程服务器解压，彻底告别远程卡死。
2. **Anaconda / Miniconda 装包走代理**：
   `conda` 虽然大部分时候认环境变量，但在部分老版本和复杂虚拟环境下容易抽风。可以在 `~/.condarc` 里按需写上 `proxy_servers` 字段指向 `http://127.0.0.1:7897`，不用时注释掉即可；平时更推荐配合高速国内镜像源装基础科学计算包，只对纯海外冷门包临时切 `proxy_on`。
3. **HuggingFace 模型权重与大数据集下载**：
   跑 `huggingface-cli download` 拉动辄几十 GB 的开源大模型权重时，走普通按流量计费的高价专线机场很容易一晚上把整月流量烧干。实战建议分流处理：常规模型优先用国内镜像站点加速直连下载，省钱又跑满带宽；只有拉取刚发布几小时还没同步到镜像、或者需要校验 Token 的受限仓库时，再开 `proxy_on` 挑一条低倍率高带宽节点精准拉取，拉完顺手 `proxy_off`。

### 5.6 为什么你手动跑脚本能通，丢进 `cron` 或 `systemd` 服务就超时？

这是 Linux 后端开发者和运维人几乎必踩的一次暗坑：你在 SSH 终端里先敲了 `proxy_on`，然后跑自己的 Python 爬虫、同步脚本或海外 API 机器人，一切顺畅无比；于是你放心地把它写进 `crontab -e` 定时执行，或者注册成了一个 `systemd` 后台服务，结果第二天一看日志，全是连接超时！

原因非常纯粹：**`cron` 和 `systemd` 启动的是非交互式进程，它们根本不会去读取你个人目录下的 `~/.bashrc` 或 `~/.zshrc`！** 你在终端里定义好的 `proxy_on` 和导出的代理变量，对后台任务完全透明。

正确的处理方式同样要把作用域收窄到最小，绝不去污染全局环境：
- **给需要出海的单个 `systemd` 业务服务配独立代理**：不要改系统全局文件，直接用 `sudo systemctl edit 你的服务名` 创建 drop-in 覆盖文件，在 `[Service]` 下面只给这一个服务注入 `Environment="HTTP_PROXY=http://127.0.0.1:7897"`、`Environment="HTTPS_PROXY=http://127.0.0.1:7897"` 和 `Environment="NO_PROXY=localhost,127.0.0.1,::1,10.0.0.0/8,172.16.0.0/12,192.168.0.0/16"`。特别提醒：如果你的这个后端服务既要调海外 API、又要连本机或内网的 PostgreSQL / MySQL / Redis，**千万不能漏写 `NO_PROXY`**，否则数据库连接一绕进代理就会立刻报错。
- **给 `cron` 定时任务配局部代理**：直接在你的定时 Shell 脚本头部显式写出 `export http_proxy=...`、`export https_proxy=...` 和 `export no_proxy=...`，并在脚本最开头顺手用 `curl -fsS --max-time 5 -x http://127.0.0.1:7897 https://www.gstatic.com/generate_204` 做一次前置探活——万一代理节点临时抖动，脚本能干净退出并打一条清晰告警，而不是傻等几十分钟把定时任务进程越积越多。
- **在 CI/CD Runner（如 GitLab Runner / GitHub Actions Self-hosted Runner）上的注意点**：自建构建机通常以独立低权限用户（如 `gitlab-runner`）跑在 `systemd` 下，构建流水线里如果要拉取海外依赖，同样应该通过 Runner 服务专属环境变量或构建容器的 `--build-arg` 精准注入，并把内部制品库（Harbor、Nexus、私服 npm/PyPI）域名写死进 `NO_PROXY`，避免内网传大包白绕代理浪费带宽。

---

## 六、`systemd-resolved` DNS 冲突与 WSL2 无缝共用宿主机代理

### 6.1 搞定 `systemd-resolved` 抢占 53 端口与 DNS 缓存污染

现代 Ubuntu、Debian 和 Fedora 桌面/服务器，默认由 `systemd-resolved` 占着 `127.0.0.53:53` 处理全机 DNS。很多教程一上来就教人粗暴地 `systemctl disable --now systemd-resolved` 并手改 `/etc/resolv.conf`——**强烈不建议这么干！** 粗暴停掉 `systemd-resolved` 经常把 NetworkManager、企业 VPN 分流 DNS 和 Docker 内部解析一并搞崩。

正确的和平共处方案：
1. **先查谁占着 53 端口**：
   ```bash
   sudo ss -tulpn | grep :53
   ```
2. **让代理内核 DNS 避开 53 端口**：在 `mihomo` 或 `sing-box` 配置里，把内部 DNS 监听放在非特权端口（比如 `127.0.0.1:1053` 或 `5353`），开了 TUN 模式之后由 TUN 的 `dns-hijack`（例如 `any:53`）在虚拟网卡层自动拦截所有 53 端口查询。这样既不和宿主机的 `systemd-resolved` 抢端口，又能完整享受 Fake-IP 和国内外分流解析。
3. **排障时顺手清一次缓存**：刚改完 DNS 或切完代理发现某个域名还是解析出旧的被污染 IP，敲两行命令查状态并刷新：
   ```bash
   resolvectl status
   sudo resolvectl flush-caches
   ```

### 6.2 Windows 11 WSL2：根本不用在 Linux 子系统里再装一套客户端！

大量开发者日常是在 Windows 11 上跑 WSL2（Ubuntu / Debian）写代码。以前的老教程需要你在 WSL2 里查 `cat /etc/resolv.conf` 找宿主机虚拟网卡 IP、还得去 Windows 防火墙放行端口、再开 Clash 的“允许局域网连接”，每次重启电脑 IP 还可能变。

**现在在 Windows 11（22H2 及以上版本）里，这套折腾彻底成了历史！** 只需要在 Windows 用户目录（`C:\Users\你的用户名\.wslconfig`）写入三行配置启用 **镜像网络模式（Mirrored Networking）**：

```ini
[wsl2]
networkingMode=mirrored
autoProxy=true
dnsTunneling=true
```

然后在 Windows PowerShell 里执行 `wsl --shutdown` 彻底重启一次 WSL2。再次打开 Ubuntu 终端你会发现：
- WSL2 直接和 Windows 宿主机共享同一个 `127.0.0.1` 回环地址，连 Windows 防火墙规则和 `allow-lan` 都不用折腾；
- 只要你在 Windows 上开着 Clash Verge Rev 或 FlClash 的系统代理，`autoProxy=true` 会自动把代理同步进 WSL2 终端环境，你甚至可以直接在 WSL2 里用 `http://127.0.0.1:7897` 无缝走宿主机节点；如果 Windows 端直接开了 TUN 模式，WSL2 里的 `git`、`curl`、`apt`、`docker` 连环境变量都不用配，直接全自动透明出海。

如果你的 Windows 版本还停留在不支持镜像模式的旧版 Windows 10，WSL2 默认走 NAT 虚拟网卡，此时 WSL2 里的 `127.0.0.1` 指向自己，需要先在 Windows 代理客户端开启「允许局域网连接」并在 Windows 防火墙放行对应端口，再在 WSL2 终端里通过 `ip route show | grep default | awk '{print $3}'` 查出宿主机网关 IP 作为代理地址。条件允许的话，升级到新版 Windows 11 开镜像模式省心十倍。

### 6.3 把闲置 Linux 主机或树莓派做成局域网透明代理旁路由的防坑思路

不少折腾完单机 Linux 的朋友，会动念头把家里吃灰的树莓派、N100 迷你主机或者软路由装上 `sing-box` / `mihomo` 做成全家共享的**透明代理旁路由**，让电视、Switch、Apple TV 和手机回家连 Wi-Fi 零配置直接分流。

动手前先把下面三条架构底线想明白，能避开“一重启旁路由全家断网被家人骂”的惨案：
1. **主路由保持原样，旁路由只做可选网关**：最稳的家庭拓扑是保留硬路由负责拨号、Wi-Fi 和默认 DHCP（保证全家老人小孩的手机、电视永远稳如泰山不断网），只把需要出国或透明分流的特定设备（比如 Apple TV、Switch、开发机）的网关和 DNS 手动指向 Linux 旁路由的局域网静态 IP。
2. **必须开启内核 IP 转发并处理好防火墙**：作为网关转发局域网其他机器的流量，Linux 主机必须在 `/etc/sysctl.d/` 中开启 `net.ipv4.ip_forward = 1`；在 TUN 或 TProxy 透明代理模式下，务必用 `nftables` 明确放行局域网网段的转发链，且关闭不必要的网卡校验和卸载冲突。
3. **手机端别忘了配按需连接排除家里 Wi-Fi**：一旦家里跑起了旁路由，手机端（iOS 的 Stash/圈 X 或安卓端）连上家里 Wi-Fi 时记得断开手机自身代理，防止流量被手机加密一次、发给旁路由再二次分流，白白增加延迟和排查难度。

---

## 七、Linux 代理 3 分钟全链路排障命令工具箱

在 Linux 上排障，最忌讳瞎猜和反复重启软件。按下面这 5 条命令从本地端口到远端节点逐层往下剥，三分钟内一定能定位根因：

```bash
# 第一步：确认代理服务活着，且确实在监听你以为的端口（比如 7897）
sudo ss -tulpn | grep -E "7897|7890|10808"

# 第二步：核对系统时间（时间误差超 60 秒会被 TLS/VMess/Reality 直接拒连）
timedatectl status

# 第三步：绕过所有 Shell 环境变量，直接拿 curl 硬连本地代理端口测 204
curl -v --max-time 8 -x http://127.0.0.1:7897 https://www.gstatic.com/generate_204

# 第四步：如果第三步通了但普通终端命令不通，检查当前 Shell 环境变量有没有导出、no_proxy 有没有写错
env | grep -i proxy

# 第五步：如果第三步都超时或报错，直接看内核实时日志找真实报错原因
sudo journalctl -u sing-box -n 50 --no-pager
# 或（如果你跑的是 mihomo）
sudo journalctl -u mihomo -n 50 --no-pager
```

### 高频故障速查对照表

| 报错或异常现象 | 最常见的真实根因 | 一步到位的修复动作 |
| :--- | :--- | :--- |
| **浏览器能上外网，终端 `curl` / `git` / `docker` 全部超时** | 桌面系统代理对终端和守护进程不生效 | 终端运行 `proxy_on`；Git SSH 在 `~/.ssh/config` 配 `ProxyCommand`；Docker 在 `docker.service.d/http-proxy.conf` 配守护进程代理 |
| **开了 TUN 模式后，整个系统彻底断网** | `firewalld` / `ufw` 拦截虚拟网卡转发，或 `rp_filter=1` 丢弃了非对称路由回包 | 将 TUN 网卡加入 `firewalld` `trusted` 区，并把 `net.ipv4.conf.all.rp_filter` 调为 `2` 测试 |
| **执行 `sudo apt update` 依然直连失败** | `sudo` 默认安全策略清空了当前用户的代理环境变量 | 改用 `sudo -E apt update` 或通过 `-o Acquire::http::Proxy=...` 显式传入 |
| **跑 `pip install` 报错 `Missing dependencies for SOCKS support`** | 环境变量里同时导出了 `all_proxy=socks5h://...`，当前 Python 环境缺少 `pysocks` | 临时清空 `all_proxy` 后安装 `pysocks`，或跑 `pip` 时仅保留 HTTP 代理变量 |
| **Docker 容器内部访问 `127.0.0.1:7897` 报 `Connection refused`** | 容器里的 `127.0.0.1` 指向容器自身而非宿主机 | 构建或单容器使用 `--network=host`，或改用 `host.docker.internal` 配合宿主机网桥放行 |
| **能 ping 通海外 IP，但所有域名全部解析失败** | `systemd-resolved` 缓存污染、53 端口抢占或 DNS 陷入代理死循环 | 执行 `sudo resolvectl flush-caches`；确保代理内核 DNS 监听非 53 端口且解析机场节点自身域名走直连 |

### 7.2 代理能连上，但一拉大文件就卡死或高并发报错？查这四个 Linux 底层参数

有时候 `curl` 测 204 延迟看着挺正常，可一到真正 `docker pull` 几个 G 的镜像、或者同时跑几百个并发请求时，代理突然开始疯狂报错甚至断流。在 Linux 上遇到这种“小包通、大包卡、高并发崩”的怪现象，重点查下面四项系统参数：

1. **文件描述符上限太低导致 `too many open files`**：
   Linux 默认给普通进程分配的打开文件数限制（`ulimit -n`）往往只有 `1024`。你在开发机上同时开着浏览器几十个标签页、IDE 插件、Docker 多层并行拉取镜像，代理内核的套接字连接数瞬间就能撞破 `1024`，日志里疯狂刷 `too many open files` 后拒绝新连接。用 `systemd` 托管服务时，**务必在 `[Service]` 里写上 `LimitNOFILE=infinity`（或至少 `65535`）**，手动在终端拉起内核前先检查 `ulimit -n`。
2. **PPPoE 宽带或隧道嵌套下的 TUN 网卡 MTU 过大引发黑洞丢包**：
   现象极其经典：**测延迟正常、打开纯文字小网页飞快，但只要访问大网页、拉 Git 大仓库或者传文件，进度条卡在 0% 一动不动直到超时。** 这是因为你本地宽带是 PPPoE 拨号（实际链路 MTU 是 `1492` 甚至更小），再套一层代理加密头部开销，如果 TUN 虚拟网卡的 MTU 还死顶在 `1500` 或 `9000`，大包在半路被丢弃又没收到 ICMP 分片通知。把配置文件里 TUN 块的 `mtu` 手动调低到 **`1400`** 或 **`1280`**，重启代理，大文件卡死瞬间痊愈。
3. **本机系统时间漂移引发的间歇性 TLS 握手失败**：
   特别是装在虚拟机、双系统（Windows + Linux 混用硬件时钟）或者长期休眠唤醒的笔记本上，系统时间动不动就跟标准时间差出几分钟甚至八小时。代理协议（VMess、Trojan、VLESS-Reality）对时间精度极其敏感，偏差超过 60–90 秒就会直接被远端拒绝。运行 `timedatectl set-ntp true` 开启自动网络校时，双系统用户顺手用 `timedatectl set-local-rtc 0` 把硬件时钟统一成 UTC。
4. **运营商对高并发 UDP（Hysteria2 / TUIC）的限流**：
   如果在宽带或校园网里用 Hysteria2 节点拉 Docker 镜像时，前两秒跑满带宽、第三秒速度骤降归零，大概率触发了运营商的 UDP QoS 策略。切回同机场的 TCP 类协议节点（如 Shadowsocks、Trojan 或 VLESS-Reality）复测，通常立马稳成一条直线。

### 7.3 四类典型 Linux 用户的最终抄作业方案

把全文收个尾，如果你不想记太多参数，直接对照自己手头的机器选一套组合照抄就行：

- **日常 Ubuntu / Fedora / Arch 笔记本开发机**：装 **Clash Verge Rev** 或 **FlClash**（优先 `.deb`/`.rpm`/AUR `-bin`），导入 Clash YAML 订阅，开本地混合端口 + `~/.bashrc` 里的 `proxy_on`/`proxy_off` 管终端，浏览器配 ZeroOmega 分场景切换；只有遇到 Steam 或不认环境变量的软件时，开启 Service Mode 再点开 TUN 模式。
- **远程无头云主机 / 实验室 GPU 训练服务器**：装纯命令行 **sing-box** 或 **mihomo**，用低权限账号交由 `systemd` 托管，死锁监听 `127.0.0.1`、绝对不开全局 TUN、配置文件权限 `600`；拉镜像配好 `docker.service.d/http-proxy.conf`，拉代码配好 `~/.ssh/config`，临时借宿主机网络善用 `ssh -R` 反向隧道。
- **Windows 11 + WSL2 混合开发环境**：什么 Linux 客户端都别装，直接在 Windows 的 `.wslconfig` 开启 `networkingMode=mirrored` 和 `autoProxy=true`，重启 WSL2 零配置白嫖宿主机代理。
- **家用树莓派 / N100 迷你主机旁路由**：主硬路由保持不动，Linux 迷你主机开启 `ip_forward=1` 跑 `sing-box` 或 `mihomo`，只把 Apple TV、Switch 等需要透明出海的设备网关手动指向它，兼顾全家网络稳定与极客折腾自由。

### 延伸阅读

- 想在无头 Linux 服务器上从零写一套干净的 JSON 配置、配好 `.srs` 二进制规则集与原子校验自动更新脚本，直接看下一篇：[sing-box客户端教程：JSON 入站出站配置、systemd 服务化与日志排查](/guides/sing-box-client-tutorial/)。
- 桌面端 Clash YAML 订阅导入与覆写细节，参考：[Clash订阅导入教程](/guides/clash-subscription-import-tutorial/) 与 [机场订阅导入教程](/guides/airport-subscription-import-tutorial/)。
- 确认本地端口和服务都正常但依然全节点飘红，继续看：[机场连接失败排查](/guides/airport-connection-failure-troubleshooting/)、[协议技术解析](/protocols/) 与 [常见问题](/faq/)。
