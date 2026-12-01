# 静态个人主页

一个基于 Markdown 的 GitHub Pages 个人主页：美观、简约、零后台。文章写在 `.md` 文件里，分类就是文件夹，置顶只需一个字段。

## 页面包含

- 首页：头像、姓名、职业、简介、社交链接、擅长编程语言、开源项目、置顶文章、最近更新
- 文章列表：置顶文章优先展示，支持按分类筛选
- 分类页：每个分类独立页面
- 文章页：完整 Markdown 渲染、代码高亮、上一篇/下一篇导航

## 本地预览

```bash
npm install
npm run dev
```

然后打开 <http://localhost:4173>。

只重新生成页面：`npm run build`，产物在 `dist/` 目录。

## 目录结构

```
.
├── config.json              # 个人信息、技能、项目、分类名称
├── content/                 # 文章根目录
│   ├── tech/                # 一个文件夹 = 一个分类
│   │   └── hello-world.md
│   ├── opensource/
│   └── life/
├── scripts/
│   ├── build.js             # 站点生成器
│   ├── serve.js             # 本地预览服务器
│   └── assets/              # 样式、交互脚本、默认头像
├── static/                  # 原样复制到 dist 根目录的文件（如 CNAME）
├── dist/                    # 生成的静态站点（自动生成，无需手动改）
└── .github/workflows/
    └── deploy.yml           # 自动部署
```

## 常用操作

### 新增文章

在对应分类文件夹下新建一个 `.md` 文件即可，文件名就是文章地址。

```markdown
---
title: "文章标题"
date: 2026-11-28
pinned: false
description: "一句话摘要，显示在文章列表和卡片上"
tags: [标签一, 标签二]
---

正文从这里开始，支持标准 Markdown 语法。
```

### 新增分类

在 `content/` 下新建一个文件夹，把文章 `.md` 放进去。重新构建后，分类页和列表筛选会自动出现。

如果想让分类显示中文名称或描述，在 `config.json` 的 `categories` 中添加：

```json
"categories": {
  "mycategory": {
    "name": "我的分类",
    "description": "这个分类是做什么的"
  }
}
```

文件夹名作为地址，建议用英文小写。没有配置映射时，直接显示文件夹名。

### 置顶文章

把文章 front matter 中的 `pinned` 改为 `true`：

```yaml
pinned: true
```

置顶文章会优先显示在首页和文章列表顶部，并带有「置顶」标记。首页最多展示 `settings.pinnedLimit` 篇。

### 修改个人信息

编辑 `config.json`：

- `profile`：头像、姓名、英文名、职业、业余无线电呼号（可选）、简介、所在地、邮箱、社交链接
- `skills`：编程语言与熟练度（进度条百分比）
- `projects`：开源项目名称、描述、链接、Star 数、语言
- `categories`：分类的显示名称和描述
- `settings.pinnedLimit` / `recentLimit`：首页置顶与最近文章数量

头像可以用自己的图片：把图片放进 `scripts/assets/`，然后把 `profile.avatar` 改成 `"assets/你的文件名.png"`；也可以直接填一个完整的 http 链接。

## 部署到 GitHub Pages

1. 新建一个仓库，把项目文件推送上去（默认分支 `main` 或 `master` 均可）。
2. 进入仓库 **Settings → Pages → Build and deployment**，Source 选择 **GitHub Actions**。
3. 推送代码后，`.github/workflows/deploy.yml` 会自动构建并部署。

部署完成后访问 `https://<用户名>.github.io/<仓库名>/`。

如果是用户站点仓库（`<用户名>.github.io`），访问地址就是 `https://<用户名>.github.io/`。

完整部署步骤、自定义域名配置，以及国内 CDN 加速方案（EdgeOne Pages / Cloudflare / 对象存储 + CDN）见 [DEPLOY.md](DEPLOY.md)。

### 自定义域名

在仓库中新建 `static/CNAME` 文件，内容为你的域名；再到域名服务商添加一条指向 `<用户名>.github.io` 的 CNAME 解析记录。`static/` 目录下的所有文件会在构建时原样复制到 `dist/` 根目录。

## 说明

- 依赖：`gray-matter`（解析 front matter）、`marked`（渲染 Markdown）
- 代码高亮使用 highlight.js CDN，离线时仍可正常阅读代码
- 生成的页面全部是纯静态 HTML，任何静态托管平台都能用
