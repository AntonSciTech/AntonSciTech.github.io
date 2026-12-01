---
title: "flownote v1.0：本地优先的笔记工具"
date: 2026-11-25
pinned: true
description: "历时四个月，flownote 终于发布了第一个稳定版本。聊聊它的设计取舍。"
tags: [开源, flownote, 产品设计]
---

flownote 是一个本地优先的 Markdown 笔记工具。今天，它发布了 v1.0。

## 我们想解决什么

市面上优秀的笔记工具很多，但我一直有个不变的需求：**数据必须完全属于我**。

所以 flownote 从第一天起就定下三条原则：

- 所有内容以纯文本存在本地
- 不联网也能完整使用
- 导出不需要任何转换步骤

## 架构上做了哪些取舍

### 不用 Electron

听起来有点反直觉，但最终我们选择了 Tauri。安装包从 80MB 降到 6MB，冷启动时间不到 200ms。

```rust
fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![read_note, write_note])
        .run(tauri::generate_context!())
        .expect("error while running flownote");
}
```

代价是跨平台的一些细节要自己处理，但对一个笔记工具来说，这点成本是值得的。

### 双向链接用索引而非图数据库

早期我们试过把笔记关系存成图结构，后来发现常规的倒排索引就够用了，而且增量更新简单得多。

> 能用一个 Map 解决的问题，不要引入一个数据库。

## 下一步

v1.1 会专注在编辑器体验上：更顺手的块操作、更好的中文输入支持。欢迎在 GitHub 上提 issue。
