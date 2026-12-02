'use strict';

const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');
const { marked } = require('marked');

const ROOT = __dirname;
const PROJECT_ROOT = path.dirname(ROOT);
const CONTENT_DIR = path.join(PROJECT_ROOT, 'content');
const OUT_DIR = path.join(PROJECT_ROOT, 'dist');
const ASSETS_SRC = path.join(ROOT, 'assets');
const ASSETS_OUT = path.join(OUT_DIR, 'assets');
const STATIC_SRC = path.join(PROJECT_ROOT, 'static');

const config = JSON.parse(fs.readFileSync(path.join(PROJECT_ROOT, 'config.json'), 'utf8'));
const { site, profile, skills, projects, categories, settings } = config;

let siteStats = { posts: 0, categories: 0, projects: 0 };

marked.setOptions({ gfm: true, breaks: false });

/* ------------------------------ 工具函数 ------------------------------ */

function esc(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isExternal(url) {
  return /^(https?:)?\/\//.test(url) || /^data:/.test(url);
}

function toDate(value) {
  if (value instanceof Date) return value;
  if (typeof value === 'string') {
    const m = value.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return new Date(1970, 0, 1);
}

function formatDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}.${m}.${d}`;
}

function slugify(text) {
  return String(text).toLowerCase().trim()
    .replace(/[^\w\u4e00-\u9fa5\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function relPath(pageFile, targetFromOut) {
  const fromDir = path.dirname(pageFile);
  const target = path.join(OUT_DIR, targetFromOut);
  let rel = path.relative(fromDir, target).split(path.sep).join('/');
  if (!rel.startsWith('.')) rel = './' + rel;
  return rel;
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function writePage(relFromOut, html) {
  const file = path.join(OUT_DIR, relFromOut);
  ensureDir(path.dirname(file));
  fs.writeFileSync(file, html, 'utf8');
}

/* ------------------------------ 图标 ------------------------------ */

const ICONS = {
  github: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5A11.5 11.5 0 0 0 .5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2.2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.12 3.05.74.81 1.18 1.83 1.18 3.09 0 4.41-2.68 5.38-5.24 5.66.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5Z"/></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="4.5" width="19" height="15" rx="2.5"/><path d="m3 6 9 7 9-7"/></svg>',
  globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c2.5 2.7 3.8 6 3.8 9.5s-1.3 6.8-3.8 9.5c-2.5-2.7-3.8-6-3.8-9.5S9.5 5.2 12 2.5Z"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14.5 2.5 21.5 9.5l-3.2.9-3.1 3.1.6 4.2-1.4 1.4-3.6-3.6-5.1 5.1-1.4-1.4 5.1-5.1L6.8 10l4.2.6 3.1-3.1.4-4.9Z"/></svg>',
  calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  location: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  chevronLeft: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>',
  chevronRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>',
  folder: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7.5A2.5 2.5 0 0 1 5.5 5h3.2l2 2.5h7.8A2.5 2.5 0 0 1 21 10v7.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5v-10Z"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2 3.1 6.3 7 1-5.1 4.9 1.2 6.9-6.2-3.3-6.2 3.3 1.2-6.9L1.9 9.3l7-1L12 2Z"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14.3A8.8 8.8 0 0 1 9.7 3.5a8.8 8.8 0 1 0 10.8 10.8Z"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M12 7v5.3l3.4 2"/></svg>',
  radio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="8" width="19" height="13" rx="2.5"/><path d="M6.5 8 19 3.5M7 14h6M7 17.5h4"/><circle cx="17.5" cy="15.3" r="1.8"/></svg>'
};

function icon(name, cls) {
  return `<span class="icon ${cls || ''}">${ICONS[name] || ''}</span>`;
}

/* ------------------------------ 加载文章 ------------------------------ */

function loadPosts() {
  const posts = [];
  if (!fs.existsSync(CONTENT_DIR)) return posts;

  const folders = fs.readdirSync(CONTENT_DIR, { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(entry => entry.name);

  for (const folder of folders) {
    const dir = path.join(CONTENT_DIR, folder);
    const files = fs.readdirSync(dir).filter(name => /\.md$/i.test(name));
    const meta = categories[folder] || { name: folder, description: '' };

    for (const file of files) {
      const full = path.join(dir, file);
      const raw = fs.readFileSync(full, 'utf8');
      const parsed = matter(raw);
      const data = parsed.data || {};
      const slug = file.replace(/\.md$/i, '');
      const dateObj = toDate(data.date);

      let body = marked.parse(parsed.content || '');
      body = body.replace(/<a href="(https?:\/\/[^"]+)"/g,
        '<a href="$1" target="_blank" rel="noopener noreferrer"');
      body = body.replace(/<h([2-4])>([\s\S]*?)<\/h\1>/g, (match, level, inner) => {
        const text = inner.replace(/<[^>]+>/g, '').trim();
        return `<h${level} id="${slugify(text)}">${inner}</h${level}>`;
      });

      const chars = (parsed.content || '').replace(/\s/g, '').length;
      posts.push({
        title: data.title || slug,
        description: data.description || '',
        date: dateObj,
        dateText: formatDate(dateObj),
        pinned: data.pinned === true || data.pinned === 'true',
        tags: Array.isArray(data.tags) ? data.tags : (data.tags ? [data.tags] : []),
        category: { slug: folder, name: meta.name, description: meta.description },
        slug,
        file,
        relUrl: `posts/${encodeURIComponent(folder)}/${encodeURIComponent(slug)}.html`,
        outFile: `posts/${folder}/${slug}.html`,
        body,
        raw: parsed.content || '',
        minutes: Math.max(1, Math.ceil(chars / 400))
      });
    }
  }

  posts.sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return b.date.getTime() - a.date.getTime();
  });
  return posts;
}

/* ------------------------------ 公共布局 ------------------------------ */

function layout({ title, description, pageFile, content, active, compactSidebar }) {
  const L = target => relPath(pageFile, target);
  const home = L('index.html');
  const nav = [
    { label: '首页', href: home, key: 'home' },
    { label: '文章', href: L('posts/index.html'), key: 'posts' },
    { label: '技术', href: '#skills', key: 'skills' },
    { label: '项目', href: `${home}#projects`, key: 'projects' }
  ];
  const avatar = isExternal(profile.avatar) ? profile.avatar : L(profile.avatar);
  const favicon = isExternal(site.favicon) ? site.favicon : L(site.favicon);
  const initial = esc(profile.mark || profile.name.charAt(0) || 'H');
  const pageTitle = title ? `${title} · ${site.title}` : site.title;

  const socialLinks = profile.social.map(item => {
    const name = item.icon && ICONS[item.icon] ? item.icon : 'globe';
    return `<a class="social-link" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer" title="${esc(item.name)}">
        ${icon(name)}<span>${esc(item.name)}</span>
      </a>`;
  }).join('\n        ');
  const sidebarSkills = renderSkillItems();

  const sidebar = `<aside class="sidebar" id="about">
    <div class="sidebar-inner">
      <div class="sidebar-head">
        <div class="avatar-frame"><img src="${esc(avatar)}" alt="${esc(profile.name)} 的头像" width="132" height="132"></div>
        <h1 class="sidebar-name">${esc(profile.name)}${profile.englishName ? `<span class="sidebar-en">/ ${esc(profile.englishName)}</span>` : ''}</h1>
        <p class="sidebar-role">${esc(profile.title)}</p>
        ${profile.callsign ? `<div class="sidebar-callsign" title="业余无线电呼号">${icon('radio')}<strong>${esc(profile.callsign)}</strong><span>业余无线电呼号</span></div>` : ''}
      </div>
      <p class="sidebar-bio">${esc(profile.bio)}</p>
      <div class="sidebar-skills" id="skills">
        <h2 class="sidebar-subtitle">擅长的技术</h2>
        <div class="skills-grid">${sidebarSkills}</div>
      </div>
      <div class="sidebar-facts">
        <span>${icon('location')} ${esc(profile.location)}</span>
        <span>${icon('mail')} ${esc(profile.email)}</span>
      </div>
      <div class="sidebar-socials">${socialLinks}</div>
      <div class="sidebar-stats">
        <div><strong>${siteStats.posts}</strong><span>篇文章</span></div>
        <div><strong>${siteStats.categories}</strong><span>个分类</span></div>
        <div><strong>${siteStats.projects}</strong><span>个项目</span></div>
      </div>
    </div>
  </aside>`;

  return `<!DOCTYPE html>
<html lang="${esc(site.language || 'zh-CN')}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <title>${esc(pageTitle)}</title>
  <meta name="description" content="${esc(description || site.description)}">
  <link rel="icon" href="${esc(favicon)}">
  <script>
    (function () {
      var t;
      try { t = localStorage.getItem('site-theme'); } catch (e) {}
      if (!t) t = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', t);
      var d = document.getElementById('hljs-dark');
      var l = document.getElementById('hljs-light');
      if (d) d.disabled = t !== 'dark';
      if (l) l.disabled = t === 'dark';
    })();
  </script>
  <link rel="stylesheet" href="${esc(L('assets/style.css'))}">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/github.min.css" id="hljs-light">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/github-dark.min.css" id="hljs-dark" disabled>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/highlight.min.js" defer></script>
  <script src="${esc(L('assets/app.js'))}" defer></script>
</head>
<body>
  <a class="skip-link" href="#main">跳到主要内容</a>
  <div class="page-shell${compactSidebar ? ' compact-sidebar' : ''}">
    ${sidebar}
    <div class="main-column">
      <header class="site-header">
        <div class="wrap header-inner">
          <a class="brand" href="${esc(home)}" aria-label="返回首页">
            <span class="brand-mark">${initial}</span>
            <span class="brand-name">${esc(profile.name)}</span>
          </a>
          <nav class="site-nav" id="site-nav" aria-label="主导航">
            ${nav.map(item => `<a href="${esc(item.href)}" class="nav-link${active === item.key ? ' active' : ''}">${esc(item.label)}</a>`).join('\n            ')}
          </nav>
          <div class="header-actions">
            <button class="icon-btn theme-btn" type="button" id="theme-toggle" aria-label="切换主题" title="切换主题">
              <span class="theme-icon theme-icon-sun">${icon('sun')}</span>
              <span class="theme-icon theme-icon-moon">${icon('moon')}</span>
            </button>
            <button class="icon-btn menu-btn" type="button" id="menu-toggle" aria-label="展开菜单" aria-expanded="false">
              ${icon('menu')}
            </button>
          </div>
        </div>
      </header>
      <main id="main">${content}</main>
      <footer class="site-footer">
        <div class="wrap footer-inner">
          <p>© ${new Date().getFullYear()} ${esc(profile.name)} · 用 Node.js 生成，托管于 GitHub Pages</p>
          <a href="https://github.com/" target="_blank" rel="noopener noreferrer">GitHub ${icon('arrow')}</a>
        </div>
      </footer>
    </div>
  </div>
</body>
</html>
`;
}

