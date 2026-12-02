# 部署与国内加速指南

本项目已自带 GitHub Actions 工作流（`.github/workflows/deploy.yml`），推送代码后会自动构建并部署，无需手动上传文件。

---

## 一、部署到 GitHub Pages

### 1. 选择仓库类型（决定 GitHub 域名）

| 仓库类型 | 仓库名 | 部署后的访问地址 |
| --- | --- | --- |
| 用户站点（推荐） | `<你的用户名>.github.io` | `https://<你的用户名>.github.io/` |
| 项目站点 | 任意名称，如 `homepage` | `https://<你的用户名>.github.io/homepage/` |

个人主页建议用**用户站点仓库**：每个账号只能有一个，域名最短也最好记。

### 2. 创建仓库并推送代码

在 GitHub 网页上新建仓库（建议保持默认分支 `main`），然后在本地项目目录执行：

```bash
git init
git add .
git commit -m "init homepage"
git branch -M main
git remote add origin https://github.com/<你的用户名>/<仓库名>.git
git push -u origin main
```

### 3. 开启 Pages 的 Actions 部署

进入仓库页面：

1. 打开 **Settings → Pages**
2. **Build and deployment → Source** 选择 **GitHub Actions**
3. 保存后进入 **Actions** 标签页，可以看到 `Deploy to GitHub Pages` 工作流正在运行
4. 等它变成绿色对勾，部署完成

以后每次修改文章或配置，只要 `git add . && git commit -m "update" && git push`，都会自动重新部署。

### 4. 访问你的站点

- 用户站点：`https://<你的用户名>.github.io/`
- 项目站点：`https://<你的用户名>.github.io/<仓库名>/`

> 本项目生成的内部链接全部是相对路径，所以两种仓库都无需改代码。

---

## 更新站点（发布最新版本）

不管你用 GitHub Pages、EdgeOne，还是两边都用，更新流程都一样：**改本地文件 → 编译 → 推送 → 平台自动重新部署**。

### 第一步：本地编译预览（可选但建议）

改完 `config.json` 或加了文章后，先在本地生成并确认效果：

```bash
npm run build
npm run dev
```

打开 <http://localhost:4173> 检查没问题，再进行下一步。

### 第二步：提交并推送

在项目根目录执行：

```bash
git add .
git commit -m "update homepage"
git push
```

三条命令的含义：
- `git add .`：把所有改动加入暂存
- `git commit -m "update homepage"`：生成一个版本记录
- `git push`：推送到 GitHub，触发自动部署

> 不需要手动提交 `dist/`——它已被 `.gitignore` 排除，两个平台都会自己重新构建。

### 第三步：等待自动部署

- **GitHub Pages**：仓库 **Actions** 标签页里 `Deploy to GitHub Pages` 跑完变绿就更新了
- **EdgeOne Pages**：项目控制台 **Deployments** 里出现新的构建记录并显示成功

通常几分钟内完成。如果刷新页面还是旧内容，多半是 CDN 缓存，等几分钟或按 Ctrl+F5 强制刷新。

### 只改了文章 / 想快速更新

如果只增删了 `.md` 文章，可以跳过本地预览，直接：

```bash
git add . && git commit -m "new post" && git push
```

推送后两边都会自动重新生成页面，新文章、新分类、置顶设置都会生效。

---

## 二、绑定自定义域名

### 1. 在项目中写入域名

新建 `static/CNAME` 文件（一行，只写域名，不要写 `https://`）：

```
blog.example.com
```

`static/` 目录下的文件会在构建时原样复制到 `dist/` 根目录，GitHub Pages 会自动识别。

### 2. 配置 DNS

在域名服务商的解析页面添加记录：

| 主机记录 | 记录类型 | 记录值 |
| --- | --- | --- |
| `blog`（子域名） | CNAME | `<你的用户名>.github.io` |

如果要绑定根域名（如 `example.com`），CNAME 不适用，改用 4 条 A 记录指向：

```
185.199.108.153
185.199.109.153
185.199.110.153
185.199.111.153
```

### 3. 开启 HTTPS

等待 DNS 生效后，回到 **Settings → Pages**，勾选 **Enforce HTTPS**。GitHub 会自动签发 Let's Encrypt 证书（可能需要几分钟到几小时）。

---

