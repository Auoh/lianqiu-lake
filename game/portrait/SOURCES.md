# 主角头部的来源与复现

[MakeHuman 官方问答](https://www.makehumancommunity.org/mpfb/faq/build_other_chargen.html)说明基础网格、形变和核心素材采用 CC0。MPFB2 [固定版本许可文件的 C 节](https://github.com/makehumancommunity/mpfb2/blob/0bf1118c5918b60c6f86c7ad7f05fa3cf1012613/LICENSE.md)将资产和程序许可分开列出。[系统素材清单](https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html)逐项列明 CC0。原始 OBJ 和 MHCLO 文件头记录了 2020 年 9 月的 CC0 声明，列出 Data Collection AB、Joel Palmius 和 Jonas Hauquier。可查阅 [CC0 1.0 正文](https://creativecommons.org/publicdomain/zero/1.0/legalcode)。

本项目仅取图形数据。前端运行时代码和导出工具均由项目自行编写。耳夹、服装、手部、步态、交互控制和角色骨架仍来自原游戏。

| 来源 | 实际用途 |
| --- | --- |
| [MPFB2 数据目录](https://github.com/makehumancommunity/mpfb2/tree/0bf1118c5918b60c6f86c7ad7f05fa3cf1012613/src/mpfb/data) | hm08 头部坐标、人脸形状、眼睑闭合、眉毛上提、微笑 |
| [MakeHuman 系统包](https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html) | young_asian_female 头部 UV 区、high-poly 眼球及 brown_eye、eyebrow003、eyelashes01、ponytail01 |
| [逐文件清单](sources.json) | Git 提交、系统素材包原址与原始文件 SHA-256 |

## 日常开发

游戏直接使用已烘焙的 `data.js` 和运行时 `view.js`，无需下载素材、启动 Blender 或额外搭建服务器。发布页面内嵌头部网格及 WebP 贴图，NPC 保留原模型。URL 加 `?portrait=classic` 可以在同一个构建上切回旧主角。

## 可选重制

使用 Blender 5.3.1 与支持 libwebp 的 FFmpeg。在项目根目录运行下列命令。可用 `--ffmpeg`、`--blender` 分别指定可执行文件路径。

```powershell
python -B game/portrait/rebuild.py
```

脚本优先复用 `tmp/portrait` 中的已校验素材。缺少原始文件时会从固定提交的官方仓库和系统包下载，系统包约 268 MiB。校验不通过时停止。输出保存在 `tmp/portrait/data.js`，不会替换游戏文件。对照片确认后才使用新文件。2026 年 12 月 14 日在本机使用已取得的原始文件重做，输出与游戏输入逐字节相同。其他版本的 Blender 减面结果或 FFmpeg 编码结果可能有差别。

`bake.py` 先对基础网格做形变，再按 MHCLO 的顶点对应关系拟合眼、眉、睫、发。Blender 减面时保留 UV 和三组表情位移。剪裁头部并排除口腔之外的辅助网格后，将位置、法线、UV、三角形索引和稀疏位移写入离线数据。前端在同一头部坐标系中加上耳夹和眼中高光。
