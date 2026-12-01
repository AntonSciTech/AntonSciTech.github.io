(function () {
  'use strict';

  var root = document.documentElement;

  /* ---------- 主题 ---------- */
  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    var light = document.getElementById('hljs-light');
    var dark = document.getElementById('hljs-dark');
    if (light) light.disabled = theme === 'dark';
    if (dark) dark.disabled = theme !== 'dark';
  }

  var saved = null;
  try { saved = localStorage.getItem('site-theme'); } catch (e) { /* 隐私模式忽略 */ }
  var preferred = saved || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  applyTheme(preferred);

  var themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem('site-theme', next); } catch (e) { /* 忽略 */ }
    });
  }

  /* ---------- 移动端菜单 ---------- */
  var menuBtn = document.getElementById('menu-toggle');
  var nav = document.getElementById('site-nav');
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        nav.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- 分类筛选 ---------- */
  var filterBar = document.getElementById('filter-bar');
  var filterList = document.getElementById('filter-list');
  var filterEmpty = document.getElementById('filter-empty');
  if (filterBar && filterList) {
    filterBar.addEventListener('click', function (e) {
      var btn = e.target.closest('.filter-pill');
      if (!btn) return;
      var value = btn.getAttribute('data-filter');
      filterBar.querySelectorAll('.filter-pill').forEach(function (pill) {
        pill.classList.toggle('active', pill === btn);
      });
      var visible = 0;
      filterList.querySelectorAll('.post-row').forEach(function (row) {
        var show = value === 'all' || row.getAttribute('data-category') === value;
        row.hidden = !show;
        if (show) visible++;
      });
      if (filterEmpty) filterEmpty.hidden = visible > 0;
    });
  }

  /* ---------- 技能条动画 ---------- */
  var bars = Array.prototype.slice.call(document.querySelectorAll('.skill-fill'));
  if (bars.length) {
    var targets = bars.map(function (bar) { return bar.style.width; });
    bars.forEach(function (bar) { bar.style.width = '0%'; });
    var animate = function () { bars.forEach(function (bar, i) { bar.style.width = targets[i]; }); };
    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        if (entries.some(function (entry) { return entry.isIntersecting; })) {
          animate();
          observer.disconnect();
        }
      }, { threshold: 0.2 });
      observer.observe(bars[0]);
    } else {
      window.setTimeout(animate, 120);
    }
  }

  /* ---------- 代码高亮 ---------- */
  if (window.hljs) {
    try { window.hljs.highlightAll(); } catch (e) { /* 忽略高亮错误 */ }
  }
})();
