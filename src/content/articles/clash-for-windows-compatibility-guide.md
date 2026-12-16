---
title: "Clash for Windows历史版本与兼容指南：停更风险分析与向 Clash Verge 迁移步骤"
description: "全面剖析 Clash for Windows（CFW）停更后的安全漏洞、协议断代与假安装包风险，提供从 CFW 导出订阅与规则、彻底清理残留服务与注册表、并无损迁移至 Clash Verge Rev 的完整操作步骤。"
slug: "clash-for-windows-compatibility-guide"
category: "windows"
categoryLabel: "Windows客户端"
primaryKeyword: "Clash for Windows机场"
secondaryKeywords: ["Clash for Windows停更", "CFW安全风险", "CFW迁移Clash Verge", "Clash历史版本兼容", "Clash服务清理", "Mihomo迁移"]
archiveCode: "ART-029"
publishedAt: "2026-12-16"
updatedAt: "2026-12-16"
answerFirst: "Clash for Windows（CFW）已于 2023 年 11 月正式停止维护并清空官方仓库。在 2026–2027 年继续使用 CFW 面临三大硬伤：无法解析 VLESS Reality/Hysteria2/AnyTLS 等现代协议导致大量机场节点不可用、旧版 Electron 与历史配置解析漏洞长期无安全补丁、以及网上流传的“复活版/中文汉化版 CFW”极易植入木马。正确做法是立即导出原订阅链接与自定义规则，彻底卸载 CFW 并清理残留 Service，平滑迁移至开源维护的 Clash Verge Rev。"
featured: false
relatedSlugs: ["clash-verge-complete-tutorial", "clash-airport-guide", "windows-airport-clients-guide", "clash-meta-tutorial"]
howToSteps:
  - name: "从 CFW 备份有效订阅链接与自定义覆写"
    text: "打开旧版 Clash for Windows 的 Profiles 页面记录各机场 HTTPS 订阅地址，并复制 Parsers 预处理规则或 Mixin 中的自定义分流与 DNS 配置。"
  - name: "关闭系统代理并卸载 CFW 服务模式"
    text: "在 CFW 的 General 页面先关闭 System Proxy 与 TUN Mode，随后在 Service Mode 中点击 Manage -> Uninstall 卸载旧版后台服务。"
  - name: "彻底卸载 CFW 并核查端口与启动项残留"
    text: "退出 CFW 并通过系统应用管理卸载，确认开机启动项、残留托盘服务及 7890 端口均已释放，避免与新客户端产生冲突。"
  - name: "从官方仓库安装 Clash Verge Rev"
    text: "前往 clash-verge-rev 官方 GitHub Releases 下载与本机架构匹配的安装包并校验 SHA-256，完成标准安装。"
  - name: "导入订阅并将 CFW Parsers/Mixin 转换为 Verge 覆写"
    text: "将备份的订阅链接导入 Clash Verge Rev，利用全局扩展配置（Merge）或全局扩展脚本（Script）替代原 CFW 的 Mixin 与 Parsers。"
  - name: "重新安装 Verge 服务模式并验证连通性"
    text: "在 Clash Verge Rev 中按需开启系统代理或安装新服务模式开启 TUN，通过连接日志核验所有新旧协议节点均正常分流。"
faqs:
  - question: "网上搜到的“Clash for Windows 2026 最新中文版”可以下载吗？"
    answer: "绝对不要下载。CFW 原作者早已停止发布新版本并归档仓库，2023 年底之后任何打着“CFW 官网”“CFW 最新汉化加强版”旗号的网站和安装包均非官方出品，其中大量被检测出捆绑远控木马、浏览器凭证窃取程序或剪贴板劫持器。"
  - question: "我已经把 CFW 替换成 Clash.Meta 内核了，还能继续凑合用吗？"
    answer: "不建议长期继续使用。即使手动替换了后台代理内核二进制文件，CFW 外壳本身仍基于停更多年的旧版 Electron 框架，缺少对新版本 Windows 11 权限与网络接口的适配，且存在未修复的界面层安全隐患，迁移至 Clash Verge Rev 的成本远低于继续维护旧壳。"
  - question: "为什么卸载 CFW 之后安装 Clash Verge Rev，开启 TUN 模式一直失败？"
    answer: "最常见的原因是卸载 CFW 前未先卸载其内置的 Service Mode（clash-core-service），导致旧版后台服务仍在占用系统服务名或 WinTUN 接口。需以管理员身份检查 Windows 服务列表并清理残留服务后再安装 Verge 服务模式。"
  - question: "CFW 里的 Mixin 和 Parsers 规则能直接复制进 Clash Verge Rev 吗？"
    answer: "大部分 YAML 规则和 DNS 片段可以直接迁移，但语法载体略有不同：CFW 的 Mixin 对应 Clash Verge Rev 的“全局扩展配置（Merge）”，其中追加规则使用 prepend-rules/append-rules；CFW 的 Parsers 逻辑则更适合用 Clash Verge Rev 的 JavaScript“全局扩展脚本（Script）”来实现。"
sources:
  - "https://github.com/clash-verge-rev/clash-verge-rev"
  - "https://wiki.metacubex.one/"
  - "https://github.com/MetaCubeX/mihomo"
---

任务栏右下角那只蓝白色的小猫咪图标，估计陪了不少人度过三四年的上网时光。直到今天，我身边依然有老朋友死守着硬盘里 2023 年存下来的 **Clash for Windows（CFW）** 安装包，每次劝他换新软件，他都摆摆手说：“我这小猫咪还能连，懒得折腾，等哪天彻底用不了再说。”

说句掏心窝子的话，这种“能跑就别动”的惯性我太理解了，但放到 2026–2027 年的今天，继续死守 CFW 真不是“省事”，而是给自己埋雷——轻则机场刚升级协议你的订阅直接报错导不进去，重则误信网上所谓的“CFW 最新中文复活版”把窃密木马请进电脑。其实从 CFW 搬家到社区持续维护的 **Clash Verge Rev**，远没有你想的那么麻烦：只要先把旧服务卸干净、把老 Mixin/Parsers 照着对应关系搬过去，前后十分钟就能无痛切换，而且内存直接少吃一半，还能把 VLESS Reality、Hysteria2 这些新协议全部解锁。

如果你还没想好要不要顺便看看 Windows 上其他几款工具，可以先翻一眼 [Windows 机场客户端指南](/guides/windows-airport-clients-guide/) 和 [客户端中心](/clients/)；想把新客户端的每个细节都摸透，待会可以配合 [Clash Verge 完整教程](/guides/clash-verge-complete-tutorial/) 一起看。这篇咱们就专门面向 CFW 老用户，把“为什么必须退坑、旧服务和 `7890` 端口怎么清彻底、Mixin/Parsers 怎么无损翻译成 Verge 覆写、以及搬完家后命令行/WSL2/UWP/游戏怎么无缝衔接”从头到尾手把手走一遍。