/* ------------------------------ 卡片组件 ------------------------------ */

function postCard(post, L) {
  return `<a class="post-card" href="${esc(L(post.relUrl))}">
      <div class="post-card-top">
        <span class="cat-badge">${esc(post.category.name)}</span>
        ${post.pinned ? `<span class="pin-badge">${icon('pin')} 置顶</span>` : ''}
      </div>
      <h3 class="post-card-title">${esc(post.title)}</h3>
      <p class="post-card-desc">${esc(post.description || '阅读全文，看看我写了什么。')}</p>
      <div class="post-card-bottom">
        <span>${esc(post.dateText)}</span>
        <span class="card-arrow">${icon('arrow')}</span>
      </div>
    </a>`;
}

function postRow(post, L) {
  return `<a class="post-row" data-category="${esc(post.category.slug)}" href="${esc(L(post.relUrl))}">
      <span class="post-row-icon">${icon('folder')}</span>
      <span class="post-row-body">
        <span class="post-row-title">${esc(post.title)}${post.pinned ? `<span class="inline-pin">${icon('pin')} 置顶</span>` : ''}</span>
        <span class="post-row-desc">${esc(post.description || '')}</span>
        <span class="post-row-meta"><span>${esc(post.category.name)}</span><i></i><span>${esc(post.dateText)}</span><i></i><span>${post.minutes} 分钟阅读</span></span>
      </span>
      <span class="post-row-arrow">${icon('arrow')}</span>
    </a>`;
}