## 三、国内访问加速方案

GitHub Pages 在国内访问速度不稳定，下面是几种常用方案。

### 方案对比

| 方案 | 是否需要备案 | 国内速度 | 成本 | 适合场景 |
| --- | --- | --- | --- | --- |
| EdgeOne Pages 直连 GitHub | 用平台域名不需要 | 快 | 免费额度 | **个人主页首选** |
| GitHub Pages + Cloudflare | 不需要 | 中等、有波动 | 免费 | 不想备案、要自有域名 |
| 对象存储 COS/OSS + CDN | 需要 | 快且稳定 | 少量费用 | 追求长期稳定 |
| 多平台镜像 + 智能 DNS | 视线路而定 | 快 | 免费额度为主 | 进阶玩法 |

### 方案 A：腾讯云 EdgeOne Pages（推荐）

最省事的国内加速方式：直接绑定 GitHub 仓库，代码一推送就自动构建并分发到国内边缘节点。
链路是：**访客 → EdgeOne 国内边缘节点 → 页面内容**，不用自己管服务器。

#### 第一步：用 GitHub 登录

1. 打开 <https://edgeone.ai/pages>
2. 点击 **Sign in / 登录**，选择 **GitHub** 授权登录（这样它能读到你的仓库）
3. 首次使用按提示完成账号绑定即可

#### 第二步：导入仓库

1. 进入 Pages 控制台，点击 **Create / New Project** 或 **Import**
2. 选择代码来源为 **GitHub**，授权访问你的仓库（第一次会让你确认授权范围）
3. 在仓库列表里选中 `AntonSciTech.github.io`（或你自己的仓库名）

> **Project name 不能照抄仓库名**：EdgeOne 要求项目名只能含小写字母、数字和连字符（1–54 位，连字符不能在首尾、不能连续）。`AntonSciTech.github.io` 有大写和点号，会报错。改成 `antonscitech-github-io` 或 `antonscitech-homepage` 即可。这只是平台内部标识，不影响 GitHub 仓库名和最终访问地址。

#### 第三步：填构建配置

导入时会有几个构建选项，按下面填：

| 配置项 | 填写内容 | 说明 |
| --- | --- | --- |
| Build command | `npm run build` | 执行生成器，产出 `dist/` |
| Output directory | `dist` | 部署的就是这个目录 |
| Node.js version | `20` | 项目用的 Node 版本 |
| Root directory | `/`（默认） | 项目就在仓库根目录 |

> 这个项目用的是 GitHub Actions 构建，但 EdgeOne Pages 会**独立再构建一次**——它只关心构建命令和输出目录，和 Actions 互不冲突。两边产物一致。

#### 第四步：部署并拿到域名

1. 点 **Deploy / 部署**，等待首次构建完成（几分钟）
2. 成功后会分配一个 `https://xxx.edgeone.app` 形式的域名
3. 直接用这个域名访问，国内加载速度通常比 github.io 快很多

#### 第五步（可选）：绑定自己的域名

1. 进入项目的 **Custom Domains / 自定义域名**
2. 添加你的域名，比如 `blog.example.com`
3. 按提示到域名服务商处添加解析记录（通常是 CNAME 指向 EdgeOne 给的地址）
4. 等待验证通过，EdgeOne 会自动签发 HTTPS 证书

> **备案提醒**：
> - 只用 `xxx.edgeone.app` 这个平台域名 → **不需要备案**，开箱即用
> - 绑定自己的域名且走中国大陆节点 → 按腾讯云要求需要 **ICP 备案**
> - 如果域名暂时没备案，可以先只用平台域名，或配合方案 B 的 Cloudflare 使用

#### 更新文章后

往 GitHub 仓库推送文章后，EdgeOne Pages 会检测到 push 并自动重新构建部署，不用手动操作。可以在项目的 **Deployments** 里看每次构建记录和日志。

#### 优缺点

- **优点**：国内访问快、免费额度足够个人主页、配置一次长期免维护、和 GitHub 仓库自动同步
- **缺点**：绑定自有域名走国内节点需要备案；平台域名是 `edgeone.app` 后缀，不够个性化

### 方案 B：GitHub Pages + Cloudflare（免备案）

