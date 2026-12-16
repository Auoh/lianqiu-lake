# 手机端封装 · Capacitor Android

`mobile/` 是练秋湖假日的 Android 原生壳，使用 Capacitor 9.2.0，直接打包根目录构建出的 `site/public/`（纯前端 WebGL2 游戏，无需改业务代码）。

- 应用 ID：`com.lianqiu.lakebound`
- 应用名：`练秋湖假日`
- 网页目录：`../site/public`
- 横屏锁定：`AndroidManifest.xml` 中 `screenOrientation="sensorLandscape"`
- 沉浸式全屏：`MainActivity.java` 中 `WindowInsetsControllerCompat` 隐藏系统栏，滑动可临时呼出

## 环境要求

| 工具 | 版本 | 说明 |
| --- | --- | --- |
| Node.js | 20+（实测 26.3） | 运行 Capacitor CLI |
| JDK | 21 | 模板使用 Gradle 9.8.2、Android Gradle Plugin 9.4.1 |
| Android SDK | Platform 37 / Build Tools | 模板 `compileSdkVersion = 37`，推荐安装 Android Studio |

本仓库当前开发机只有 Java 8，且未安装 Android SDK，因此已完成工程脚手架、原生配置和资源同步，**尚未在本机编译出 APK**。在满足上表环境的机器上执行下方步骤即可出包。

## 构建 APK

```sh
# 1. 在仓库根目录生成网页资源
python -B build.py

# 2. 安装 Capacitor 依赖并同步网页到 Android 工程
cd mobile
npm install
npm run sync

# 3. 编译 Debug APK（Windows）
npm run build:debug
```

产物位于 `mobile/android/app/build/outputs/apk/debug/app-debug.apk`，可用 `adb install -r <apk>` 安装到已开启 USB 调试的安卓手机。

也可以执行 `npm run open:android` 用 Android Studio 打开工程、连接真机后直接运行；或执行 `npx cap run android`。

## 更新网页

每次修改游戏源码后：

```sh
python -B build.py        # 仓库根目录
cd mobile && npm run sync
```

`android/app/src/main/assets/public`、`capacitor.config.json` 等由 CLI 生成的文件已在 `android/.gitignore` 中忽略。

## 壳内行为说明

- Capacitor 通过 `https://localhost` 提供本地资源，启动时 `boot.js` 检测到原生环境后不会申请全屏/锁屏方向/Service Worker，这些由原生侧负责。
- 游戏 HTML 默认 `data-rooms="off"`，安卓壳内不启用联机房间（相对路径 API 指向本地 WebView）。如需联机，可在 `capacitor.config.json` 配置 `server.url` 指向内网 HTTPS 服务，但这样会失去离线可用性。
- 图标与启动图目前为 Capacitor 默认模板，后续可用 `@capacitor/assets` 从 `site/public/pwa-512.png` 自动生成品牌图标。

## 与 PWA 的关系

- **只想在手机浏览器玩**：不需要本目录，按根目录 README 用 `site/serve.py` 起局域网服务即可。
- **想安装到桌面、离线缓存更新**：使用 PWA（manifest + Service Worker + 图标，已随 `build.py` 生成），需要 HTTPS。
- **想要可安装的 APK / 完全离线**：使用本目录的 Capacitor 工程。