function sectionHead(kicker, title, desc) {
  return `<div class="section-head">
      <span class="section-kicker">${esc(kicker)}</span>
      <h2 class="section-title">${esc(title)}</h2>
      ${desc ? `<p class="section-desc">${esc(desc)}</p>` : ''}
    </div>`;
}

function renderSkillItems() {
  return skills.map(skill => `<div class="skill-item">
      <div class="skill-top">
        <span class="skill-name"><span class="skill-dot" style="background:${esc(skill.color)}"></span>${esc(skill.name)}</span>
        <span class="skill-level">${Number(skill.level)}%</span>
      </div>
      <div class="skill-track"><div class="skill-fill" style="width:${Number(skill.level)}%;background:${esc(skill.color)}"></div></div>
    </div>`).join('\n      ');
}

/* ------------------------------ 首页 ------------------------------ */

function renderHome(posts, pageFile) {
  const L = target => relPath(pageFile, target);
  const pinned = posts.filter(p => p.pinned).slice(0, settings.pinnedLimit || 3);
  const recent = posts.filter(p => !p.pinned).slice(0, settings.recentLimit || 4);

  const projectCards = projects.map(project => `<a class="project-card" href="${esc(project.url)}" target="_blank" rel="noopener noreferrer">
        <div class="project-head">
          <span class="project-icon">${icon('github')}</span>
          <span class="project-arrow">${icon('arrow')}</span>
        </div>
        <h3 class="project-name">${esc(project.name)}</h3>
        <p class="project-desc">${esc(project.description)}</p>
        <div class="project-meta">
          <span class="project-lang"><span class="skill-dot" style="background:${esc(project.color || '#888')}"></span>${esc(project.language || '')}</span>
          <span class="project-stars">${icon('star')} ${esc(project.stars || '')}</span>
        </div>
      </a>`).join('\n      ');

  const pinnedGrid = pinned.length
    ? `<div class="post-grid">${pinned.map(p => postCard(p, L)).join('\n        ')}</div>`
    : '<p class="empty-hint">还没有置顶文章，在文章 front matter 中设置 <code>pinned: true</code> 即可置顶。</p>';

  const recentRows = recent.length
    ? recent.map(p => postRow(p, L)).join('\n      ')
    : '<p class="empty-hint">暂无文章，在 content 目录下新建 .md 文件试试。</p>';

  const content = `
  <section class="section section-first section-soft" id="posts">
    <div class="wrap">
      ${sectionHead('WRITING', '文章', '把想法写下来，才算是真的想清楚了')}
      <h3 class="block-title">${icon('pin')} 置顶文章</h3>
      ${pinnedGrid}
      <div class="block-divider"></div>
      <h3 class="block-title">最近更新</h3>
      <div class="post-list">${recentRows}</div>
      <div class="section-more"><a class="more-link" href="${esc(L('posts/index.html'))}">查看全部文章 ${icon('arrow')}</a></div>
    </div>
  </section>

  <section class="section" id="projects">
    <div class="wrap">
      ${sectionHead('OPEN SOURCE', '开源项目', '一些正在维护 or 玩票的小项目')}
      <div class="projects-grid">${projectCards}</div>
    </div>
  </section>
`;

  return layout({ title: '', description: site.description, pageFile, content, active: 'home' });
}

