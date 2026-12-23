# 部署指南：`harpertrump.top`（腾讯云 Ubuntu + Nginx + PM2）

本站点已预先绑定域名 **`https://harpertrump.top`**（`astro.config.mjs` 的 `site`、Canonical / `hreflang` / OG 标签均已配好）。

> **安全提醒**：因为当前测试服务器上还放着公司的项目，部署时请使用**独立目录 `/var/www/harpertrump`** 和**独立端口 `4321`**，完全不碰现有工作项目和 MySQL。

---

## 第一阶段：域名备案期间（安全并行预览）

此时不需要动 Nginx 的 80 端口，也不会影响公司项目：

### 1. 检查 Node.js 版本（要求 `>= 22.23.4`，推荐 Node 24 LTS）

```bash
node -v
npm install -g pnpm pm2
```

### 2. 上传代码并安装依赖

```bash
sudo mkdir -p /var/www/harpertrump
sudo chown -R ubuntu:ubuntu /var/www/harpertrump
cd /var/www/harpertrump

# 通过 git clone 或 scp 上传本项目代码（排除 node_modules / dist / .env / data）
pnpm install
```

### 3. 配置 `.env`

```bash
cp .env.example .env
nano .env
```

务必把密码和密钥改成强随机值：

```env
PORT=4321
# 备案期间如果想临时用 http://服务器IP:4321 访问预览，先设 0.0.0.0；
# 备案通过配好 Nginx 后改为 127.0.0.1 更安全
HOST=0.0.0.0
DATA_DIR=/var/www/harpertrump/data

ADMIN_PASSWORD=替换成你的强密码
API_TOKEN=替换成一长串随机字符
AUTH_SECRET=替换成另一长串随机字符
# 备案期间 HTTP 临时预览时设为 false；开启 HTTPS 后改为 true
COOKIE_SECURE=false

# 备案通过、小程序创建后再填
WECHAT_APPID=
WECHAT_SECRET=
WECHAT_OWNER_OPENID=
```

### 4. 构建并用 PM2 启动

```bash
pnpm build
pm2 start deploy/ecosystem.config.cjs
pm2 save
pm2 startup
```

检查健康状态：

```bash
curl http://127.0.0.1:4321/api/health
```

*(若要在备案期间用 `http://124.222.88.166:4321` 临时访问，只需在腾讯云安全组放行 `4321` TCP 端口即可；配好 Nginx 后记得把端口关掉、`.env` 的 `HOST` 改回 `127.0.0.1`、`COOKIE_SECURE` 改为 `true`。)*

---

## 第二阶段：备案通过后（`https://harpertrump.top` 直达主页）

### 1. 配置 DNS 解析

在域名控制台添加两条 `A` 记录指向服务器公网 IP：

| 主机记录 | 记录类型 | 记录值 |
| :--- | :--- | :--- |
| `@` | `A` | `124.222.88.166` |
| `www` | `A` | `124.222.88.166` |

### 2. 启用 Nginx 虚拟主机（不干扰其他项目）

本项目已生成好 [deploy/nginx-harpertrump.top.conf](deploy/nginx-harpertrump.top.conf)，它按 `server_name harpertrump.top www.harpertrump.top;` 精准匹配，**不会覆盖或干扰其他工作项目**：

```bash
sudo cp /var/www/harpertrump/deploy/nginx-harpertrump.top.conf /etc/nginx/sites-available/harpertrump.top
sudo ln -s /etc/nginx/sites-available/harpertrump.top /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

### 3. 签发免费 HTTPS 证书

```bash
sudo certbot --nginx -d harpertrump.top -d www.harpertrump.top
```

完成后把 `.env` 更新为 `HOST=127.0.0.1` 和 `COOKIE_SECURE=true`，执行：

```bash
pm2 restart harpertrump-mainpage --update-env
```

现在打开 **`https://harpertrump.top`** 就是你的个人主页，打开 **`https://harpertrump.top/admin`** 就是手机可用写作与拍传后台！

### 4. 接入微信小程序

1. 在微信公众平台 → 开发管理 → 开发设置 → 服务器域名，把 `https://harpertrump.top` 加入 **`request 合法域名`** 与 **`uploadFile 合法域名`**。
2. 填写 `.env` 里的 `WECHAT_APPID`、`WECHAT_SECRET` 和你本人的 `WECHAT_OWNER_OPENID`，重启 PM2。
3. 在 `https://harpertrump.top/admin` 的「小程序接入」标签页一键复制调用示例代码。

---

## 以后如何慢慢往里面补充其他项目？

支持两种模式，非常灵活：

1. **只写项目介绍与复盘**：在 `src/content/projects/zh/`（及 `en/`）新增一个 `.mdx` 文件，自动出现在 `/projects` 列表里，支持与写作文章双向关联。
2. **挂独立可体验的子项目（类似 `linjiejim.com`）**：
   - 新增一条 DNS 解析（如 `demo` → `A` → `124.222.88.166`，或直接配泛解析 `*`）；
   - 参考 `deploy/nginx-harpertrump.top.conf` 底部的注释模板，把 `demo.harpertrump.top` 反代到该子项目的本地端口（如 `5001`）；
   - 在对应项目 MDX 文件里填上 `demoUrl: 'https://demo.harpertrump.top'` 即可一键直达。

---

## 数据备份

```bash
tar -czf harpertrump-backup-$(date +%Y%m%d).tar.gz -C /var/www/harpertrump data/
```
