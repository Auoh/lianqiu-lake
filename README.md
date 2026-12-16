# Lakebound · 练秋湖

![清晨俯瞰练秋湖园区，双拱桥横跨水面，沿岸是步道和办公楼](docs/lianqiu-aerial.jpg)

Lakebound 是一款在桌面浏览器里运行的三维探索游戏，场景取材于上海的华为练秋湖研发中心（Huawei Lianqiu Lake R&D Center）。从双拱桥出发，搭红色小火车去江南水镇，沿着水巷散步，或是在码头登上木舟，自己划到湖心。

| 小火车过河 | 江南水镇 | 雨夜试驾 |
| :---: | :---: | :---: |
| <img src="docs/lianqiu-train.jpg" width="300" alt="红色小火车沿高架轨道驶过水面"> | <img src="docs/lianqiu-waiting.jpg" width="300" alt="玩家站在垂柳下，望向水巷上的石拱桥"> | <img src="docs/s9t-rain.gif" width="300" alt="仙踪绿享界 S9T 驶过雨中的双拱桥，尾灯映在桥面上"> |

以上画面均取自游戏内的三维场景。本项目为独立创作，与华为没有官方隶属关系。建筑、道路、车辆、交互及技术演示均经过游戏化处理，不能用于实地导航或推断真实场所的内部布局。

## 在本机运行

需要 Python 3.9 以上版本和支持 WebGL 2 的桌面浏览器。游戏源码和运行所需的模型已随仓库提供，构建不需要安装第三方 Python 包。

```sh
python -B build.py
python -B start.py --play
```

在 Linux 和 macOS 上可将 `python` 换成 `python3`。启动脚本默认监听本机回环地址，具体端口以终端为准。也可以在构建后用 Chrome 或 Edge 打开根目录生成的 `Play.html`。存档保存在当前浏览器，切换端口或打开方式可能使用不同的存档。

## 在手机上运行

构建产物支持三种触达方式：

1. **手机浏览器（局域网，零改动）**：在电脑上构建并让服务监听局域网地址，手机连同一 Wi-Fi 访问。

   ```sh
   python -B build.py
   python -B site/serve.py --host 0.0.0.0 --port 8787
   ```

   终端会打印 `http://<电脑局域网 IP>:8787/`。游戏已针对触屏适配：左下角虚拟摇杆、右下角奔跑/跳跃/回正按钮、右侧「蛛丝摆荡」按钮；首次点按页面会尝试进入全屏。建议横屏使用。该方式为纯 HTTP，不支持 Service Worker 离线缓存。

2. **PWA（可安装，支持离线）**：`build.py` 现在会生成 `manifest.webmanifest`、`sw.js` 和 PWA 图标，并注入到 `site/public/index.html`。通过 HTTPS（例如反向代理并配置 TLS 证书）访问后，Android Chrome 会出现「安装应用」，iOS Safari 可在分享菜单选择「添加到主屏幕」。Service Worker 首次加载时会预缓存核心脚本与模型（不含影片大文件），断网后仍可游玩；新构建会自动按内容哈希更新缓存版本。
   - 局域网 HTTP 下浏览器不提供 Service Worker 权限，因此手机浏览器直连时离线能力不生效，属正常现象。

3. **Android 安装包**：`mobile/` 下是已生成的 Capacitor 9.2.0 安卓壳（横屏 + 沉浸式全屏），直接打包 `site/public`。构建需要 JDK 21 与 Android SDK（compileSdk 37），步骤见 [mobile/README.md](mobile/README.md)。当前开发机缺少这些工具，尚未产出 APK。

外网访问可直接使用仓库自带的 GitHub Pages 自动部署工作流（`.github/workflows/pages.yml`，纯静态托管，PWA 随 HTTPS 生效）；需要联机房间时使用 Cloudflare Tunnel 或 VPS + Caddy 反代 `site/serve.py`。完整步骤与配置见 [deploy/README.md](deploy/README.md)。

## 试玩路线

| 操作 | 用法 |
| --- | --- |
| WASD、鼠标 | 移动、调整视角 |
| J | 打开任务、展台、风景和挑战，建议先体验新员工报到 |
| E | 使用附近设施，进入展台，或在码头抛竿 |
| F | 在木舟码头登船 |
| X、空格 | 完成两项不同任务后按 X 起跳，按住空格连续挂楼，松手抛出 |
| F9 | 开始或停止本机录屏，右上角可选时长 |
| 网址参数 | `?tour=jiangnan` 前往水镇，`?tour=boat` 前往码头，`?portrait=classic` 使用原角色 |

## 影片与本地资源

公开仓库保留展台玩法、讲解字幕、播放器和影片清单。影片文件、语音母带、离线制作工程和缓存不随源码分发。没有视频时，片单会引导你前往展台，仍可查看原理和参与互动。

如持有配套媒体包，将 `media.json` 对应的 MP4 放在 `site/public/assets/` 下并重新构建。文件名含内容哈希，构建会校验已有文件。再次构建时请保留这份媒体目录。

## 开发

- `game/build.py` 合并共享作用域的脚本和本地模型。`game/play.js` 负责输入和主循环，`game/trail.js` 管理任务与展台。
- `intranet/` 包含可选内网服务和构建逻辑。根目录入口、`game/dist/` 和 `site/` 由构建生成。
- 在根目录构建后可用 Node.js 运行下列回归测试。它们模拟浏览器逻辑，画面与性能还需要在实际设备上检查。

```sh
node offline-test.cjs
node intranet/client-test.cjs
node game/lake-test.cjs
node game/swing-test.cjs
node game/recording-test.cjs
```

## 素材说明

- Three.js 随项目提供，[MIT 许可](game/LICENSE)。
- 主角使用 MakeHuman 核心资产制作的头部，见[模型来源与 CC0 说明](game/portrait/SOURCES.md)。
- 步态曲线来自 CMU Motion Capture Database，见[动作素材说明](game/motion/README.md)。
- 品牌及产品名称归其权利人所有。车身为项目建模，见[车辆参考](game/sources-car.md)。