## 一、为什么现在必须彻底告别 Clash for Windows

CFW 在 2023 年 11 月原作者宣布停更、清空 GitHub 仓库那一刻，其实就已经进了博物馆。这两年多过去，还在强撑着用的老用户，迟早要撞上下面四堵硬墙：

### 1. 协议全面断代，机场一升级后端你就“掉队”

CFW 最后的官方版本内置的是早已停更的 **Clash Premium** 闭源内核。它诞生的时候，**VLESS Reality、Hysteria2、TUIC v5、AnyTLS、Shadowsocks-2022** 这些现在满大街都是的抗干扰高速协议要么还没出来，要么压根没适配；就连现代 Mihomo 内核主打的 **MRS 二进制规则集**和新版 `sniffer` 语法它也完全不认识。

结果就是：你的机场后台一更新节点池，CFW 刷新订阅要么直接弹窗报 `unsupported proxy type` 整份配置挂掉，要么机场为了兼容老客户端，只能把你打发去用所剩无几的旧协议节点，晚高峰别人刷得飞起，你这边转圈干瞪眼。想了解这几年协议到底演进了什么，可以顺路看下 [代理协议专题](/protocols/)。

### 2. 陈年 Electron 外壳 + 未修补的历史漏洞，“只换内核”治标不治本

很多人会反驳：“我早就手动把 CFW 目录下的 `clash-win64.exe` 替换成 Mihomo（Clash.Meta）内核了，新协议照样能跑，是不是就能继续用？”

真不建议这么凑合。CFW 的外壳是基于几年前的 **旧版 Electron（Chromium + Node.js）** 打出来的。在它停更前，社区就曝光过不止一次和远程配置解析、本地渲染上下文相关的安全隐患（包括恶意配置触发的远程代码执行风险）；停更之后，底层的 Chromium 渲染引擎和 Node.js 运行时再也没打过哪怕一个安全补丁。

有的朋友可能会嘀咕：“我就在自己家里用，也没开局域网共享，能出什么事？”其实风险根本不只是局域网别人连你——第一，你每次刷新订阅，都是在把远程服务器下发的 YAML 喂给这个停更多年的 Electron 壳子解析和渲染；第二，CFW 默认在 `127.0.0.1:9090` 开了外部控制接口，早年很多用户的配置里压根没设 `secret` 密码，网页里的恶意脚本完全有可能借着本地回环探测你的控制接口；第三，你为了开 TUN 还给了它系统级管理员服务权限。让一个多年没修漏洞的旧壳子常年顶着高权限挂在后台，安全暴露面实在太大，完全没必要为了省十分钟搬家时间去赌运气。

### 3. 搜索引擎里满屏都是“CFW 2026 中文复活版”木马陷阱

因为 CFW 的名气太大、官方仓库又下架了，现在你在搜索引擎里搜“Clash for Windows 下载”或“Clash 中文版”，前两页几乎被高仿钓鱼站包圆了。这些网站惯用三招下套：
- **拼写擦边球的高仿域名**：什么 `clashforwindows-cn.com`、`cfw-download.net`，页面做得比真官网还精致，甚至贴着假的版本更新日志写到 2026 年；
- **二次打包的“汉化加强版”**：早年大家习惯下载第三方 `app.asar` 汉化补丁替换进 CFW，现在黑产直接把窃取浏览器 Cookie、偷加密货币钱包助记词、劫持剪贴板地址的恶意代码塞进 `app.asar` 里，打成“免配置汉化直装版”放出来；
- **诱导关闭杀毒软件**：一运行就被 Windows Defender 报毒，页面还一本正经地教你“先彻底关闭实时保护再安装”。

记住一句死话：**2023 年 11 月之后，世界上不存在任何官方出品的 Clash for Windows 新版本**。凡是宣称“CFW 2026 官方最新版/复活版”的，直接当木马关掉。如果你之前不小心从陌生网站下过所谓“CFW 最新中文直装版”甚至双击运行过，千万别只是删掉桌面快捷方式了事：立刻断开外网或换一台干净设备，把重要邮箱、GitHub、交易所和机场后台的密码全改一遍，清掉浏览器里保存的登录 Cookie，再用 Windows Defender 做一次完整扫描并检查“任务计划程序”里有没有莫名其妙多出来的未知自启项。

### 4. Windows 11 新版兼容衰退、规则库陈旧与内存开销

CFW 那个老 Electron 壳子，平时静静挂在后台什么都不干，任务管理器里经常稳稳吃掉 250MB–400MB 内存；在 Windows 11 23H2/24H2 的高分屏缩放下文字发虚，老版 WinTUN 驱动接口也时不时和系统更新打架，休眠唤醒后断流还得手动重启。更隐蔽的一笔账是 **GeoIP 数据库老化**：CFW 停更后自带的 `Country.mmdb` 长期没人维护，国内三大运营商和云厂商近两年新分配的大批 IPv4 段在老数据库里根本查不到，结果就是你明明刷着国内视频、下着国内网盘，流量却偷偷绕去海外节点白白烧掉机场月流量，体感卡顿还查不出原因。换成 Rust + Tauri 写的 Clash Verge Rev 搭配持续更新的 Mihomo MRS 规则集后，体量、准确率和响应速度完全是两个时代。

## 二、思维无痛切换：CFW 与 Clash Verge Rev 功能逐项对照

老用户换软件最怕的不是功能少，而是“我以前点惯了的按钮去哪了”。先把 CFW 里的老名词和 Clash Verge Rev 的新位置对齐，你上手五分钟就会觉得特别亲切：

| 你在 CFW 里的老习惯 | Clash for Windows（旧位置） | Clash Verge Rev（新位置） | 搬家必看提醒 |
| :--- | :--- | :--- | :--- |
| **底层代理内核** | Clash Premium（已停更） | **Mihomo**（原 Clash.Meta，持续维护） | 完整兼容旧订阅，顺带解锁全部现代协议与 MRS 规则集 |
| **桌面外壳与依赖** | Electron（内存占用偏高） | Tauri + WebView2（轻巧流畅） | Win11 自带 WebView2；精简老 Win10 缺的话补装一下就行 |
| **默认混合端口** | `7890` | `7897`（可在设置里改回 `7890`） | 以前在 Git/SwitchyOmega 里写死 `7890` 的，后面教你两招无缝处理 |
| **全局配置叠加** | `Settings → Profiles → Mixin` | **订阅 → 全局扩展配置（Merge）** | 支持直接用 `prepend-rules` / `append-rules` 置顶或追加规则 |
| **订阅预处理脚本** | `Settings → Profiles → Parsers` | **订阅 → 全局扩展脚本（Script）** | 改用标准 JavaScript `main(config, profileName)`，比旧 Parsers 强得多 |
| **免提权 TUN 服务** | `General → Service Mode`（地球图标） | **设置 → 服务模式**（盾牌图标） | **卸载 CFW 前必须先卸载地球图标里的旧服务，否则新 TUN 必报错** |
| **UWP 微软商店放行** | `General → UWP Loopback` | **设置 → 系统设置 → UWP 工具** | 其实开了新 TUN 后 UWP 全自动通，连这步都能省 |
| **配置文件存放目录** | `%USERPROFILE%\.config\clash` | `%APPDATA%\io.github.clash-verge-rev.clash-verge-rev` | 两个目录互不干扰，放心留着旧目录对照抄配置，搬完再删 |

