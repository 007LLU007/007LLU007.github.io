/* ============ LL Portfolio — Interactions ============ */
document.addEventListener('DOMContentLoaded', () => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* --- gooey SVG filter（液态滑块） --- */
  const svgFilter = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svgFilter.setAttribute('width', '0'); svgFilter.setAttribute('height', '0');
  svgFilter.innerHTML = `<defs><filter id="goo"><feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur"/><feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -9" result="goo"/><feBlend in="SourceGraphic" in2="goo"/></filter></defs>`;
  document.body.appendChild(svgFilter);

  /* --- 自定义光标 --- */
  const dot = $('#cursorDot'), ring = $('#cursorRing');
  let mx = -100, my = -100, rx = -100, ry = -100;
  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`;
    const label = e.target.closest('[data-cursor]')?.dataset.cursor;
    if (label) {
      ring.classList.add('hover', 'has-label');
      ring.dataset.label = ({ link: 'OPEN', drag: 'DRAG', flip: 'FLIP', press: 'PRESS', toggle: 'TOGGLE', ripple: 'MOVE', like: 'LIKE', check: 'DRAW', count: 'ROLL', skeleton: 'LOAD', morph: 'MORPH', stack: 'SHUFFLE', drawer: 'PULL' })[label] || '';
    } else { ring.classList.remove('hover', 'has-label'); }
  });
  (function loop() {
    rx += (mx - rx) * .14; ry += (my - ry) * .14;
    ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
    requestAnimationFrame(loop);
  })();

  /* --- 滚动进度 + 导航 --- */
  const nav = $('#nav'), progress = $('#scrollProgress'), hint = $('#cursorHint');
  let scrollY = 0, ticking = false;
  function onScroll() {
    scrollY = window.scrollY;
    if (!ticking) {
      requestAnimationFrame(() => {
        const max = document.body.scrollHeight - innerHeight;
        progress.style.width = `${clamp(scrollY / (max || 1) * 100, 0, 100)}%`;
        nav.classList.toggle('scrolled', scrollY > 40);
        if (hint) hint.style.opacity = scrollY > 120 ? '0' : '';
        // 视差
        $$('[data-parallax]').forEach(el => {
          el.style.transform = `scale(1.14) translateY(${scrollY * parseFloat(el.dataset.parallax)}px)`;
        });
        ticking = false;
      });
      ticking = true;
    }
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* --- 标题分词 + 观察器 --- */
  $$('[data-split]').forEach(el => {
    const words = el.innerHTML.split(/\s+/).map(w => `<span class="word" style="--i:${Math.random() * 4}">${w}</span>`).join(' ');
    el.innerHTML = words;
  });
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      io.unobserve(en.target);
    });
  }, { threshold: .18 });
  $$('[data-split], .work, .reveal-up').forEach(el => io.observe(el));

  /* --- 数字滚动 --- */
  $$('.counter').forEach(el => {
    const target = +el.dataset.count, suffix = el.dataset.suffix || '';
    const o = new IntersectionObserver(es => {
      if (!es[0].isIntersecting) return;
      const t0 = performance.now(), dur = 1400;
      (function step(t) {
        const p = clamp((t - t0) / dur, 0, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
        if (p < 1) requestAnimationFrame(step);
      })(t0);
      o.disconnect();
    }, { threshold: .5 });
    o.observe(el);
  });

  /* --- 导航汉堡 --- */
  $('#navBurger').addEventListener('click', () => document.body.classList.toggle('nav-open'));
  $$('.nav-links a').forEach(a => a.addEventListener('click', () => document.body.classList.remove('nav-open')));

  /* ================= 作品一：拖拽卡片堆叠 ================= */
  function draggableStack(el) {
    const cards = $$('.stack-card', el);
    let order = cards.map((_, i) => i), dragStart = null, dragged = false, moved = 0;
    function paint() {
      cards.forEach(card => {
        const pos = order.indexOf(+card.dataset.i);
        card.style.zIndex = cards.length - pos;
        card.style.transform = ` translateY(${pos * 13}px) scale(${1 - pos * .045}) rotate(${(pos - 1.5) * 1.2}deg)`;
        card.style.opacity = pos > 2 ? '0' : String(1 - pos * .18);
      });
    }
    paint();
    el.addEventListener('pointerdown', e => {
      dragStart = e.clientX; dragged = false; moved = 0;
      el.setPointerCapture(e.pointerId);
      cards[order[cards.length - 1]].style.transition = 'none';
    });
    el.addEventListener('pointermove', e => {
      if (dragStart === null) return;
      moved = e.clientX - dragStart;
      if (Math.abs(moved) > 6) dragged = true;
      const top = cards[order[order.length - 1]];
      top.style.transform = ` translateY(${(order.length - 1) * 13}px) translateX(${moved}px) scale(${1 - (order.length - 1) * .045}) rotate(${moved * .04}deg)`;
    });
    el.addEventListener('pointerup', e => {
      if (dragStart === null) return;
      const top = cards[order[order.length - 1]];
      top.style.transition = '';
      if (dragged && (Math.abs(moved) > 60 || e.type === 'pointerup')) {
        order.unshift(order.pop()); // 循环洗牌
      }
      dragStart = null; paint();
    });
    el.addEventListener('pointercancel', () => { dragStart = null; paint(); });
    // 点击也切换
    el.addEventListener('click', e => {
      if (dragged) { dragged = false; return; }
      order.unshift(order.pop()); paint();
    });
  }
  const zStack = $('#zStack'); if (zStack) draggableStack(zStack);

  /* ================= 作品二：液态滑块 ================= */
  function bindLiquid(slider, fill, thumb, label) {
    let val = .5;
    function set(v) {
      val = clamp(v, 0, 1);
      fill.style.width = thumb.style.left = `${val * 100}%`;
      if (label) label.textContent = `${Math.round(val * 100)}%`;
    }
    set(val);
    let active = false;
    const move = e => {
      if (!active) return;
      const r = slider.getBoundingClientRect();
      set((e.clientX - r.left) / r.width);
    };
    slider.addEventListener('pointerdown', e => { active = true; slider.setPointerCapture(e.pointerId); move(e); });
    slider.addEventListener('pointermove', move);
    slider.addEventListener('pointerup', () => active = false);
    slider.addEventListener('pointercancel', () => active = false);
  }
  bindLiquid($('#liquidSlider'), $('#liquidFill'), $('#liquidThumb'), $('#liquidPct'));

  /* --- 翻面卡片 --- */
  $('#dFlip').addEventListener('click', e => { e.stopPropagation(); $('#dFlip').classList.toggle('flipped'); });

  /* --- 点赞（作品区） --- */
  $$('[data-like]').forEach(btn => {
    const key = btn.dataset.like, out = $(`[data-like-count="${key}"]`);
    let n = +(localStorage.getItem('ll_likes_' + key) || 0), liked = localStorage.getItem('ll_liked_' + key) === '1';
    out.textContent = n;
    if (liked) btn.classList.add('liked');
    btn.addEventListener('click', () => {
      liked = !liked;
      n += liked ? 1 : -1;
      localStorage.setItem('ll_likes_' + key, n);
      localStorage.setItem('ll_liked_' + key, liked ? '1' : '0');
      out.textContent = n;
      btn.classList.toggle('liked', liked);
      if (liked) {
        const r = btn.getBoundingClientRect();
        for (let i = 0; i < 12; i++) burst(r.left + r.width / 2, r.top + r.height / 2, '#ff5a36');
      }
    });
  });
  function burst(x, y, color) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.cssText = `position:fixed;left:${x}px;top:${y}px;background:${color};z-index:9999`;
    const a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 70;
    p.style.setProperty('--dx', `${Math.cos(a) * d}px`);
    p.style.setProperty('--dy', `${Math.sin(a) * d - 30}px`);
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 750);
  }

  /* ================= 交互实验室 ================= */
  /* 01 按压回弹 */
  const pressCard = $('#icard-press');
  pressCard.addEventListener('pointerdown', () => pressCard.classList.add('pressing'));
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => pressCard.addEventListener(ev, () => pressCard.classList.remove('pressing')));

  /* 02 弹性开关 */
  $('#icard-toggle').addEventListener('click', () => $('#bigSwitch').classList.toggle('on'));
  $('#labTheme').addEventListener('click', e => { e.stopPropagation(); $('#craft').classList.toggle('lab-dark'); });

  /* 03 波纹跟手 */
  const rippleStage = $('#rippleStage');
  let lastRip = 0;
  rippleStage.addEventListener('pointermove', e => {
    const t = performance.now();
    if (t - lastRip < 110) return; lastRip = t;
    const r = rippleStage.getBoundingClientRect();
    const w = document.createElement('div'); w.className = 'ripple-wave';
    w.style.left = `${e.clientX - r.left}px`; w.style.top = `${e.clientY - r.top}px`;
    rippleStage.appendChild(w);
    setTimeout(() => w.remove(), 1000);
  });

  /* 04 点赞炸一下 */
  $('#icard-like').addEventListener('click', e => {
    const b = $('#boomBtn'), r = b.getBoundingClientRect();
    b.classList.remove('boom'); void b.offsetWidth; b.classList.add('boom');
    for (let i = 0; i < 18; i++) burst(r.left + r.width / 2, r.top + r.height / 2, i % 2 ? '#c1442a' : '#14342f');
  });

  /* 05 勾选画出来 */
  $('#icard-check').addEventListener('click', () => {
    const c = $('#checkDemo'); c.classList.remove('done'); void c.offsetWidth; c.classList.add('done');
  });

  /* 06 液态滑块（mini） */
  const mini = $('#miniLiquid'), miniSpan = $('span', mini);
  bindLiquid(mini, miniSpan, miniSpan);

  /* 07 数字滚动 */
  $('#icard-count').addEventListener('click', () => {
    const el = $('#rollNum'), target = 1000 + Math.floor(Math.random() * 8999);
    const t0 = performance.now(), from = +el.textContent || 0;
    (function step(t) {
      const p = clamp((t - t0) / 1200, 0, 1);
      el.textContent = String(Math.round(from + (target - from) * (1 - Math.pow(1 - p, 3)))).padStart(4, '0');
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  });

  /* 08 骨架屏 */
  $('#icard-skeleton').addEventListener('click', () => {
    const box = $('#skeletonBox');
    box.classList.remove('loaded');
    setTimeout(() => box.classList.add('loaded'), 900);
  });

  /* 09 卡片翻面 */
  $('#icard-flip').addEventListener('click', () => $('#miniFlip').classList.toggle('flipped'));

  /* 10 LOGO 变叉 */
  $('#icard-morph').addEventListener('click', () => $('#morphMark').classList.toggle('x'));

  /* 11 卡片堆叠 */
  $('#icard-stack').addEventListener('click', () => $('#miniStack').classList.toggle('shuffled'));

  /* 12 底部抽屉 */
  const sheet = $('#bottomSheet'), backdrop = $('#sheetBackdrop'), sheetContent = $('#sheetContent');
  $('#icard-drawer').addEventListener('click', () => {
    sheetContent.innerHTML = `<h4>底部抽屉 · Bottom Sheet</h4><p>这是从屏幕底部滑上来的抽屉面板 —— 移动端最常见的交互之一。点外面或往下拖就能关掉。</p><a href="#works" class="sheet-cta" data-close-sheet>去看看作品 ↗</a>`;
    backdrop.classList.add('open'); sheet.classList.add('open');
  });
  function closeSheet() { backdrop.classList.remove('open'); sheet.classList.remove('open'); }
  backdrop.addEventListener('click', closeSheet);
  sheetContent.addEventListener('click', e => { if (e.target.closest('[data-close-sheet]')) closeSheet(); });

  // 抽屉下拉关闭
  let sheetStart = null;
  sheet.addEventListener('pointerdown', e => { sheetStart = e.clientY; });
  sheet.addEventListener('pointermove', e => {
    if (sheetStart === null) return;
    const dy = Math.max(0, e.clientY - sheetStart);
    sheet.style.transform = `translateY(${dy}px)`;
  });
  sheet.addEventListener('pointerup', e => {
    if (sheetStart === null) return;
    const dy = e.clientY - sheetStart; sheetStart = null; sheet.style.transform = '';
    if (dy > 90) closeSheet();
  });
});
