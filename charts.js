/* The graphs on Impact and Engineer. They draw as you scroll, and short notes appear where something happened. */
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), clamp = v => Math.min(1, Math.max(0, v));
  const SPEC = {
    views: { color: '#00e5ff', unit: 'views', notes: [[0, '20,843 views the week v3.7 came out', 'l'], [5, 'November: no new config version'], [12, '15,254 views after 4.0', 'r']] },
    downs: { color: '#a8ff1e', unit: 'downloads', notes: [[4, 'October alone: 13,879', 'c'], [6, '45,895', 'r']] },
    stars: { color: '#00e5ff', unit: 'stars', every: 6, notes: [[6, '31 after half a year', 'r'], [13, 'July: 24 new stars', 'r'], [18, '195', 'r']] },
    builds: { color: '#a8ff1e', unit: 'releases', bars: true, notes: [[2, 'First busy month'], [7, 'Busiest yet']] },
    hours: { id: 'hours-plot', color: '#ff7a9c', unit: 'hours', every: 3, notes: [[5, '18,382 hours after 21 days', 'r'], [11, '62,301', 'r']] }
  };
  const short = v => v >= 1000 ? (v / 1000).toFixed(v % 1000 && v < 10000 ? 1 : 0) + 'K' : String(Math.round(v));
  const nice = m => { const p = 10 ** Math.floor(Math.log10(m)); return [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map(k => k * p).find(v => v >= m); };
  const plots = [];
  for (const [key, rows] of Object.entries(window.PLOTS || {})) {
    const s = SPEC[key], el = document.getElementById(s.id || key); if (!el) continue;
    const n = rows.length, top = nice(Math.max(...rows.map(r => r[1])) * (s.bars ? 1.15 : 1.08)), X = i => s.bars ? (i + 0.5) / n * 100 : i / (n - 1) * 100, Y = v => 100 - v / top * 100, every = s.every || (n > 9 ? 3 : 1);
    const line = rows.map((r, i) => `${i ? 'L' : 'M'}${X(i).toFixed(2)} ${Y(r[1]).toFixed(2)}`).join(' ');
    const body = s.bars ? rows.map((r, i) => `<i class="bar" style="left:${X(i)}%;height:${r[1] / top * 100}%;--at:${(i / n).toFixed(3)}"></i>`).join('')
      : `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="area" d="${line} L100 100 L0 100Z"/><path class="line" d="${line}"/></svg>`;
    el.style.setProperty('--ink', s.color);
    el.innerHTML = `<div class="grid">${[0, 0.5, 1].map(t => `<span style="bottom:${t * 100}%">${short(top * t)}</span>`).join('')}</div><div class="ink">${body}</div>`
      + s.notes.map(([i, text, side = 'c']) => `<p class="note ${side}" data-at="${(X(i) / 100).toFixed(3)}" style="left:${X(i)}%;top:${Y(rows[i][1])}%"><b></b><span>${text}</span></p>`).join('')
      + rows.map((r, i) => i % every && i !== n - 1 || (i !== n - 1 && n - 1 - i < every && every > 1) ? '' : `<span class="tick${i && i !== n - 1 && i !== Math.round((n - 1) / 2 / every) * every ? ' extra' : ''}${!s.bars && i === 0 ? ' first' : !s.bars && i === n - 1 ? ' last' : ''}" style="left:${X(i)}%">${r[0]}</span>`).join('')
      + '<div class="cross"></div><p class="tip"></p>';
    const cross = el.querySelector('.cross'), tip = el.querySelector('.tip');
    const at = e => {
      const r = el.getBoundingClientRect(), f = clamp((e.clientX - r.left) / r.width), i = s.bars ? Math.min(n - 1, Math.floor(f * n)) : Math.round(f * (n - 1));
      cross.style.left = X(i) + '%'; tip.style.left = Math.min(84, Math.max(16, X(i))) + '%'; tip.textContent = `${rows[i][0]}: ${Math.round(rows[i][1]).toLocaleString()} ${s.unit}`; el.classList.add('live');
    };
    el.addEventListener('pointermove', at); el.addEventListener('pointerdown', at); el.addEventListener('pointerleave', () => el.classList.remove('live'));
    plots.push({ el, notes: [...el.querySelectorAll('.note')], p: -1 });
  }
  let queued = false;
  const paint = () => {
    queued = false;
    for (const o of plots) {
      const r = o.el.getBoundingClientRect(), p = calm.matches ? 1 : clamp((innerHeight * 0.94 - r.top) / r.height); if (p <= o.p) continue; // once drawn, it stays drawn
      o.p = p; o.el.style.setProperty('--p', p.toFixed(4)); o.notes.forEach(m => m.classList.toggle('on', p >= Math.min(0.98, +m.dataset.at)));
    }
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };
  let later; // the cards slide in, so measure once more when they have settled
  addEventListener('scroll', () => { ask(); clearTimeout(later); later = setTimeout(ask, 760); }, { passive: true }); addEventListener('resize', ask); addEventListener('load', ask); ask();
})();
