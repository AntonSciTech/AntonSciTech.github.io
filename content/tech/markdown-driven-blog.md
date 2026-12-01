---
title: "用 Markdown 管理文章的一些实践"
date: 2026-11-12
pinned: false
description: "把内容从平台里解放出来之后，我发现写作反而变简单了。"
tags: [Markdown, 工作流, 写作]
---

把文章存成 Markdown 之后，最大的变化不是技术上的，而是心理上的：写东西不再需要"打开某个网站"，它只是一个文件。

## 内容即文件

每个分类是一个文件夹，每篇文章是一个文件。这种结构的好处是：

1. 用 Git 管理版本，改了什么一目了然
2. 可以用任何编辑器写，本地搜索也很快
3. 发布就是提交代码，没有单独的后台流程

```js
// 读取文章时只需三步
const files = fs.readdirSync(categoryDir);
const parsed = matter(fs.readFileSync(file, 'utf8'));
const html = marked.parse(parsed.content);
```

## front matter 该放什么

我习惯只放必要字段：标题、日期、摘要、是否置顶、标签。字段越少，越不容易出错。

`description` 值得认真写——它会出现在文章列表和分享卡片里，是读者决定点不点进来的关键。

## 关于图片

图片放在 `content/` 同级目录或外部图床都可以。我更倾向本地存放，这样文章搬家时不会丢图。

> 工具应该服务于内容，而不是反过来。

这套流程跑了一段时间，目前没什么想改的。够用，就好。