顺手解答三个老 CFW 用户刚打开 Clash Verge Rev 时最爱问的“操作手感”小问题：
1. **“以前在 CFW 切节点时，偶尔需要一键断开所有旧连接让新节点生效，Verge 在哪点？”** 切到左侧“连接（Connections）”面板，右上角直接有一个“全部关闭”按钮，一点就能把残留的长连接（比如卡在旧节点上的视频流或 SSH）瞬间清零重连。
2. **“以前在 CFW 里怎么看某个网站到底走了直连还是代理？”** 同样在左侧“连接”页顶部搜索框里直接敲域名（比如 `github`）或程序名（比如 `Cursor.exe`），列表会实时亮出它命中的 `Rule` 和实际出口 `Chains`，比 CFW 老版本清爽得多；想事前查某个域名写在规则表第几行，切到左侧“规则（Rules）”页一搜就出来。
3. **“以前习惯在 CFW 里换测速链接，Verge 能改吗？”** 可以，进“设置 → Verge 设置 → 默认延迟测试链接”，默认用 `https://www.gstatic.com/generate_204` 就很准，平时不用乱改。

## 三、搬家前必须做稳的三步：备份、卸旧服务、清残留

我见过太多老用户从 CFW 换到 Clash Verge Rev 时踩进同一个坑——直接点卸载把 CFW 删了，然后装完 Clash Verge Rev 一点 TUN 开关就自动弹回，折腾两小时气得想摔键盘。**99% 都是因为卸载 CFW 前漏卸了它的 Service Mode 后台服务！**

老老实实照下面三步走，一根毛病都不会留：

### 步骤 1：把 CFW 里的订阅链接和老规则完整抄出来

1. 打开还在跑着的 CFW，进左侧 **Profiles** 页面，右键你还在用的每一张机场卡片点 **Settings**，把里面的 HTTPS 订阅 URL 全部复制到记事本里（如果实在打不开 CFW 了，按 `Win + R` 输入 `%USERPROFILE%\.config\clash\profiles` 回车，打开里面的 `list.yml`，所有历史订阅链接都在里头躺着）。
2. 点进 **Settings → Profiles**：
   - 如果你用过 **Mixin**，点开 Edit 把里面的自定义规则、DNS 片段整段复制存进记事本；
   - 如果你写过 **Parsers**，同样点开 Edit 全选复制存下来。
3. 顺手记一下你在 **General** 里设的 Port（绝大多数人是 `7890`），以及你电脑里有没有在 Git、npm、浏览器插件里硬编码过这个端口。

### 步骤 2：安全停掉系统代理，重点卸载 CFW 服务模式

1. 回到 CFW 的 **General** 页面，依次把 **System Proxy**、**TUN Mode** 和 **Start with Windows（开机自启）** 全部点灭关掉。
2. 盯紧 **Service Mode** 这一行：只要它右边的地球图标是绿色的，就**必须**点右侧的 **Manage → Uninstall**，等它弹出卸载成功提示、地球图标彻底变灰。
3. 右键任务栏右下角的 CFW 小猫咪图标，点 **Quit** 彻底退出程序（别光点窗口右上角的叉号，那只是最小化到托盘）。

### 步骤 3：卸载主程序并用 PowerShell 核验三处残留

打开 Windows“设置 → 应用 → 已安装的应用”把 Clash for Windows 卸载掉；如果你当年用的是绿色免安装压缩包，直接把整个 CFW 文件夹删掉即可（先别急着删 `%USERPROFILE%\.config\clash`，等新客户端彻底跑顺了再清）。

接着**以管理员身份打开 PowerShell**，敲入下面三行命令做一次彻底体检：

```powershell
# 1. 核查 Windows 注册表系统代理是否已彻底清空（ProxyEnable 应为 0）
Get-ItemProperty -Path "HKCU:\Software\Microsoft\Windows\CurrentVersion\Internet Settings" | Select-Object ProxyEnable, ProxyServer

# 2. 核查有没有残留的旧版 clash 后台系统服务
Get-Service | Where-Object { $_.Name -like "*clash*" }

# 3. 核查 7890 端口是否已经释放（无任何输出说明已释放）
netstat -ano | findstr :7890
```

对着结果扫一眼：
- 如果 `ProxyEnable` 还是 `1`，去 Windows“设置 → 网络和 Internet → 代理”手动把“使用代理服务器”关掉，否则等会没开软件时浏览器会直接断网；
- 如果第二条命令蹦出了 `clash-core-service` 或类似名字的残留服务，立刻在同一个管理员 PowerShell 里执行清理：
```powershell
sc.exe stop clash-core-service
sc.exe delete clash-core-service
```
- 如果第三条命令还看到 `7890` 被占着，记下末尾的 PID 编号，去任务管理器“详细信息”里把那个僵死的 `clash-win64.exe` 结束掉。这三处全干净了，旧屋子就算彻底腾空。

**补充急救：如果 CFW 早就打不开了（或者你之前已经直接卸载了），怎么手工捞回订阅并清死残留？**
现实中经常遇到另一种情况：老电脑升级系统后 CFW 直接闪退打不开，或者以前图省事直接把 CFW 文件夹删了，结果残留了一堆烂摊子。这时候不用慌，照下面三条手工扫尾：
1. **从硬盘目录捞回老订阅和老规则**：按 `Win + R` 输入 `%USERPROFILE%\.config\clash` 回车。里面的 `profiles\list.yml` 用记事本打开就能看到每一条历史机场订阅的 `url:` 字段；你当年写过的 Mixin 和 Parsers 则躺在同目录下的 `mixin.yml` 和 `parsers.yml` 里，直接复制出来就行。
2. **清理开机自启项残留**：打开任务管理器切到“启动应用”，或者在 PowerShell 跑一句 `Get-ItemProperty -Path "HKCU:\Software\Microsoft\Windows\CurrentVersion\Run"`，如果还能看到指向旧 `Clash for Windows.exe` 的条目，顺手删掉或禁用，免得每次开机后台弹报错框。
3. **检查残余虚拟网卡驱动**：如果以前强杀过 CFW 的 TUN 模式，右键开始菜单进“设备管理器 → 网络适配器”，展开看有没有带黄色感叹号的 `Wintun Userspace Tunnel` 或 `Clash Tunnel`，如果有就右键卸载设备（不用勾删除驱动文件），重启一次电脑，新客户端装虚拟网卡就能一路绿灯。
4. **顺手清一遍历史环境变量和 PAC 残留**：很多老电脑以前装过不止一款代理工具，除了注册表里的 `ProxyEnable`，Windows 的“自动配置脚本（PAC）”和系统环境变量里也可能藏着过期的 `7890` 或 `1080` 地址。在 PowerShell 里敲下面两句查个底朝天：
```powershell
Get-ItemProperty -Path "HKCU:\Software\Microsoft\Windows\CurrentVersion\Internet Settings" | Select-Object AutoConfigURL
[Environment]::GetEnvironmentVariable("HTTP_PROXY","User"); [Environment]::GetEnvironmentVariable("HTTPS_PROXY","User")
```
只要 `AutoConfigURL` 里还挂着失效的本地 `.pac` 地址，去 Windows 网络代理设置里把“使用设置脚本”关掉；如果用户环境变量里写死着旧代理端口，直接进“编辑系统环境变量”删掉，能帮你躲开搬家后 90% 的玄学报错。

