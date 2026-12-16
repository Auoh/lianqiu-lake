# 外网访问与 HTTPS 部署

游戏本体的外网发布方式分两种：

- **只要手机或电脑在外网打开玩**：用静态托管，推荐 GitHub Pages（仓库自带自动部署工作流）。
- **需要联机房间 `/api/room`、`/api/online`**：运行 `site/serve.py`，用 Cloudflare Tunnel 临时暴露，或 VPS + Caddy 提供正式 HTTPS。

静态托管不需要 Python 服务端，构建产物 `site/public/` 内全部是相对路径，放在 `/<仓库名>/` 子路径下也能正常工作；PWA 安装与离线缓存随 HTTPS 自动可用。静态站点没有房间 API，构建时 `index.html` 默认带 `data-rooms="off"`，联机入口会自动隐藏。

## 1. GitHub Pages（推荐，零服务器成本）

仓库里的工作流 `.github/workflows/pages.yml` 会在推送到 `main` 或手动触发时执行：

```
python -B build.py
python -B site/check.py
上传 site/public 到 GitHub Pages
```

当前本地 `origin` 指向 `linqiuu/lianqiu-lake`，如果当前 GitHub 账号只对上游有只读权限，需要先推送到自己账号下的 fork（或自己的新仓库），例如：

```sh
gh repo fork linqiuu/lianqiu-lake --clone=false
git remote add mine https://github.com/<你的用户名>/lianqiu-lake.git
git add .
git commit -m "Add mobile PWA and external deployment"
git push mine main
```

然后在 GitHub 仓库页面打开 **Settings → Pages**，把 **Build and deployment → Source** 设为 **GitHub Actions**。等待 Actions 里的 `Deploy web build to GitHub Pages` 完成，访问：

```text
https://<你的用户名>.github.io/lianqiu-lake/
```

也可以在 **Actions** 页面手动点 **Run workflow** 重新部署。仓库必须为 Public（或使用支持私有 Pages 的套餐）。

## 2. Cloudflare Pages（备选静态托管）

在 Cloudflare Dashboard 的 **Workers & Pages** 中连接你的 GitHub fork：

- Build command: `python -B build.py`
- Build output directory: `site/public`
- 环境变量可设置 `PYTHON_VERSION=3.12`

或者本地构建后直接上传：

```sh
python -B build.py
npx wrangler pages deploy site/public --project-name lianqiu-lake
```

注意 Cloudflare Pages 单文件上限 25 MB；当前本体的静态产物约 14 MB 满足要求，后续加入影片媒体包时应把 MP4 放到对象存储或 Cloudflare R2，不要随静态包上传。静态托管不提供联机房间。

## 3. 需要联机房间：Cloudflare Tunnel（最快）

本机启动带房间 API 的服务：

```sh
python -B build.py
python -B site/serve.py --host 127.0.0.1 --port 8787 --rooms
```

另开终端创建临时 HTTPS 公网地址（需安装 `cloudflared`）：

```sh
cloudflared tunnel --url http://127.0.0.1:8787
```

命令会输出形如 `https://xxxx.trycloudflare.com` 的地址，手机可直接打开，HTTPS 下 PWA 也可安装。临时地址每次重启会变化。需要固定域名时，先按 Cloudflare 文档创建 named tunnel 并绑定自己的域名，再参考 [cloudflared.yml](cloudflared.yml) 运行：

```sh
cloudflared tunnel login
cloudflared tunnel create lakebound
cloudflared tunnel route dns lakebound lake.example.com
cloudflared tunnel --config deploy/cloudflared.yml run
```

把 `cloudflared.yml` 里的 `tunnel` 和 `hostname` 替换成自己的值。

## 4. 需要联机房间：VPS + Caddy（正式稳定）

在 Linux 服务器上构建并运行服务（可用 systemd 守护，参考 [lakebound.service](lakebound.service)）：

```sh
python3 -B build.py
python3 -B site/serve.py --host 127.0.0.1 --port 8787 --rooms
```

安装 Caddy，把自己的域名 A/AAAA 记录指向服务器后，使用 [Caddyfile](Caddyfile)：

```sh
export LAKE_DOMAIN=lake.example.com
caddy validate --config deploy/Caddyfile
sudo -E caddy run --config deploy/Caddyfile
```

Caddy 会自动向 Let's Encrypt 申请并续期证书，并反向代理到本机 `127.0.0.1:8787`。只对外开放 80/443，不要直接暴露 8787。`serve.py` 对 `POST` 的房间接口校验同源，经 HTTPS 反向代理可正常工作。

### Docker 方式

构建产物 `site/` 下已包含 `Dockerfile` 与 `compose.yaml`：

```sh
python3 -B build.py
cd site
BIND_IP=127.0.0.1 ROOMS=1 PORT=8787 docker compose up -d --build
```

容器只监听本机 8787，前面同样用 Caddy 终结 HTTPS 即可。用 `docker compose logs -f` 查看日志，`docker compose down` 停止。

## 5. 部署检查

- `python -B build.py` 会执行构建与 `site/check.py` 校验，产物在 `site/public/`。
- 本地模拟 GitHub Pages 子路径：

  ```sh
  python -B site/serve.py --host 127.0.0.1 --port 8787 --base /lianqiu-lake/
  ```

  访问 `http://127.0.0.1:8787/lianqiu-lake/`，确认页面、`manifest.webmanifest`、`sw.js` 均可加载。
- `serve.py` 的健康检查路径为 `<base>/healthz`（根路径部署为 `/healthz`）。
- 影片文件不在公开仓库中；需要影片时把媒体包 MP4 放到 `site/public/assets/` 后再构建，静态托管的大视频建议改用对象存储/CDN。