/* ------------------------------ 文章列表页 ------------------------------ */

function renderPostsPage(posts, pageFile) {
  const L = target => relPath(pageFile, target);
  const pinned = posts.filter(p => p.pinned);
  const normal = posts.filter(p => !p.pinned);
  const catEntries = Object.entries(categories).map(([slug, meta]) => ({
    slug, name: meta.name, count: posts.filter(p => p.category.slug === slug).length
  })).filter(c => c.count > 0);

  const pills = `<button class="filter-pill active" type="button" data-filter="all">全部 <span>${posts.length}</span></button>` +
    catEntries.map(c => `<button class="filter-pill" type="button" data-filter="${esc(c.slug)}">${esc(c.name)} <span>${c.count}</span></button>`).join('\n      ');

  const pinnedBlock = pinned.length ? `<div class="pinned-section">
      <h2 class="block-title">${icon('pin')} 置顶文章</h2>
      <div class="post-grid">${pinned.map(p => postCard(p, L)).join('\n        ')}</div>
    </div>` : '';

  const content = `
  <section class="page-head wrap">
    <span class="section-kicker">ARTICLES</span>
    <h1>文章</h1>
    <p>共 ${posts.length} 篇文章 · ${catEntries.length} 个分类</p>
  </section>
  <section class="wrap page-body">
    ${pinnedBlock}
    <div class="list-head">
      <h2 class="block-title">全部文章</h2>
      <div class="filter-bar" id="filter-bar">${pills}</div>
    </div>
    <div class="post-list" id="filter-list">
      ${normal.map(p => postRow(p, L)).join('\n      ') || '<p class="empty-hint">暂无文章。</p>'}
    </div>
    <p class="empty-hint" id="filter-empty" hidden>这个分类下暂时没有文章。</p>
  </section>
`;
  return layout({ title: '文章', description: `浏览全部 ${posts.length} 篇文章`, pageFile, content, active: 'posts' });
}

