# Flint 3e + 洛杉矶 VPS 翻墙实验 — 共享交接本

> Muse 与 Claude 共享结论用。谁有新结论、新测试结果，就往下面「结论日志」里追加一条，不要改写历史。
> **这份文件里不放任何密码、私钥。** 密码和私钥只留在用户手里的原版导出文档里，绝不要写进 GitHub。

来源：Claude artifact《Flint 3e + 洛杉矶 VPS 翻墙实验交接文档》（2026-11-30 导出版），已由用户确认是正确版本。
仓库文件：`docs/router-handover.md`（bob338448/credit-card-tracker）
原始链接：https://github.com/bob338448/credit-card-tracker/blob/main/docs/router-handover.md

## 结论日志（最新在最上面）

- 2026-11-30 · Muse：建了这个共享本。路由器 AmneziaWG 仍未解决；最有希望的两条路是（1）查 awg2 密钥/握手、（2）等固件 v4.11.1+ 支持 AWG 3.1。回国后先测 wg1，Xbox 应急先用电脑热点，不要先换协议。
- 2026-11-30 · Claude / 用户：美国测试结论 — 路由器走标准 WireGuard（wg1）通且不卡，Google/YouTube 约 0.2 秒打开；路由器 AmneziaWG 失败（握手成功、下行基本收不到）；手机/电脑 AmneziaWG App 可用。

## 当前状态（截至 2026-11-30，美国测试）

| 项目 | 状态 |
| --- | --- |
| 路由器主 WiFi + 有线 | 走 VPN，标准 WireGuard，出口 IP 144.34.141.109（洛杉矶），测试不卡 |
| 访客 WiFi（Starlink Guest） | 直连，不走 VPN |
| 路由器 AmneziaWG（带混淆） | 失败：握手成功，但下行数据基本收不到（上行约 23 MB、下行约 2 MB） |
| 手机 AmneziaWG App | 可用 |
| 电脑 AmneziaWG（Windows ARM） | 已装、已导入配置；还没在访客 WiFi 下单独测试 |
| 主要风险 | 标准 WireGuard 在国内很可能被识别、封锁或限速 |

最终目标：带回上海（中国电信宽带）后，路由器主 WiFi 走洛杉矶 VPS，Xbox 用美国服务器，能看 YouTube、Netflix、Prime Video；访客 WiFi 直连不走 VPN。用户计划 2026-12-03 回中国。

## 设备与关键参数

**路由器**
- 型号：GL.iNet Flint 3e（GL-BE6500），美版；固件 v4.9.2 release（官方最新正式版；另有 4.11.0 Beta1）
- 管理后台：http://192.168.8.1（中文界面会隐藏 VPN 菜单，要切成 English）；IPv6 已关闭
- VPN 控制台：Tunnel 1：From = Specified Connection Types → LAN（有线 + 主 WiFi），To = All Targets
- 隧道选项：Kill Switch 关（用户要求永久关）；Services from GL.iNet Use VPN 开；IP Masquerading 开；MTU 1280
- 当前 profile：LA-AmneziaWG（名字沿用了，内容已改成标准 WireGuard）
- 备用 profile：LA-AWG2-obfs（AWG 2.0 混淆，端口 47078，测试失败）
- WiFi：主 WiFi Starlink Residential 200Mbps（2.4G）/ Starlink Residential Max（5G）；访客 Starlink Guest（不走 VPN）
- 路由器 WireGuard 公钥：bizjNzVB/KATbSAjvUyzSi39Ps16d5G5h/4e5V4HOVA=

**VPS**
- 服务商：搬瓦工 BandwagonHost，CN2 GIA-E，洛杉矶 DC9，2GB 内存，半年付 $169.99
- 公网 IP：144.34.141.109（ipinfo：ASN AS25820 IT7 Networks，机房 IP）
- 系统：Debian 12，内核 6.1.0-57-amd64
- 管理：KiwiVM 网页后台 → Root shell - basic（长命令会报 Command transmission error，用 nohup 后台 + 日志文件）
- 退款期：30 天，从 2026-11-29 算起，到 **2026-12-29**
- 服务器 WireGuard/AWG 公钥：9kIygFREC+gh11E9dfZ5TUVs7Fj8MkMh+qDk2I9wJxc=（三条通道共用同一个私钥）
- AmneziaWG 版本：内核模块 amneziawg 1.0.0（2026-11 PPA 构建，属 AWG 3.1 代），amneziawg-tools v3.1

**服务器上的三条通道**

