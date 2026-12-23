/* Impact and Engineer: one story while scrolling. Bands of hollow hexagons join the sections, and the last screen turns into the next page. */
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), $$ = s => [...document.querySelectorAll(s)];
  const clamp = v => Math.min(1, Math.max(0, v)), out = v => 1 - (1 - v) ** 3;
  const hero = document.querySelector('.hero'), bridges = $$('.bridge').map(el => ({ el, c: el.querySelector('canvas'), s: -1 }));
  const items = $$('.section-head, .section .reveal').filter(el => !el.parentElement.closest('.reveal')).map((el, i) => ({ el, far: el.classList.contains('section-head') ? 70 : 60 + i % 3 * 34, q: 1 }));
  items.forEach(o => o.el.style.setProperty('--far', o.far + 'px'));
  // outlines of hexagons; size(x, y) says how large each one is, from 0 to 1
  const hexes = (cv, color, size) => {
    const W = cv.clientWidth, H = cv.clientHeight, c = cv.getContext('2d'); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } else c.clearRect(0, 0, W, H);
    const g = W < 700 ? 15 : 22, w = g * 1.732; c.strokeStyle = color; c.globalAlpha = 0.7; c.lineWidth = W < 700 ? 1.2 : 1.6; c.beginPath();
    for (let r = 0; r * g * 1.5 <= H + g; r++) for (let q = 0, y = r * g * 1.5; q * w <= W + w; q++) {
      const x = q * w + (r % 2 ? w / 2 : 0), k = size(x, y, W, H); if (k < 0.08) continue; const s = g * 0.9 * Math.min(1, k), h = s * 0.866;
      c.moveTo(x, y - s); c.lineTo(x + h, y - s / 2); c.lineTo(x + h, y + s / 2); c.lineTo(x, y + s); c.lineTo(x - h, y + s / 2); c.lineTo(x - h, y - s / 2); c.closePath();
    }
    c.stroke(); c.globalAlpha = 1;
  };

  /* ---------- the last screen: hexagons fill it, then the next page opens ---------- */
  const hand = document.querySelector('.handoff'), pic = hand?.querySelector('canvas'); let ready = false, leaving = false;
  const leave = () => { if (leaving) return; leaving = true; hand.classList.add('go'); setTimeout(() => { location.href = hand.dataset.href; }, calm.matches ? 0 : 420); };
  const handle = vh => {
    const r = hand.getBoundingClientRect(); if (r.top > vh) return; const p = calm.matches ? 1 : clamp(-r.top / (r.height - vh)), a = clamp(p / 0.62), b = out(clamp((p - 0.3) / 0.45));
    hand.style.setProperty('--now', (1 - clamp((p - 0.14) / 0.24)).toFixed(3)); hand.style.setProperty('--next', b.toFixed(3)); hand.style.setProperty('--bar', clamp((p - 0.6) / 0.4).toFixed(3)); hand.style.setProperty('--wash', clamp((p - 0.1) / 0.6).toFixed(3));
    // a wave rises from below, opens around the words, and stays as a frame
    hexes(pic, hand.dataset.color, (x, y, W, H) => { const from = clamp(a * 2.1 - (1 - y / H) * 1.1), d = Math.hypot((x - W / 2) / (W * (W < 700 ? 0.62 : 0.36)), (y - H / 2) / (H * 0.4)); return from * (1 - b * clamp(1.75 - d)); });
    ready = !calm.matches && p > 0.985;
  };
  if (hand) {
    // it opens only if the visitor keeps scrolling after reaching the end, so coming back here never jumps away again
    let pull = 0, y0 = 0, seen = 0; const arm = () => ready && performance.now() - seen > 350;
    addEventListener('scroll', () => { if (!ready) seen = performance.now(); pull = 0; }, { passive: true });
    addEventListener('wheel', e => { if (arm() && e.deltaY > 0) { pull += e.deltaY; if (pull > 160) leave(); } }, { passive: true });
    addEventListener('touchstart', e => { y0 = e.touches[0].clientY; }, { passive: true }); addEventListener('touchmove', e => { if (arm() && y0 - e.touches[0].clientY > 90) leave(); }, { passive: true });
    addEventListener('keydown', e => { if (arm() && ['ArrowDown', 'PageDown', ' ', 'End'].includes(e.key) && !e.target.closest('a, button, input')) leave(); });
    addEventListener('pageshow', () => { leaving = false; hand.classList.remove('go'); seen = performance.now(); });
  }

  let queued = false;
  const paint = () => {
    queued = false; const vh = innerHeight;
    for (const b of bridges) {
      const r = b.el.getBoundingClientRect(); if (r.bottom < -50 || r.top > vh + 50) continue;
      const d = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2), s = calm.matches ? 1 : out(clamp((1 - Math.abs(d)) * 1.9)); // d: 1 coming in below, 0 in the middle, -1 gone above
      b.el.style.setProperty('--s', clamp(s * 2.2 - 1.2).toFixed(3)); b.el.style.setProperty('--y', (calm.matches ? 0 : d).toFixed(3)); if (Math.abs(s - b.s) > 0.002 || b.w !== r.width) { b.s = s; b.w = r.width; hexes(b.c, b.el.dataset.color, (x, y, W, H) => s <= 0.01 ? 0 : clamp((1 - Math.abs(y - H / 2) / (H / 2 * s)) * 1.5)); }
    }
    if (hand) handle(vh);
    if (calm.matches) return;
    if (hero) hero.style.setProperty('--h', clamp(scrollY / hero.offsetHeight).toFixed(3));
    for (const o of items) {
      const top = o.el.getBoundingClientRect().top - (1 - o.q) * o.far, q = out(clamp((vh - top) / (vh * 0.42)));
      if (Math.abs(q - o.q) > 0.001 || q !== o.q && (q === 1 || q === 0)) { o.q = q; o.el.style.setProperty('--q', q.toFixed(4)); }
    }
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); addEventListener('load', ask); calm.addEventListener('change', ask); ask();
})();