## 四、官方安装 Clash Verge Rev：下载校验与杀毒软件误报放行

腾空旧屋子，开始装新家。千万别在搜索引擎里随便点下载链接，直接去唯一官方开源仓库：`github.com/clash-verge-rev/clash-verge-rev`，点右侧 **Releases**。

### 1. 挑对安装包并校验 SHA-256

- 普通 Intel / AMD 的 Win10/Win11 电脑：直接下 `Clash.Verge_*_x64-setup.exe`（标准安装版最省心）；
- 骁龙 X 等 ARM64 笔记本：必须选 `Clash.Verge_*_arm64-setup.exe`（千万别下 x64 版，不然 WinTUN 驱动起不来）；
- 喜欢绿色便携的：选 `Clash.Verge_*_x64_portable.zip`，解压到 `D:\Tools\ClashVerge` 这类**无中文、非系统盘受保护目录**（别塞进 `C:\Program Files`，否则普通权限写不了配置）。

下完打开 PowerShell 验一遍 SHA-256，跟 Releases 页面里的官方哈希值对上头尾几位再双击安装：

```powershell
Get-FileHash -Path "$env:USERPROFILE\Downloads\Clash.Verge_x64-setup.exe" -Algorithm SHA256
```

老版精简 Windows 10 如果双击后白屏或闪退，去微软官网装一个 **Microsoft Edge WebView2 Runtime** 即可秒解（Windows 11 默认自带，不用管）。如果你裸连 GitHub Releases 下载安装包实在太慢，宁可借手机流量下完传到电脑，或者趁着旧版 CFW 还没卸载前用它先把官方安装包拖下来并核对完 SHA-256，也千万别去网盘搬运站或第三方下载站图快。另外放心，标准安装版日后覆盖升级或重装主程序时，你的订阅、Merge 和 Script 全躺在 `%APPDATA%\io.github.clash-verge-rev.clash-verge-rev` 里，不会被卸载程序误删。

### 2. 提前防一手：杀毒软件误报放行与防火墙弹窗

CFW 老用户都知道，Windows Defender、火绒、360 隔三差五就爱误杀代理内核。Clash Verge Rev 内置的 Mihomo 核心文件名叫 `verge-mihomo.exe`，装完刚启动时同样可能被启发式引擎静默隔离，表现为软件里弹窗“核心启动失败”或节点全红。

**千万别为了省事直接关掉 Windows Defender 实时保护**。核对过官方 SHA-256 确认文件干净后，照这两步精准放行：
1. 打开“Windows 安全中心 → 病毒和威胁防护 → 保护历史记录”，如果看到拦截了 `verge-mihomo.exe`，核对路径无误后点“还原”；接着进“病毒和威胁防护设置 → 管理设置 → 排除项”，把安装目录（默认 `C:\Program Files\Clash Verge`）和配置目录（`%APPDATA%\io.github.clash-verge-rev.clash-verge-rev`）添加进文件夹排除项。火绒或 360 用户同理，只把这两个目录加进信任区。
2. 首次启动内核时 Windows 防火墙弹出“专用网络/公用网络”权限框，**日常自己用直接点取消或者只勾“专用网络”**，千万别在公共 Wi-Fi 下顺手勾选“公用网络”，以免给局域网暴露入站端口。

## 五、导入订阅与核心平替：把 CFW 的 Mixin 和 Parsers 无损搬进 Verge

打开 Clash Verge Rev 后，先去左下角 **“设置”** 扫三件事：确认内核选的是 **Mihomo 稳定版**；把“允许局域网连接（Allow LAN）”保持关闭；顺手把“开机自启”和“静默启动”一起勾上。

关于端口号，CFW 时代默认是 `7890`，而 Clash Verge Rev 默认是 `7897`。这里给你两个选择：
- **想偷懒零改动**：直接在“设置 → Clash 设置 → 端口设置”里把混合端口改成 `7890`，你电脑里所有老工具和浏览器插件一秒无缝复活；
- **想彻底规范化**：保留默认 `7897`（或者干脆后面直接上 TUN 模式），然后把电脑里以前写死 `7890` 的陈年环境变量和插件配置清干净。

接着切到 **“订阅（Profiles）”** 页，把刚备份好的机场 HTTPS 订阅链接粘贴进去点 **导入**。**千万别忘了用鼠标左键点一下刚生成的订阅卡片让它高亮激活**（很多老用户从 CFW 过来第一下都容易忘点激活，切去“代理”页一看空空如也还以为导入失败了）。如果发现导入后节点数明显比机场后台标得少、没见到 VLESS Reality 或 Hysteria2 节点，右键订阅卡片点“编辑信息”，把 **User-Agent** 改成 `clash.meta` 或 `mihomo` 保存再刷新一次，新协议节点立刻全数现身。关于订阅导入的各种报错，也可以对照 [Clash 订阅导入教程](/guides/clash-subscription-import-tutorial/) 速查。

重头戏来了——把你以前在 CFW 里辛辛苦苦攒下来的 **Mixin** 和 **Parsers** 搬进新家：

### 1. CFW Mixin → Verge 全局扩展配置（Merge）

以前在 CFW 的 Mixin 里，你大概率写过公司内网直连、下载器直连、DNS 和规则置顶。点进 Clash Verge Rev “订阅”页最底部的 **“全局扩展配置（Merge）”** 右键编辑，直接用 Mihomo 原生的 `prepend-rules`、`sniffer` 和 `dns` 语法平替（注意 YAML 严禁混用 Tab 键，统一两空格缩进）：

