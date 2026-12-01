---
title: "gocache：写一个够用的多级缓存库"
date: 2026-10-18
pinned: false
description: "从单机 LRU 到本地 + 远程两级缓存，记录 gocache 的设计演进。"
tags: [Go, 缓存, 开源]
---

gocache 最初只是个项目里的小工具，后来被拆出来开源。这篇文章记录它的设计演进。

## 第一版：一个带锁的 Map

最初的实现非常朴素：

```go
type Cache struct {
    mu sync.RWMutex
    data map[string]entry
}

func (c *Cache) Get(key string) (interface{}, bool) {
    c.mu.RLock()
    defer c.mu.RUnlock()
    e, ok := c.data[key]
    return e.value, ok
}
```

能用，但高并发下锁竞争明显。

## 第二版：分片

把 key 哈希到多个分片，每个分片独立加锁。改动不大，吞吐提升明显。

| 版本 | QPS | P99 延迟 |
| --- | --- | --- |
| 单锁 Map | 82k | 1.8ms |
| 16 分片 | 310k | 0.6ms |

## 第三版：加入远程层

本地缓存命中率虽高，但多实例之间不一致。于是加了一层可选的 Redis 作为二级缓存，通过发布订阅做失效广播。

关键取舍：**不追求强一致**。缓存本来就是性能优化，为了强一致把它做成分布式事务就本末倒置了。

## 收获

- 先做简单版本，用数据驱动优化
- 缓存的难点不在存取，而在失效策略
- 可观测性（命中率、淘汰数）比多一个功能更重要

项目地址在首页的项目卡片里，欢迎试用。