/* ------------------------------ 分类页 ------------------------------ */

function renderCategoryPage(slug, meta, posts, pageFile) {
  const L = target => relPath(pageFile, target);
  const list = posts.filter(p => p.category.slug === slug);
  const content = `
  <section class="page-head wrap">
    <span class="section-kicker">CATEGORY</span>
    <h1>${esc(meta.name || slug)}</h1>
    <p>${esc(meta.description || `「${meta.name || slug}」分类下的全部文章`)}</p>
    <p class="page-count">共 ${list.length} 篇文章</p>
  </section>
  <section class="wrap page-body">
    <div class="post-list">${list.map(p => postRow(p, L)).join('\n      ')}</div>
    <div class="section-more"><a class="more-link" href="${esc(L('posts/index.html'))}">返回全部文章 ${icon('arrow')}</a></div>
  </section>
`;
  return layout({ title: meta.name || slug, description: meta.description, pageFile, content, active: 'posts' });
}

/* ------------------------------ 文章页 ------------------------------ */

function renderPostPage(post, prev, next, pageFile) {
  const L = target => relPath(pageFile, target);
  const catUrl = `posts/${encodeURIComponent(post.category.slug)}/index.html`;
  const tags = post.tags.length ? `<div class="article-tags">${post.tags.map(t => `<span class="tag"># ${esc(t)}</span>`).join('')}</div>` : '';

  const navHtml = `<div class="article-nav">
      ${prev ? `<a class="article-nav-item prev" href="${esc(L(prev.relUrl))}">${icon('chevronLeft')}<span><small>上一篇</small>${esc(prev.title)}</span></a>` : '<span></span>'}
      ${next ? `<a class="article-nav-item next" href="${esc(L(next.relUrl))}"><span><small>下一篇</small>${esc(next.title)}</span>${icon('chevronRight')}</a>` : '<span></span>'}
    </div>`;

  const content = `
  <article class="wrap article-wrap">
    <nav class="breadcrumb" aria-label="面包屑">
      <a href="${esc(L('index.html'))}">首页</a><span>/</span>
      <a href="${esc(L('posts/index.html'))}">文章</a><span>/</span>
      <a href="${esc(L(catUrl))}">${esc(post.category.name)}</a>
    </nav>
    <header class="article-head">
      <div class="article-badges">
        <a class="cat-badge" href="${esc(L(catUrl))}">${esc(post.category.name)}</a>
        ${post.pinned ? `<span class="pin-badge">${icon('pin')} 置顶</span>` : ''}
      </div>
      <h1>${esc(post.title)}</h1>
      ${post.description ? `<p class="article-lead">${esc(post.description)}</p>` : ''}
      <div class="article-meta">
        <span>${icon('calendar')} ${esc(post.dateText)}</span>
        <span>${icon('clock')} ${post.minutes} 分钟阅读</span>
      </div>
      ${tags}
    </header>
    <div class="article-body markdown-body">${post.body}</div>
    <div class="article-end"><span> END </span></div>
    <div class="article-bottom">
      <a class="back-link" href="${esc(L('posts/index.html'))}">${icon('chevronLeft')} 返回文章列表</a>
    </div>
    ${navHtml}
  </article>
`;
  return layout({ title: post.title, description: post.description || `${post.title} - ${site.description}`, pageFile, content, active: 'posts', compactSidebar: true });
}