| 接口 | 端口/UDP | 子网 | 协议 / 混淆 | 谁在用 | 开机自启 |
| --- | --- | --- | --- | --- | --- |
| wg1 | 51820 | 10.77.77.0/24（路由器 .2） | 标准 WireGuard，无混淆 | 路由器（当前在用） | 是 |
| awg0 | 47077 | 10.66.66.0/24（路由器 .2、手机 .3、备用 .4、电脑 .5） | AWG 内核模块；Jc=3 Jmin=51 Jmax=113 S1=58 S2=33 S3=0 S4=0，H1=129827992 H2=708353146 H3=1130631931 H4=1843433246（固定值） | 手机 App、电脑 App | 是 |
| awg2 | 47078 | 10.88.88.0/24（路由器 .2） | amneziawg-go v0.2.16 用户态（AWG 2.0 代）；S3=8 S4=10，H 为范围值 | 无（路由器测试失败） | 否，重启后消失 |

awg0 的 DNS：服务器上装了 dnsmasq，只监听 10.66.66.1:53，上游 1.1.1.1 / 8.8.8.8。各通道 MTU 1280，服务器 iptables 做了 NAT 和 TCP MSS 限制。

## 排查结论

服务器和线路都正常，故障出在路由器固件 v4.9.2 自带的 AmneziaWG 客户端。同一台服务器、同一条家庭宽带下，手机 App 带混淆能通，路由器用标准 WireGuard 也能通，只有路由器 + AWG 不通。

试过且无效：MTU 1380→1280、dnsmasq / VPN DNS 改 10.66.66.1、开 Services from GL.iNet Use VPN、H1–H4 范围值→固定值且 S3/S4→0。IPv6 本来就是关的。

版本问题：GL.iNet 文档写明，AWG 2.0 需要固件 v4.9.0 及以上，AWG 3.1 需要 v4.11.1 及以上。服务器 PPA 模块属 3.1 代，路由器只到 2.0。但服务器换成 2.0 代的 amneziawg-go 后仍然不通，所以不完全是版本问题。

待确认：LA-AWG2-obfs 这个 profile 是用「Manual Input」文本框建的。路由器可能用了对话框自动生成的密钥，而不是文本里的密钥，导致服务器 peer 公钥不匹配。下次先在服务器跑 `awg show awg2` 看有没有 latest handshake。

## 回国后的测试与下一步

到上海接上电信宽带后，先测路由器这条标准 WireGuard；不行就按下面的顺序换方案。

1. 主 WiFi 设备打开 ipinfo.io（应显示 144.34.141.109）和 YouTube；Xbox 上测 YouTube、Netflix、Prime。
2. 连续用几天，留意会不会突然断、变慢或连不上（标准 WireGuard 在国内容易被识别）。
3. Netflix / Prime 可能识别机房 IP，报代理错误。这是 IP 质量问题，跟混淆无关。

**如果路由器线路被封或变卡：**
- 当天就能用的应急办法：电脑开 AmneziaWG（awg0，带混淆），再开 Windows「移动热点」，Xbox 连这个热点。
- 让路由器带混淆（任选其一）：
  - 等 GL.iNet 出 v4.11.1 以上的正式固件（官方文档说 v4.11.1 起支持 AWG 3.1），升级后把路由器 profile 改连 awg0:47077。
  - 继续查 awg2：先在服务器上看 `awg show awg2` 有没有握手；没握手就是密钥不匹配，把路由器 LA-AWG2-obfs 实际用的公钥加到 /root/awg2.conf 的 peer。
  - 给 WireGuard 套一层伪装（如 udp2raw / wstunnel 把 UDP 伪装成 TCP/WebSocket），路由器需要 SSH 装对应程序。
  - 换协议：VLESS + REALITY 或 Hysteria2，路由器需要装第三方插件（工作量较大）。

**手机、电脑的用法：** 连主 WiFi 时不要开 App（路由器已走 VPN）；连访客 WiFi、在外面、或路由器线路不行时再开。

## 给 AI 的注意事项

- 改任何设置前先告诉用户，得到同意再动手。
- 现在能用的是路由器 → wg1:51820 这条线，测试新方案时保留它作为退路，不要删。
- 路由器只让 LAN（主 WiFi + 有线）走 VPN。不要用「Exclude Specified Devices」模式，它会把访客 WiFi 也拉进 VPN。
- Kill Switch 保持关闭（用户要求）。
- 一打开失败的隧道，主 WiFi 就会断网；让用户测试前先告诉他「不通就去 VPN Dashboard 关掉 Tunnel 1」。
- 访客 WiFi 进不了路由器后台（192.168.8.1），管理路由器要连主 WiFi。
- KiwiVM 网页 shell 不稳：命令写短，耗时任务用 nohup 放后台并写日志；没有 HOME 环境变量（Go 编译要手动设 GOPATH/GOCACHE）。
- 不要用 AmneziaVPN 客户端的「自建 VPN」，它会 SSH 进服务器重装自己的容器，可能覆盖现有配置。
- **不要把密码、私钥写进这个文件。**
