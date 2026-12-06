/* ============ LL Portfolio v2 — Interactions ============ */
document.addEventListener('DOMContentLoaded', () => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* --- 自定义光标 --- */
  const dot = $('#cursorDot'), ring = $('#cursorRing');
  let mx = -100, my = -100, rx = -100, ry = -100;
  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`;
    if (e.target.closest('[data-cursor]')) ring.classList.add('hover');
    else ring.classList.remove('hover');
  });
  (function loop() {
    rx += (mx - rx) * .14; ry += (my - ry) * .14;
    ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
    requestAnimationFrame(loop);
  })();

  /* --- 滚动进度 + 导航 --- */
  const nav = $('#nav'), progress = $('#scrollProgress'), heroBg = $('#heroBg');
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      const max = document.body.scrollHeight - innerHeight;
      progress.style.width = `${clamp(y / (max || 1) * 100, 0, 100)}%`;
      nav.classList.toggle('scrolled', y > 40);
      if (heroBg) heroBg.style.transform = `scale(1.08) translateY(${y * 0.12}px)`;
      ticking = false;
    });
    ticking = true;
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* --- 入场观察器 --- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      io.unobserve(en.target);
    });
  }, { threshold: .12 });
  $$('.reveal-up').forEach(el => io.observe(el));

  /* --- 导航汉堡 --- */
  $('#navBurger').addEventListener('click', () => document.body.classList.toggle('nav-open'));
  $$('.nav-links a').forEach(a => a.addEventListener('click', () => document.body.classList.remove('nav-open')));

  /* --- Hero 卡片 hover 切换背景图 --- */
  const heroCardImgs = {
    zombie: 'assets/z-scene-night.webp',
    danger: 'assets/d-shot1.webp'
  };
  const defaultBg = 'assets/z-scene-night.webp';
  $$('.hero-game').forEach(card => {
    const key = card.dataset.switch;
    card.addEventListener('mouseenter', () => { if (heroBg) heroBg.src = heroCardImgs[key]; });
    card.addEventListener('mouseleave', () => { if (heroBg) heroBg.src = defaultBg; });
  });
});