这个方案的链路是：**访客 → Cloudflare 边缘节点（HTTPS + 缓存）→ GitHub Pages（源站）**。
GitHub Pages 负责存页面和自动构建，Cloudflare 负责域名接入、HTTPS 和缓存加速。全程不用备案。

#### 第一步：在 GitHub 侧绑定域名

1. 在项目里新建 `static/CNAME`，内容为你准备使用的域名，例如：

   ```
   blog.example.com
   ```

   （`static/` 下的文件构建时会复制到 `dist/` 根目录，GitHub Pages 会自动识别。）

2. 推送代码，等 Actions 部署完成。

3. 进入仓库 **Settings → Pages → Custom domain**，填入同一个域名 `blog.example.com` 并保存。
   此时 DNS 还没配好，页面可能提示 DNS 检查失败，属于正常现象。

4. 勾选 **Enforce HTTPS**。证书由 GitHub 自动签发，可能需要几分钟到几小时生效。

#### 第二步：把域名接入 Cloudflare

1. 注册并登录 <https://dash.cloudflare.com>。
2. 点击 **Add a site**，输入你的主域名（如 `example.com`），选择 **Free** 免费套餐。
3. Cloudflare 会自动扫描现有的 DNS 记录，确认后进入下一步。
4. 页面会给出两个 Nameserver（形如 `xxx.ns.cloudflare.com`）。
5. 到你的域名注册商后台（阿里云 / 腾讯云 / Namecheap 等），把 NS 服务器改成这两个地址。
6. 回到 Cloudflare 点 **Done, check nameservers**，等待状态变成 **Active**。通常需要几分钟，最长几小时。

> NS 生效前不要急着改其他设置。期间旧 DNS 仍可用，站点不会中断。

#### 第三步：配置 DNS 记录

进入 Cloudflare 的 **DNS → Records**，添加或修改记录：

| 类型 | 名称 | 内容 | 代理状态 |
| --- | --- | --- | --- |
| CNAME | `blog`（或你想用的子域名） | `<你的用户名>.github.io` | **Proxied**（橙色云朵） |

几个关键点：

- **内容只写域名本身**，不要带 `https://`、不要带尾随斜杠，否则会回源失败（表现为 521 / 522 错误）。
- 代理状态必须是**橙色云朵（Proxied）**。灰色（DNS only）意味着不走 Cloudflare 缓存和 HTTPS 加速，等于没加速。
- 如果想用根域名 `example.com` 而不是子域名，Cloudflare 支持在根域名上设 CNAME（叫 CNAME flattening），但 GitHub Pages 的 CNAME 文件也必须写根域名，且 GitHub 对根域名要求 4 条 A 记录，配置更繁琐。
- **推荐做法**：对外用 `www.example.com` 或 `blog.example.com`，然后把根域名 `example.com` 用一条 CNAME 记录指向同一个地址，让 Cloudflare 做跳转或由注册商做 301 跳转。这样最省事。

#### 第四步：调整 SSL 与 HTTPS

1. 进入 **SSL/TLS → Overview**，加密模式选择 **Full (strict)**。
   - 不要用 Flexible：Cloudflare 到 GitHub 之间会走明文 HTTP，GitHub Pages 会返回重定向循环。
   - Full (strict) 会校验 GitHub 的 Let's Encrypt 证书，GitHub Pages 的证书是有效的，可以正常工作。

2. 进入 **SSL/TLS → Edge Certificates**，打开 **Always Use HTTPS**，让 HTTP 请求自动跳到 HTTPS。

3. 同一页面可按需开启 **HSTS**，但一旦开启浏览器会强制 HTTPS 一段时间，确认站点稳定后再开。

#### 第五步：缓存与性能优化

1. **Caching → Configuration**：把 **Caching Level** 设为 **Standard**，Browser TTL 设为 4 小时左右。
2. **Rules → Cache Rules**：为静态资源设置较长缓存，例如：
   - 匹配 `*.css`、`*.js`、`*.svg`、`*.png`、`*.jpg` → Cache eligibility: Eligible for cache，Edge TTL 设为 7 天。
   - HTML 页面缓存时间设短一些（如 5 分钟或不缓存），方便改文章后立即看到更新。
3. **Speed → Optimization**：
   - 开启 **Brotli** 压缩。
   - **Rocket Loader** 建议关闭，它有时会影响第三方脚本。
   - Auto Minify 可开启，但如果构建产物已经压缩过，收益不大。