/* ------------------------------ 构建流程 ------------------------------ */

function copyAssets() {
  ensureDir(ASSETS_OUT);
  if (!fs.existsSync(ASSETS_SRC)) return;
  for (const file of fs.readdirSync(ASSETS_SRC)) {
    const from = path.join(ASSETS_SRC, file);
    if (fs.statSync(from).isFile()) {
      fs.copyFileSync(from, path.join(ASSETS_OUT, file));
    }
  }
}

function copyStatic() {
  if (!fs.existsSync(STATIC_SRC)) return;
  const walk = (src, dest) => {
    ensureDir(dest);
    for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
      const from = path.join(src, entry.name);
      const to = path.join(dest, entry.name);
      if (entry.isDirectory()) walk(from, to);
      else fs.copyFileSync(from, to);
    }
  };
  walk(STATIC_SRC, OUT_DIR);
}

function build() {
  fs.rmSync(OUT_DIR, { recursive: true, force: true });
  ensureDir(OUT_DIR);
  fs.writeFileSync(path.join(OUT_DIR, '.nojekyll'), '');
  copyAssets();
  copyStatic();

  const posts = loadPosts();
  siteStats = {
    posts: posts.length,
    categories: Object.keys(categories).length,
    projects: projects.length
  };

  writePage('index.html', renderHome(posts, path.join(OUT_DIR, 'index.html')));
  writePage('posts/index.html', renderPostsPage(posts, path.join(OUT_DIR, 'posts/index.html')));

  const seen = new Set();
  for (const post of posts) {
    if (!seen.has(post.category.slug)) {
      seen.add(post.category.slug);
      const meta = categories[post.category.slug] || { name: post.category.slug, description: '' };
      writePage(`posts/${post.category.slug}/index.html`,
        renderCategoryPage(post.category.slug, meta, posts, path.join(OUT_DIR, `posts/${post.category.slug}/index.html`)));
    }
  }

  posts.forEach((post, index) => {
    writePage(post.outFile, renderPostPage(
      post,
      posts[index - 1],
      posts[index + 1],
      path.join(OUT_DIR, post.outFile)
    ));
  });

  const htmlCount = countHtml(OUT_DIR);
  console.log(`\n  构建完成：${posts.length} 篇文章，${seen.size} 个分类，${htmlCount} 个页面`);
  console.log(`  输出目录：${OUT_DIR}\n`);
}

function countHtml(dir) {
  let n = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) n += countHtml(full);
    else if (/\.html$/.test(entry.name)) n++;
  }
  return n;
}

try {
  build();
} catch (err) {
  console.error('\n  构建失败：', err);
  process.exit(1);
}