```yaml
prepend-rules:
  # 1. 原 CFW Mixin 里的公司内网与局域网直连规则置顶
  - DOMAIN-SUFFIX,local,DIRECT
  - DOMAIN-SUFFIX,corp.example.com,DIRECT
  - IP-CIDR,10.0.0.0/8,DIRECT,no-resolve
  - IP-CIDR,172.16.0.0/12,DIRECT,no-resolve
  - IP-CIDR,192.168.0.0/16,DIRECT,no-resolve
  # 2. 下载器、网盘、Steam 游戏大包强制直连省流量
  - PROCESS-NAME,qbittorrent.exe,DIRECT
  - PROCESS-NAME,BaiduNetdisk.exe,DIRECT
  - DOMAIN-SUFFIX,steamcontent.com,DIRECT
  - DOMAIN-SUFFIX,dl.steam.clngaa.com,DIRECT

# 3. 顺手解锁原 CFW 没有的 Mihomo 域名嗅探能力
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

特别提醒一个从旧版 Clash 迁到 Mihomo 必补的细节：上面每一条 `IP-CIDR` 末尾我都加了 **`no-resolve`**。如果不加，所有前面没命中域名规则的海外网站走到这里时都会停下来触发本地 DNS 解析，不仅拖慢首屏打开速度，还容易招来本地 DNS 污染。

### 1.5 千万别照搬 CFW 老式 DNS：升级为 Mihomo 现代分层 DNS

很多老用户在 CFW 的 Mixin 里珍藏过一大段 `dns:` 配置，里面写满了老版 Clash 时代的 `fallback-filter`、`geoip-code: CN` 和一堆明文 UDP 8.8.8.8。**千万别把那套旧 DNS 原样粘进 Clash Verge Rev！** Mihomo 的 DNS 引擎早就进化出了更干净、更防泄漏的分层模型：把“解析加密 DNS 自身域名的纯 IP（`default-nameserver`）”、“解析机场节点域名的国内加密 DNS（`proxy-server-nameserver`）”、“解析国内直连域名的国内加密 DNS（`direct-nameserver`）”和“解析海外代理域名的海外加密 DNS（`nameserver` + `respect-rules: true`）”彻底分开，互不串台。

如果你搬家后觉得开着 TUN 国内图片加载变慢，直接把下面这段现代分层 DNS 叠进 Merge 里即可：

```yaml
dns:
  enable: true
  ipv6: false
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
```

这样配完后，命中 `DIRECT` 的淘宝、B 站全走你家附近的国内运营商 CDN，延迟和没开代理一模一样；命中代理规则的海外站点全走远端加密解析，彻底告别本地宽带 DNS 污染。

### 2. CFW Parsers → Verge 全局扩展脚本（Script）

以前很多进阶玩家喜欢在 CFW 的 `Parsers` 里按订阅 URL 写 YAML 正则，去过滤广告节点或者给不同机场分别加规则。到了 Clash Verge Rev 里，**全局扩展脚本（Script）**直接让你用标准 JavaScript 改写整个 `config` 对象，还贴心地把当前激活的订阅名通过第二个参数 `profileName` 传给你，逻辑比旧版 Parsers 清爽十倍。

下面这段模板你可以直接贴进“全局扩展脚本”里用，它一次性替你干完四件事：强制锁死安全边界、自动洗掉机场夹带的“剩余流量/到期提醒”垃圾节点、补全 `fake-ip-filter` 消灭 Win11 任务栏小地球假断网、并且演示了如何按订阅名称做差异化处理（替代旧 Parsers 的 `reg` 匹配）：

```javascript
function main(config, profileName) {
  // 1. 安全兜底：防止任何远程订阅擅自打开局域网共享
  config["allow-lan"] = false;

  // 2. 自动清洗机场里夹带的提示信息伪节点（并同步清理策略组引用）
  const junkRegex = /剩余|套餐|到期|重置|官网|流量|expire|traffic/i;
  if (Array.isArray(config.proxies)) {
    const removed = new Set();
    config.proxies = config.proxies.filter((p) => {
      if (p && junkRegex.test(p.name)) {
        removed.add(p.name);
        return false;
      }
      return true;
    });
    if (Array.isArray(config["proxy-groups"]) && removed.size > 0) {
      config["proxy-groups"].forEach((g) => {
        if (Array.isArray(g.proxies)) {
          g.proxies = g.proxies.filter((n) => !removed.has(n));
        }
      });
    }
  }

  // 3. 替代旧版 CFW Parsers 的按订阅差异化处理
  if (profileName && profileName.includes("主力机场")) {
    const extraRules = ["DOMAIN-SUFFIX,openai.com,节点选择"];
    config.rules = [...extraRules, ...(config.rules || [])];
  }

  // 4. 补全 fake-ip-filter，根治开启 TUN 后的任务栏“小地球假断网”
  if (config.dns) {
    const bypass = [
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
    config.dns["fake-ip-filter"] = Array.from(new Set([...current, ...bypass]));
  }

  return config;
}
```

保存后如果脚本里有拼写手误，右键全局扩展脚本点 **“查看脚本输出（Console）”** 就能直接看到精确到行号的报错提示。

如果你以前在 CFW 的 Parsers 里习惯给不同的机场分别写死不同的预处理规则，在 Clash Verge Rev 里还有一种更干净的玩法：不用全挤在全局脚本里写一堆 `if (profileName ...)`，而是直接**右键某一张单独的订阅卡片**，给它单独绑定专属的“扩展配置”或“扩展脚本”。比如主力机场只套用极简内网直连，测试用的备用机场专门套一套清洗垃圾节点的脚本，彼此完全隔离。

顺手再送你一段搬家后最爽的进阶小技巧——以前在 CFW 里日常挂香港节点刷网页，一开 ChatGPT、Claude 或 Gemini 就弹地区不支持，每次都要手动去切美国或日本节点，用完还得切回香港。现在直接把下面这十几行放进 Verge 的全局扩展脚本里，它会自动把订阅里的日本、美国、新加坡节点捞出来动态建一个 `AI 专用` 组，并把常见 AI 域名置顶指过去：

```javascript
function attachAIGroup(config) {
  if (!Array.isArray(config.proxies) || !Array.isArray(config["proxy-groups"])) return config;
  const aiNodes = config.proxies
    .filter((p) => p && /日本|JP|美国|US|新加坡|SG|台湾|TW/i.test(p.name))
    .filter((p) => !/香港|HK|剩余|到期|官网/i.test(p.name))
    .map((p) => p.name);
  if (aiNodes.length > 0 && !config["proxy-groups"].some((g) => g.name === "AI 专用")) {
    config["proxy-groups"].unshift({ name: "AI 专用", type: "select", proxies: aiNodes });
    const aiRules = [
      "DOMAIN-SUFFIX,openai.com,AI 专用",
      "DOMAIN-SUFFIX,chatgpt.com,AI 专用",
      "DOMAIN-SUFFIX,anthropic.com,AI 专用",
      "DOMAIN-SUFFIX,claude.ai,AI 专用",
      "DOMAIN-SUFFIX,gemini.google.com,AI 专用"
    ];
    config.rules = [...aiRules, ...(config.rules || [])];
  }
  return config;
}
```

在 `main(config, profileName)` 返回前调用一句 `config = attachAIGroup(config);`，以后主策略组随便切香港还是直连，AI 工具永远稳稳走它自己的干净地区出口，这种自动化体验是老版 CFW 想都不敢想的。

### 3. 顺手升级两个好习惯：本地合并多机场 + 科学选策略组

CFW 年代，手里有两家机场想合在一起用，很多人不得不把带着个人 Token 的订阅链接交给网上的免费“在线订阅转换站”，其实安全风险不小。迁到 Clash Verge Rev 后，Mihomo 原生支持 `proxy-providers`，你在“订阅”页点右上角新建一个 **Local（本地配置）**，直接把两家机场的 HTTPS 链接写进 `proxy-providers` 里让本机按天自动拉取，再配上 MetaCubeX 官方的 **MRS 二进制规则集**（`private.mrs`、`cn.mrs`），既不把订阅链接泄露给任何第三方网站，又能实现主力挂了自动切备用的无缝容灾。

同时，顺手改掉 CFW 时代留下的两个老习惯：
- **别无脑挂短间隔的 `url-test` 自动测速组**：看流媒体、登银行、用 ChatGPT/Claude/Gemini 或连服务器 SSH 时，务必在 `select` 手动组里挑一个干净地区（比如日本、美国、新加坡）的节点定死，或者用 `fallback` 故障转移组。`url-test` 只要碰到晚高峰几十毫秒的正常波动就会把你来回切地区，轻则 SSH 断线，重则直接触发目标平台异地风控锁账号；至于 `load-balance`（负载均衡），日常上网更是千万别碰。
- **选节点前瞄一眼倍率标签**：很多机场为了区分普通线路和昂贵专线，会在节点名里标 `x2`、`x3`、`x5`。搬家完第一次选节点时记得看一眼，下大文件、看 4K 视频千万别手滑挂在高倍率节点上，否则一晚上就能把一个月的流量配额烧干净。

想更深入玩转 Mihomo 的 MRS 二进制规则集、分层 DNS 和链式代理，搬完家之后强烈建议顺手读一下 [Clash Meta 使用教程](/guides/clash-meta-tutorial/)。

## 六、系统代理 vs 服务模式 TUN 深度对比，以及迁后全场景扫尾

很多老用户在 CFW 时代用习惯了系统代理，换到 Clash Verge Rev 后拿不准到底该开“系统代理”还是上“服务模式 + TUN”。其实把两者的边界划清楚，日常用起来无比顺滑：

- **系统代理**：只改 Windows 注册表，让 Edge/Chrome 这类认系统代理的软件把请求发给本地端口。不需要管理员权限，跟公司内网 AnyConnect/EasyConnect VPN、校园网客户端天生井水不犯河水；缺点是终端命令行、WSL2、Docker、UWP 微软商店和游戏客户端根本不搭理它。
- **服务模式 + TUN 虚拟网卡**：在“设置 → 系统设置 → 服务模式”点右侧盾牌安装 `clash_verge_service`（过一次 UAC 授权变绿），之后再也不用右键管理员启动，直接拨开 **TUN 模式** 开关，WinTUN 虚拟网卡就会在三层透明接管整台电脑的 TCP/UDP 流量。**切记：一旦开启 TUN 模式，请把上面的“系统代理”关掉**，别让浏览器白白走双重代理。点开 TUN 设置齿轮，协议栈（Stack）首选 `Mixed`（不稳换 `gVisor`），`Auto Route` 和 `Auto Detect Interface` 保持开启，`DNS Hijack` 保留 `any:53`，遇到公司内网或局域网打印机失联时按需关掉 `Strict Route` 即可。

把两种模式的核心差异摆在一张表里，以后不管在家里还是公司，一秒就知道该拨哪个开关：

| 对比维度 | 系统代理模式（System Proxy） | 服务模式 + TUN 虚拟网卡 |
| :--- | :--- | :--- |
| **接管层级** | 应用层（改 Windows 注册表代理项） | 网络三层（WinTUN 虚拟网卡接管 IP 包） |
| **管理员权限需求** | 完全不需要，公司受限域控电脑也能用 | 安装服务模式时需一次 UAC 授权，此后免提权 |
| **浏览器与桌面软件** | 完美支持（Edge / Chrome / Telegram 等） | 完美支持（开启后务必关掉系统代理防双层转发） |
| **终端 / Git / WSL2 / UWP** | 原生不走代理，需逐个手配环境变量或解回环 | 全自动透明分流，几乎零配置 |
| **UDP 与游戏 / Discord 语音** | 不支持 | 完整支持（需配合支持 UDP 转发的机场节点） |
| **与企业 VPN / 加速器共存** | 极佳，互不干扰网卡路由 | 容易抢夺默认网关，共存时需关 TUN 或排路由 |

搬家后，顺手花三分钟把你电脑里这四个容易卡在“CFW 历史遗留 `7890` 端口”的场景全盘扫一遍：

### 1. 终端命令行（PowerShell / Git / npm / pip）

这是老 CFW 用户迁移后最常喊“浏览器通了但命令行全挂”的重灾区。原因八成是你当年给 Git 或 npm 写死了 `127.0.0.1:7890`。先打开 PowerShell 查一遍历史残留：

```powershell
git config --global --get-regexp proxy
npm config get proxy
npm config get https-proxy
```

- **如果你决定全面拥抱 TUN 模式**：直接把上面查出来的旧代理配置全清掉（`git config --global --unset http.proxy`、`git config --global --unset https.proxy`、`npm config delete proxy`、`npm config delete https-proxy`），从此所有终端命令透明享受 Mihomo 规则分流，国内镜像直连、GitHub 走代理，爽到飞起。
- **如果公司电脑必须和企业 VPN 共存、只能开系统代理**：要么把 Verge 端口改回 `7890`，要么把 Git 单域名代理更新成新端口 `7897`：
```powershell
git config --global http.https://github.com.proxy http://127.0.0.1:7897
```
临时在 PowerShell 里跑一次 `curl` 或 `pip` 也可以只在当前窗口注入 `$env:HTTPS_PROXY = "http://127.0.0.1:7897"`，关窗即消，不留后患。

再顺手查一遍 **Python（pip / Conda）、VS Code / Cursor 与 JetBrains IDE**：
- 如果你以前在 `%APPDATA%\pip\pip.ini` 或用户目录下的 `.condarc` 里写死过 `proxy = http://127.0.0.1:7890`，换完端口或改用 TUN 后一定要同步删掉或改端口，不然装个依赖包半天不动最后直接报错；
- VS Code 和 Cursor 打开设置搜 `http.proxy`，以前手动填过 `127.0.0.1:7890` 的建议直接清空，让它自动读取系统环境（或者透明走 TUN）；
- JetBrains 全家桶（IDEA、PyCharm、WebStorm）去 `Settings → Appearance & Behavior → System Settings → HTTP Proxy`，开 TUN 时选 `No proxy`，仅用系统代理时选 `Auto-detect proxy settings`；
- 浏览器里装了 **SwitchyOmega / ZeroOmega** 的老玩家最容易忘这茬：以前建的 Clash 情景模式里端口写着 `7890`，搬到 Verge 后如果不改端口就会全网报 `ERR_CONNECTION_REFUSED`。如果你已经切到 TUN 模式，直接把 SwitchyOmega 切回“直接连接”甚至停用它反而最干净。

### 2. WSL2 与 Docker Desktop

CFW 年代用 WSL2 是件极其折磨人的事：每次启动都要脚本抓宿主机 IP、在 CFW 里开高危的 `Allow LAN`，还得给 Windows 防火墙开洞。现在只要你是 **Windows 11（22H2 及以上）**，直接在 `C:\Users\<用户名>\.wslconfig` 写入：

```ini
[wsl2]
networkingMode=mirrored
dnsTunneling=true
autoProxy=true
```

执行 `wsl --shutdown` 重启 WSL2 后，Linux 子系统和宿主机直接共用网卡与 `127.0.0.1` 回环，不管开 TUN 还是系统代理全自动打通，**彻底告别开 `Allow LAN` 的安全隐患**。老版 Windows 10 不支持镜像模式的话，优先在宿主机开 Verge 的 TUN 模式让 WSL2 流量自然走虚拟网卡即可。

Docker Desktop 用户记得顺手去 `Settings → Resources → Proxies` 看一眼，如果你以前在里面填过 `http://127.0.0.1:7890`，把它改成当前的 `7897`（或者在开 TUN 模式下直接关闭手动代理）。

### 3. UWP 微软商店、Xbox 与 OneDrive

以前在 CFW 里每次装完新 UWP 应用还得去点一次 `UWP Loopback` 解除回环限制。迁移到 Clash Verge Rev 后，只要开着 TUN 模式，微软商店、Xbox、OneDrive 全都是开机即通；如果你只开系统代理，Verge 的“设置 → 系统设置”里同样内置了“UWP 工具”，勾上放行即可。

### 4. Steam、Discord 与 PC 游戏

玩联机游戏、挂 Discord 语音时，打开 Verge 的 TUN 模式并选一个支持 UDP 转发的节点。像前面 Merge 模板里写的，务必保留 `steamcontent.com` 和 `dl.steam.clngaa.com` 置顶 `DIRECT`，避免下个大型游戏更新把机场流量一扫而空；如果你同时使用网易 UU、雷神等商业游戏加速器，打游戏前先关掉 Verge 的 TUN 开关，避免两张虚拟网卡抢路由丢包；打国服游戏遇反作弊抽风，把游戏 `.exe` 加进 `PROCESS-NAME,...,DIRECT` 或临时切直连最稳妥。

### 5. 找回 CFW 的顺手操作手感：托盘习惯、快捷键与私有备份

搬完家头两天如果觉得界面操作还不趁手，进 Clash Verge Rev 的 **“设置 → Verge 设置”** 把这四项调成和老习惯一致：
- **静默启动（Silent Start）+ 开机自启**：同时勾上，开机直接缩在右下角托盘里默默干活，绝不弹大窗口挡脸；
- **关闭窗口时最小化到托盘**：保持开启，顺手点右上角叉号不会误杀代理；
- **全局快捷键**：给“开关系统代理”和“切换规则/直连模式”绑上顺手的组合键，偶尔网银付款或者测试本地网络一键直连；
- **本地导出或私有 WebDAV 备份**：在“设置 → 备份设置”里，大改完 Merge 和 Script 后顺手导一份 zip 压缩包存自己网盘，或者绑定个人私有的坚果云 / 自建 NAS WebDAV（**千万别用网上免费的公共 WebDAV 账号**，备份包里明文装着你的机场订阅链接）。以后重装系统或者换新笔记本，装完 Verge 一键导入备份，十秒钟原样复活，再也不用重头折腾一遍。

## 七、迁移后常见报错逐条排查（老用户高频症状速查）

刚从 CFW 换过来那两天，真遇到连不上别急着回头找旧安装包，对照下面这张表逐条排查，绝大多数三分钟就能原地修好：

| 迁移后遇到的真实症状 | 背后大概率的原因 | 怎么一步步查、怎么修 |
| :--- | :--- | :--- |
| **点开 Verge 的 TUN 开关，过两秒自动弹回关闭** | 卸载 CFW 前忘了先卸它的 `clash-core-service`，或者还没安装 Verge 自带的服务模式 | 管理员 PowerShell 跑 `Get-Service | Where-Object { $_.Name -like "*clash*" }` 清掉旧服务，再去 Verge 设置里安装并激活绿色盾牌的服务模式 |
| **浏览器全部网页报错 `ERR_CONNECTION_REFUSED`** | 1. 浏览器里 SwitchyOmega 等插件仍指向旧端口 `7890`；2. CFW 卸载时残留了注册表系统代理 | 开着代理时检查 SwitchyOmega 端口（或开 TUN 时直接把扩展切“直接连接”）；没开代理时去 Windows 网络设置手动关掉系统代理 |
| **浏览器能上网，但 `git clone` / `npm install` 报连接拒绝** | 以前给 Git、npm 或系统环境变量硬编码了 `127.0.0.1:7890` | 查 `.gitconfig`、`.npmrc` 和系统环境变量，开 TUN 时全部删掉，仅用系统代理时把端口同步改成 `7897`（或将 Verge 端口改回 `7890`） |
| **订阅导进来了，但新协议节点没出现或节点少了一半** | 机场后端按 UA 识别客户端，误判成老版 Clash 隐藏了新协议节点 | 右键订阅卡片“编辑信息”，把 `User-Agent` 改为 `clash.meta` 或 `mihomo` 后点刷新；或去机场后台复制最新的 Mihomo 专用订阅链接 |
| **能正常上网，但任务栏右下角变成“小地球”，微软商店报断网** | 开启 TUN 和 Fake-IP 后，微软联网探测域名拿到假 IP 导致误判 | 把 `+.msftconnecttest.com` 和 `+.msftncsi.com` 加进全局扩展脚本的 `fake-ip-filter` 中重载内核 |
| **装完刚用十分钟突然全红超时，日志报找不到核心** | Windows Defender / 火绒 / 360 把 `verge-mihomo.exe` 当可疑程序隔离了 | 去安全中心保护历史记录还原，把 Verge 安装目录和 `%APPDATA%\io.github.clash-verge-rev.clash-verge-rev` 加入排除项 |
| **一开 Verge，公司内网 OA、NAS、打印机或企业 VPN 就掉线** | TUN 虚拟网卡和企业 VPN 抢默认路由，或 `Strict Route` 截住了局域网段 | 与企业 VPN 共存时关掉 TUN 改用系统代理，把内网域名加进代理绕过列表；仅用局域网设备时在 Merge 顶头加私网直连并按需关闭 `Strict Route` |
| **笔记本合盖休眠再打开，或者切了 Wi-Fi 后网页全卡死** | 休眠导致旧连接句柄僵死，或 TUN 未勾选 `Auto Detect Interface` | 确认 TUN 设置里已勾 `Auto Detect Interface`；休眠醒来后托盘右键点一次“重启内核”或开关一次 TUN 即可恢复 |
| **照抄完老 Mixin/Parsers 保存后节点全灰、内核报错** | Merge 的 YAML 混入了 Tab 键或中文标点，或者 JS 脚本语法有错 | 右键全局扩展脚本点“查看脚本输出”看具体报错行；或先临时右键禁用覆写确认立刻恢复，再逐行修正 |
| **老版 Windows 10 双击 Verge 图标后窗口全白或闪退** | 精简版 Win10 缺少系统级 WebView2 运行时，或便携版解压到了无写权限目录 | 去微软官网补装 Microsoft Edge WebView2 Runtime；便携版移至 `D:\Tools\ClashVerge` 这类无中文可写目录 |

如果照表排查完依然全网不通，别像以前用 CFW 那样把几十个节点挨个乱点一遍，用 Verge 自带的两块监控面板加浏览器 F12，三十秒就能抓出真凶：
1. **先用命令行测内核通不通**：PowerShell 敲 `curl.exe -I -x http://127.0.0.1:7897 https://www.gstatic.com/generate_204`（如果你把端口改回了 `7890` 就换 `7890`）。只要秒回 `204 No Content`，说明 Clash Verge Rev 和当前节点完全健康，问题百分百出在浏览器扩展冲突、系统代理残留或者程序硬编码了旧端口。
2. **盯紧左侧“连接（Connections）”和“日志（Logs）”面板**：在“连接”顶部的搜索框敲进打不开的域名或进程名，看 **Rule（命中规则）** 列是不是意外落进了 `DIRECT` 或 `REJECT`，看 **Chains（实际出口链）** 列是不是卡在某个失联节点上；把“日志”级别临时切到 `info` 复现一次报错，红黄字会把 `x509` 系统时间不对、`bind` 端口冲突或规则语法错写得明明白白。
3. **配合浏览器 F12 的 Network → Timing**：如果网页不是彻底打不开而是转圈十秒才出字，看时间线到底耗在 `DNS Lookup`（查分层 DNS 与 `fake-ip`）、`SSL/TLS`（节点限速或 QUIC UDP 丢包）还是 `Content Download`（出口晚高峰带宽挤爆，换人少节点）。

更系统化的网络底层排查流程，还可以配合 [机场连接失败排查指南](/guides/airport-connection-failure-troubleshooting/) 逐层核验。

## 八、老旧受限环境的替代路线与迁移收尾安全清单

确实有极少数特殊场景——比如公司老旧的 Windows 7 离线工控机、彻底精简掉组件且不让装 WebView2 的旧系统——实在跑不起来 Clash Verge Rev。即便如此，**也千万别去网上找来历不明的 CFW 历史包或“复活版”**，下面三条开源路线安全得多：

- **V2RayN（多内核模式）**：传统原生 .NET 桌面界面，完全不依赖 WebView2，同时支持调度 Xray-core、sing-box 和 Mihomo 内核，节点批量测速、筛选和管理极顺手。详细用法看 [V2RayN 机场使用教程](/guides/v2rayn-airport-tutorial/)。
- **FlClash（Flutter 桌面端）**：同样内置 Mihomo 内核，不依赖系统 WebView2，界面轻量且和手机端体验高度统一，对老旧 Windows 的兼容性很友好。
- **纯命令行 Mihomo 内核 + 本地 Web 面板**：直接从 `MetaCubeX/mihomo` 官方仓库下载单文件核心，配好 `config.yaml` 里仅绑定 `127.0.0.1` 的 `external-controller` 和 `secret` 密码，用浏览器开本地面板切节点，连桌面外壳都省了，安全暴露面降到最低。

把这几条迁移替代路线的适用边界放一张表里，按你手里这台电脑的真实条件对号入座就行：

| 你的电脑环境与使用习惯 | 最省心的替代方案 | 为什么这么选 / 注意事项 |
| :--- | :--- | :--- |
| **主流 Win10/Win11 日常主力机、习惯 CFW 策略组与规则托管** | **Clash Verge Rev** | 生态最成熟，Merge/Script 完美平替 Mixin/Parsers，服务模式 TUN 免提权最顺手 |
| **手头多是裸 V2Ray 链接、自建节点多、常做批量测速筛选** | **V2RayN（多内核版）** | 原生 .NET 不吃 WebView2，同时调度 Xray/sing-box/Mihomo，节点运维效率极高 |
| **精简老系统装不上 WebView2，但仍想用 Mihomo 规则体系** | **FlClash（Flutter 桌面端）** | 界面轻巧且自带渲染引擎不依赖 WebView2，跨 Windows/Android 体验高度统一 |
| **Windows Server、老旧工控机或极度追求零界面开销** | **纯命令行 Mihomo + Web 面板** | 单文件裸跑内存极低，但务必把控制端口锁死 `127.0.0.1` 并配置高强度 `secret` |

再补一句给 **公司域控电脑（没有管理员权限）** 的朋友：如果公司 IT 把普通账号的 UAC 提权彻底锁死了，装完 Clash Verge Rev 后点“安装服务模式”一定会失败。别硬折腾，也别去网上找什么提权野路子——直接用 Clash Verge Rev 的**绿色便携版**解压到 `D:\Tools\ClashVerge`（普通用户完全可写），只开**系统代理模式**（顺手把公司内网域名加进系统代理绕过列表），再按前面第六节教的办法给 Git 配单域名代理、给 PowerShell 按窗口临时设环境变量，日常写代码、查文档、刷网页照样丝滑无比，还绝对不碰公司内网 VPN 的路由表。

确认 Clash Verge Rev 已经稳稳跑了两天、所有新旧协议节点和日常软件都畅通无阻后，花一分钟做完这四项收尾清理，这次迁移就算圆满落幕：

1. **把硬盘里老 CFW 的残骸清干净**：删掉下载文件夹里陈年的 CFW 安装包、绿色版压缩包和第三方 `app.asar` 汉化补丁，再把 `%USERPROFILE%\.config\clash` 里确认不再需要的旧缓存目录清掉，防止哪天手滑点开旧版本。
2. **最后核一眼安全边界**：确认新客户端的 `Allow LAN` 保持关闭，外部控制接口只听本机 `127.0.0.1`，顺手在“设置 → 备份设置”里导出一份本地 zip 备份（或绑自己的私有 WebDAV）存好。
3. **养成“升级前先退软件”的习惯**：以后 Clash Verge Rev 出新版要覆盖升级时，先右键托盘点退出再装新包；如果大版本升级完发现服务模式版本对不上，进设置里把服务模式卸载重装一次，十秒满血复活。
4. **绝不双开多个代理工具**：电脑上留一款主力客户端就够了，别一边开着 Clash Verge Rev 一边又把 V2RayN 或旧代理挂着，两个程序抢系统代理和 WinTUN 虚拟网卡只会制造无穷无尽的玄学断网。