#### 第六步：验证

1. 浏览器访问你的域名，确认能打开且地址栏是 HTTPS 小锁。
2. 在终端执行 `dig blog.example.com` 或 `nslookup blog.example.com`，确认返回的是 Cloudflare 的 IP（而不是 GitHub 的 185.199.x.x），说明代理生效了。
3. 修改一篇文章并推送，等 Actions 完成后刷新页面，确认内容更新（若被缓存，等待几分钟或强制刷新）。

#### 常见问题

| 现象 | 原因与处理 |
| --- | --- |
| 显示 521 / 522 错误 | Cloudflare 回源失败。检查 CNAME 内容是否写错、GitHub 端是否已完成域名绑定和 HTTPS。 |
| 无限重定向 | SSL 模式用了 Flexible。改成 Full (strict)。 |
| GitHub 一直提示 DNS 检查失败 | NS 还没生效，或 CNAME 被设成了灰云（DNS only）。等 NS 生效并改成橙云。 |
| 改了文章但页面没变 | Cloudflare 缓存了 HTML。调低 HTML 缓存时间，或在 Cloudflare 控制台执行 Purge Everything。 |
| 国内访问时快时慢 | Cloudflare 免费版在国内没有专属节点，不同运营商差异较大。可尝试开启 Argo Smart Routing（付费），或改用方案 A / C。 |

#### 优缺点

- **优点**：完全免费、无需备案、自带 HTTPS、抗攻击能力强、配置一次后长期免维护。
- **缺点**：国内速度取决于 Cloudflare 的节点质量和运营商线路，跨网访问波动明显；不适合对访问速度稳定性要求很高的场景。

### 方案 C：对象存储 + CDN（最稳定，需备案）

以腾讯云 COS 为例：

1. 创建存储桶，开启**静态网站托管**，索引文档设为 `index.html`，错误文档设为 `404.html`
2. 安装并配置 `coscli`，同步构建产物：

   ```bash
   coscli sync ./dist cos://<桶名>-<APPID>/ --recursive
   ```

3. 为桶绑定已备案域名，并接入 CDN，开启 HTTPS 与 gzip 压缩
4. 在 `.github/workflows/deploy.yml` 中追加一个同步步骤，密钥存在仓库 **Settings → Secrets and variables → Actions** 中

阿里云 OSS 的流程类似：创建桶 → 静态网站托管 → 绑定域名 + CDN。

### 方案 D：多平台镜像 + 智能 DNS

同时部署到 GitHub Pages 和 EdgeOne Pages，再用 DNSPod / 阿里云云解析做智能线路解析：

- 国内线路 → EdgeOne Pages
- 海外线路 → GitHub Pages

两边内容一致，用户就近访问。适合对可用性要求较高的场景。

---

## 四、推荐组合

| 你的需求 | 推荐做法 |
| --- | --- |
| 免费、省事、国内能快速打开 | EdgeOne Pages 直连 GitHub，用平台域名 |
| 要有自己的域名且不想备案 | GitHub Pages + Cloudflare |
| 要有自己的域名且国内要快 | 备案域名 + EdgeOne Pages（或 COS + CDN） |
| 追求高可用 | GitHub Pages + EdgeOne Pages + 智能 DNS |

---

## 五、一个实际优化：代码高亮资源本地化

页面默认从 `cdnjs.cloudflare.com` 加载 highlight.js，国内访问可能较慢。可以改成本地文件：

```bash
curl -L -o scripts/assets/highlight.min.js \
  https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/highlight.min.js
curl -L -o scripts/assets/github.min.css \
  https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/github.min.css
curl -L -o scripts/assets/github-dark.min.css \
  https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/github-dark.min.css
```

然后把 `scripts/build.js` 中 `layout()` 里的三处 CDN 地址分别改成：

```html
<link rel="stylesheet" href="${esc(L('assets/github.min.css'))}" id="hljs-light">
<link rel="stylesheet" href="${esc(L('assets/github-dark.min.css'))}" id="hljs-dark" disabled>
<script src="${esc(L('assets/highlight.min.js'))}" defer></script>
```

重新执行 `npm run build` 即可。这样整站不依赖任何外部 CDN，国内访问更稳定。
