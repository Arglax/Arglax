(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  // pictures wait in data-src until their project is on screen or next in line
  const wakeImages = el => el && $$('img[data-src]', el).forEach(m => { m.src = m.dataset.src; m.removeAttribute('data-src'); });
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* ---------- menu ---------- */
  const menu = $('#menu'), toggle = $('#menu-open');
  const closeMenu = () => menu.close();
  toggle.addEventListener('click', () => { menu.showModal(); toggle.setAttribute('aria-expanded', 'true'); });
  menu.addEventListener('close', () => toggle.setAttribute('aria-expanded', 'false'));
  $('.menu-close', menu).addEventListener('click', closeMenu);
  $$('.menu-list a', menu).forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); closeMenu();
    goTo(a.getAttribute('href').slice(1));
    history.replaceState(null, '', a.getAttribute('href'));
  }));

  /* ---------- live scenes: each returns { start, stop } ---------- */
  const press = (list, on) => list.forEach(b => b.setAttribute('aria-pressed', String(b === on)));
  const every = (ms, fn) => { let id; return { start() { if (!calm.matches) { clearInterval(id); id = setInterval(fn, ms); } }, stop() { clearInterval(id); } }; };
  // a browser window that turns through real pages
  const pages = el => {
    const m = $$('.b-view img', el), b = $$('.pick button', el); let k = 0;
    const show = i => { k = i; m.forEach((x, j) => x.classList.toggle('on', i === j)); press(b, b[i]); };
    b.forEach((x, i) => x.addEventListener('click', () => show(i)));
    return every(3200, () => show((k + 1) % m.length));
  };
  const scenes = {
    mvs(el) {
      const imgs = $$('.m-phone img', el), btns = $$('.pick button', el);
      const show = i => { imgs.forEach((m, j) => m.classList.toggle('on', i === j)); press(btns, btns[i]); };
      btns.forEach((b, i) => b.addEventListener('click', () => show(i)));
      el.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse' || calm.matches) return;
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5) * 2);
        el.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5) * 2);
      });
      let k = 0; return every(3400, () => show(k = 1 - k));
    },
    dreamquest(el) {
      const b = $$('.d-row button', el); let k = 0;
      b.forEach((x, i) => x.addEventListener('click', () => press(b, b[k = i])));
      return every(2700, () => press(b, b[k = (k + 1) % 3]));
    },
    'config-patcher'(el) {
      const w = $$('.c-words span', el), c = $$('.c-card div', el), b = $$('.pick button', el); let k = 0;
      const show = i => { k = i; w.forEach((x, j) => x.classList.toggle('on', j <= i)); c.forEach((x, j) => x.classList.toggle('on', j === i)); press(b, b[i]); };
      b.forEach((x, i) => x.addEventListener('click', () => show(i))); show(0);
      return every(2300, () => show((k + 1) % 3));
    },
    'wuwa-configs'(el) {
      const b = $$('.w-steps button', el), say = $('[data-say]', el); let k = 0;
      const show = i => { k = i; press(b, b[i]); say.textContent = b[i].dataset.for; };
      b.forEach((x, i) => x.addEventListener('click', () => show(i))); show(0);
      const a = every(1700, () => show((k + 1) % b.length)), v = $('.w-vid', el);
      v.addEventListener('playing', () => v.classList.add('on'));
      return { start() { a.start(); if (calm.matches || navigator.connection?.saveData) return; if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); }, stop() { a.stop(); v.pause(); } };
    },
    'metadata-builder'(el) {
      const inp = $('input', el), names = $$('[data-name]', el), raw = $('[data-raw]', el), note = $('[data-note]', el), b = $$('.pick button', el), HUE = { gold: '#e3c354', red: '#ff7a66', blue: '#7db8ff' }; let k = 0;
      const draw = () => { const n = inp.value.trim() || 'You', t = b[k].dataset.tag; names.forEach(x => { x.textContent = n; }); raw.textContent = `[${t}]New:[/${t}] a faster preset`; note.textContent = 'New: a faster preset'; el.style.setProperty('--note', HUE[t]); press(b, b[k]); };
      inp.addEventListener('input', draw); b.forEach((x, i) => x.addEventListener('click', () => { k = i; draw(); })); draw();
      return every(2600, () => { k = (k + 1) % 3; draw(); });
    },
    'solar-dashboard': pages, brewlytics: pages,
    cvlytics(el) {
      const NS = 'http://www.w3.org/2000/svg', g = $('#bx', el), sp = $('#sp', el);
      const mk = (t, a, p) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); p.append(n); return n; };
      for (let i = 0; i < 18; i++) { const t = i * Math.PI / 9; mk('path', { d: `M${290 + 18 * Math.cos(t + .5)} ${780 + 18 * Math.sin(t + .5)}L${290 + 162 * Math.cos(t)} ${780 + 162 * Math.sin(t)}` }, sp); }
      const boxes = [['drivetrain_set', 226, 700, 384, 248, 1, 'b'], ['cassette', 240, 750, 100, 100, 0, 't'], ['chainring', 430, 744, 140, 134, 0, 't'], ['rear_derailleur', 272, 862, 76, 74, 0, 'r'], ['wheelset', 588, 584, 404, 410, 1, 'b'], ['hub', 760, 770, 60, 60, 0, 't'], ['handlebar', 662, 412, 148, 96, 0, 't']].map(([n, x, y, w, h, set, p], i) => {
        const q = mk('g', { class: 'bx', 'data-set': set }, g), c = set ? '#0f172a' : '#f59e0b'; q.style.setProperty('--i', i);
        mk('rect', { x, y, width: w, height: h, rx: 5, pathLength: 1, stroke: set ? '#fff' : '#0f172a', 'stroke-width': set ? 12 : 11 }, q); mk('rect', { x, y, width: w, height: h, rx: 5, pathLength: 1, stroke: c, 'stroke-width': 6, fill: set ? 'none' : '#f59e0b22' }, q);
        const fs = set ? 30 : 25, tw = n.length * fs * .545 + 18, th = fs + 12, lx = p == 'r' ? x + w : x - 3, ly = p == 'b' ? y + h : p == 'r' ? y + h - th : y - th;
        mk('rect', { x: lx, y: ly, width: tw, height: th, rx: 4, fill: c }, q);
        mk('text', { x: lx + 9, y: ly + fs + 1, fill: set ? '#fff' : '#0f172a', stroke: 'none', 'font-size': fs, 'font-weight': 600, 'font-family': 'Barlow, sans-serif', textLength: tw - 18, lengthAdjust: 'spacingAndGlyphs' }, q).textContent = n; return q;
      });
      const b = $$('.pick button', el); let k = 0;
      const show = i => { k = i; press(b, b[i]); boxes.forEach(q => q.classList.toggle('off', (i === 1 && q.dataset.set === '1') || (i === 2 && q.dataset.set === '0'))); };
      b.forEach((x, i) => x.addEventListener('click', () => show(i)));
      return every(2600, () => show((k + 1) % 3));
    },
    farcave(el) {
      const cv = $('.f-can', el), c = cv.getContext('2d'), say = $('.f-say', el), b = $$('.pick button', el);
      const slim = innerWidth < 700, W = slim ? 640 : 1200, H = slim ? 720 : 660, CX = W / 2, CY = H * .52, RX = slim ? 250 : 430, RY = slim ? 290 : 250, cw = 10, ch = 16, ramp = " .`',:;~-=+*ox%#&@"; cv.width = W; cv.height = H;
      const h = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }, sm = t => t * t * (3 - 2 * t);
      const n = (x, y) => { const a = Math.floor(x), d = Math.floor(y), u = sm(x - a), v = sm(y - d); return (h(a, d) * (1 - u) + h(a + 1, d) * u) * (1 - v) + (h(a, d + 1) * (1 - u) + h(a + 1, d + 1) * u) * v; };
      const f = (x, y) => n(x, y) * .5 + n(x * 2.1, y * 2.1) * .27 + n(x * 4.3, y * 4.3) * .15 + n(x * 9, y * 9) * .08;
      const put = (k, X, Y, v, r, g, bl) => { const s = ramp[clamp(v, 0, .999) * ramp.length | 0]; if (s === ' ') return; const m = .42 + v * .8; k.fillStyle = `rgb(${Math.min(255, r * m) | 0},${Math.min(255, g * m) | 0},${Math.min(255, bl * m) | 0})`; k.fillText(s, X, Y); };
      const font = k => { k.font = '14.5px "JetBrains Mono", monospace'; k.textBaseline = 'top'; };
      const rock = {}, inside = [];
      const build = warm => {
        const o = document.createElement('canvas'); o.width = W; o.height = H; const k = o.getContext('2d'); font(k);
        for (let y = 0; y * ch < H; y++) for (let x = 0; x < W / cw; x++) {
          const X = x * cw, Y = y * ch, dx = (X - CX) / RX, dy = (Y - CY) / RY, r = Math.hypot(dx, dy) + (f(Math.atan2(dy, dx) * 3 + 9, 2) - .5) * .5 + (f(X / 90, Y / 90) - .5) * .35;
          if (r < .9) { if (warm) inside.push([X, Y]); continue; }
          const e = f(X / 95 + f(X / 80, Y / 80) * 1.5, Y / 80), e2 = f((X - 14) / 95 + f((X - 14) / 80, (Y - 14) / 80) * 1.5, (Y - 14) / 80), lip = Math.exp(-(((r - 1) / .13) ** 2)), v = .1 + (.34 + (e - e2) * 3.2 + (e - .5) * .7) * (1.2 - clamp((r - .86) / .9) * .5) + lip * .3;
          const up = clamp(1 - Math.hypot((X - CX) / 640, (Y - (warm ? H - 40 : 60)) / 620));
          warm ? put(k, X, Y, v, 128 + lip * 110 + up * 95, 120 + lip * 30 + up * 8, 116 - lip * 30 - up * 50) : put(k, X, Y, v, 112 - lip * 20 - up * 20, 118 + lip * 50 + up * 30, 124 + lip * 110 + up * 80);
        }
        return o;
      };
      let warm = true, t = 0, id;
      const draw = () => {
        const key = warm ? 'w' : 'c'; rock[key] ||= build(warm); if (!warm && !inside.length) build(true);
        c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.drawImage(rock[key], 0, 0); font(c);
        for (const [X, Y] of inside) {
          const a = warm ? clamp((Y - CY - RY * .36) / 170) * clamp(1 - Math.abs(X - CX) / (RX * 1.1)) : clamp((CY - RY * .36 - Y) / 170) * clamp(1 - Math.abs(X - CX) / RX);
          if (a > .02) { const v = a * (.25 + f(X / 40, (Y + (warm ? t * 9 : -t * 3)) / 24) * 1.15); warm ? put(c, X, Y, v, 255, 90 + a * 90, 20) : put(c, X, Y, v, 120 + a * 80, 190 + a * 40, 255); }
          else if (warm && h(X + (Y + t * 16 | 0) * .37, 3) > .9965) put(c, X, Y, .6, 255, 120, 40);
        }
        t++;
      };
      const go = i => { warm = i === 0; press(b, b[i]); say.textContent = b[i].dataset.line; el.style.setProperty('--glow', warm ? '#ff6a1f' : '#3aa0ff'); draw(); };
      b.forEach((x, i) => x.addEventListener('click', () => go(i)));
      return { start() { go(warm ? 0 : 1); clearInterval(id); if (!calm.matches) id = setInterval(draw, 110); }, stop() { clearInterval(id); } };
    },
    // two sensors, two motors: a sensor that sees tape stops the motor on its own side
    'line-follower'(el) {
      const cv = $('.t-can', el), c = cv.getContext('2d'), b = $$('.pick button', el), slim = innerWidth < 700, W = slim ? 640 : 1200, H = slim ? 700 : 680, MM = slim ? 1.7 : 1.35; cv.width = W; cv.height = H;
      const D = slim ? 'M320 90H400A130 130 0 0 1 530 220C530 330 440 330 440 400S530 480 530 520A110 110 0 0 1 420 630H230A120 120 0 0 1 110 510V220A130 130 0 0 1 240 90Z' : 'M600 110H920A170 170 0 0 1 1090 280V390A170 170 0 0 1 920 560C780 560 760 440 600 440S420 560 280 560A170 170 0 0 1 110 390V280A170 170 0 0 1 280 110Z';
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'path'); line.setAttribute('d', D); const tape = new Path2D(D), n = 900, len = line.getTotalLength(), pt = Array.from({ length: n }, (_, i) => { const p = line.getPointAtLength(len * i / n); return [p.x * MM, p.y * MM]; });
      let x, y, a, k, L, R, lt, rt, trail, id, wait = 0; const at = i => pt[(i % n + n) % n];
      const set = i => { const p = at(i), q = at(i + 2); a = Math.atan2(q[1] - p[1], q[0] - p[0]); k = i; x = p[0] - 38 * Math.cos(a); y = p[1] - 38 * Math.sin(a); L = R = 0; trail = []; };
      const near = (px, py) => { let best = 1e9, bi = k; for (let j = -45; j <= 45; j++) { const p = at(k + j), d = Math.hypot(px - p[0], py - p[1]); if (d < best) { best = d; bi = k + j; } } return [best, bi]; };
      const step = dt => {
        const C = Math.cos(a), S = Math.sin(a), fx = x + 38 * C, fy = y + 38 * S; lt = near(fx + 28 * S, fy - 28 * C)[0] < 25.4; rt = near(fx - 28 * S, fy + 28 * C)[0] < 25.4;
        L += ((lt ? 0 : 205) - L) * dt / 0.14; R += ((rt ? 0 : 211) - R) * dt / 0.14; a += (L - R) / 160 * dt; x += (L + R) / 2 * C * dt; y += (L + R) / 2 * S * dt; const [d, i] = near(fx, fy); k = (i + n) % n; if (d > 120) set(k);
      };
      const draw = () => {
        c.clearRect(0, 0, W, H); c.lineWidth = 50.8 / MM; c.strokeStyle = '#141412'; c.stroke(tape); c.lineWidth = 3; c.strokeStyle = '#f2c230'; c.beginPath(); trail.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke();
        c.save(); c.translate(x / MM, y / MM); c.rotate(a); c.scale(1 / MM, 1 / MM); c.shadowColor = '#0006'; c.shadowBlur = 14; c.shadowOffsetY = 8;
        for (const [s, on] of [[-1, !lt], [1, !rt]]) { c.fillStyle = '#1b1b1b'; c.beginPath(); c.roundRect(-33, s * 80 - 12, 66, 24, 6); c.fill(); c.shadowColor = '#0000'; c.fillStyle = on ? '#f2c230' : '#6b675c'; c.fillRect(-20, s * 80 - 5, 40, 10); }
        c.fillStyle = '#2d2d2b'; c.beginPath(); c.roundRect(-70, -64, 100, 128, 8); c.fill(); c.fillStyle = '#c9354a'; for (let i = 0; i < 4; i++) c.fillRect(-64, -40 + i * 21, 34, 17); c.fillStyle = '#f3f0e6'; c.fillRect(-22, -46, 44, 92); c.fillStyle = '#222'; c.fillRect(-8, -14, 16, 28);
        for (const [s, on] of [[-1, lt], [1, rt]]) { c.fillStyle = '#2456c8'; c.fillRect(28, s * 28 - 7, 14, 14); c.fillStyle = on ? '#ff4433' : '#3ddc6a'; c.beginPath(); c.arc(40, s * 28, 8, 0, 7); c.fill(); } c.restore();
      };
      const push = s => { x += s * 14 * Math.sin(a); y -= s * 14 * Math.cos(a); draw(); }; b[0].addEventListener('click', () => push(1)); b[1].addEventListener('click', () => push(-1)); set(0); step(0); draw();
      return { start() { clearInterval(id); if (!calm.matches) id = setInterval(() => { for (let i = 0; i < 8; i++) step(1 / 120); if (++wait % 4 === 0) { trail.push([x / MM, y / MM]); if (trail.length > 60) trail.shift(); } draw(); }, 33); }, stop() { clearInterval(id); } };
    },
    'liquid-dispenser'(el) {
      const b = $$('.pick button', el), water = $('.q-water', el), drop = $('.q-drop', el), [l1, l2] = $$('.q-lcd span', el), seq = [2, 0, 3, 1, 4]; let ml = 0, goal = 0, id, rest = 0, turn = 0, auto = true;
      const draw = () => { const h = ml * 9.5; water.setAttribute('y', 230 - h); water.setAttribute('height', h); drop.style.opacity = ml < goal ? 1 : 0; l1.textContent = `Preset: ${goal} mL`; l2.textContent = ml < goal ? `Running ${ml.toFixed(1)}` : `Done ${ml.toFixed(1)}`; };
      const go = i => { press(b, b[i]); goal = +b[i].dataset.ml; ml = calm.matches ? goal : 0; rest = 0; draw(); };
      b.forEach((x, i) => x.addEventListener('click', () => { auto = false; go(i); })); go(2);
      return { start() { clearInterval(id); if (!calm.matches) id = setInterval(() => { if (ml < goal) { ml = Math.min(goal, ml + 0.16); draw(); } else if (auto && ++rest > 30) go(seq[++turn % 5]); }, 50); }, stop() { clearInterval(id); } };
    },
    // first press wins, the others are locked for seven seconds, then two short buzzes
    buzzer(el) {
      const b = $$('.z-row button', el), say = $('.z-say', el), bar = $('.z-time i', el), NAME = ['Red', 'Yellow', 'Blue']; let ac, id, t = 0, won = -1, auto = true, idle = 0;
      const buzz = (at, len) => { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + at; o.type = 'square'; o.frequency.value = 415; g.gain.setValueAtTime(0.05, s); g.gain.setValueAtTime(0, s + len); o.connect(g); g.connect(ac.destination); o.start(s); o.stop(s + len + 0.02); };
      const show = () => { b.forEach((x, i) => { x.classList.toggle('won', i === won); x.classList.toggle('locked', won >= 0 && i !== won); x.setAttribute('aria-disabled', String(won >= 0)); }); bar.style.transform = `scaleX(${won < 0 ? 0 : t / 7})`; };
      const hit = (i, loud) => { if (won >= 0) return; won = i; t = 7; idle = 0; say.textContent = `${NAME[i]} was first. The others are locked.`; if (loud) { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); buzz(0, 0.6); } show(); };
      b.forEach((x, i) => x.addEventListener('click', () => { auto = false; hit(i, true); })); show();
      return { start() { clearInterval(id); id = setInterval(() => { if (won >= 0) { t -= 0.1; if (t <= 0) { won = -1; idle = 0; say.textContent = 'Two short buzzes. Ready again.'; if (!auto) { buzz(0, 0.1); buzz(0.2, 0.1); } } show(); } else if (auto && !calm.matches && ++idle > 14) hit(Math.random() * 3 | 0, false); }, 100); }, stop() { clearInterval(id); } };
    },
    resize(el) {
      const cv = $('.r-can', el), c = cv.getContext('2d'), inp = $('input', el), out = $('output', el), W = 1280, H = 720; cv.width = W; cv.height = H;
      const s = document.createElement('canvas'); s.width = W; s.height = H; const k = s.getContext('2d'), small = document.createElement('canvas'), q = small.getContext('2d');
      const pic = new Image(); pic.onload = () => { k.drawImage(pic, 0, 0, W, H); draw(+inp.value); }; k.fillStyle = '#3a0f0a'; k.fillRect(0, 0, W, H);
      const N = [360, 480, 720, 1080, 1440], draw = v => {
        const i = Math.min(3, v | 0), p = Math.round(N[i] + (N[i + 1] - N[i]) * (v - i)), b = Math.max(1, 18 * Math.pow((1440 - p) / 1080, 1.35));
        small.width = Math.max(1, W / b | 0); small.height = Math.max(1, H / b | 0); q.imageSmoothingQuality = 'high'; q.drawImage(s, 0, 0, small.width, small.height);
        c.imageSmoothingEnabled = false; c.drawImage(small, 0, 0, W, H); out.textContent = p + 'p'; inp.setAttribute('aria-valuetext', p + 'p');
      };
      inp.addEventListener('input', () => { a.stop(); draw(+inp.value); }); draw(0); pic.src = 'showcase/live/castle.webp';
      let t = 0; const a = every(45, () => { t += .014; const v = (1 - Math.cos(t * 2)) * 2; inp.value = v; draw(v); }); return a;
    },
    lbelieve(el) {
      const box = $('.l-box', el), inp = $('input', el); let t = 0;
      const set = v => { box.style.setProperty('--n', 100 - v + '%'); };
      inp.addEventListener('input', () => { a.stop(); set(+inp.value); }); set(50);
      const a = every(40, () => { t += .018; const v = 50 + Math.sin(t) * 38; inp.value = v; set(v); }); return a;
    }
  };

  /* ---------- slideshow ---------- */
  const stage = $('.stage'), slides = $$('.slide', stage), tabs = $$('.tabs button', stage), play = $('#play');
  const LEN = () => Music.on ? 20000 : 9000; // slower while music plays, so a theme gets some time
  let dirty = true;
  const OWN = ['farcave', 'line-follower', 'liquid-dispenser', 'buzzer']; // scenes that keep running after a tap
  const live = slides.map(s => scenes[s.dataset.k](s));
  let at = -1, playing = !calm.matches, seen = true, clock = 0, last = 0;
  const show = (i, dir = 1, focus = false) => {
    i = (i + slides.length) % slides.length; if (i === at) return;
    if (at >= 0) { stage.classList.add('moved'); live[at].stop(); slides[at].classList.remove('on'); slides[at].classList.add('out'); slides[at].inert = true; const o = slides[at]; setTimeout(() => o.classList.remove('out'), 950); }
    at = i; clock = 0; wakeImages(slides[i]); if (document.readyState === 'complete') wakeImages(slides[(i + 1) % slides.length]); stage.style.setProperty('--dir', dir); slides[i].classList.remove('out'); slides[i].inert = false; void slides[i].offsetWidth; slides[i].classList.add('on');
    tabs.forEach((t, j) => j === i ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current')); if (focus) tabs[i].focus();
    if (seen && !document.hidden) live[i].start(); dirty = true;
  };
  const setPlay = v => { playing = v; play.setAttribute('aria-label', v ? 'Pause slideshow' : 'Play slideshow'); $('use', play).setAttribute('href', v ? '#i-pause' : '#i-play'); if (!v) tabs[at]?.style.setProperty('--t', 1); };
  const user = fn => { setPlay(false); fn(); };
  $('#prev').addEventListener('click', () => user(() => show(at - 1, -1))); $('#next').addEventListener('click', () => user(() => show(at + 1, 1)));
  tabs.forEach((t, i) => t.addEventListener('click', () => user(() => show(i, i < at ? -1 : 1)))); play.addEventListener('click', () => { clock = 0; setPlay(!playing); });
  $('.bar').addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); user(() => show(at + d, d, true)); } });
  // once someone plays with a slide it is theirs: the slideshow stops and the scene stops moving by itself
  slides.forEach((s, i) => s.addEventListener('pointerdown', e => { if (e.target.closest('button, input')) { setPlay(false); if (!OWN.includes(s.dataset.k)) live[i].stop(); } }));
  slides.forEach((s, i) => s.addEventListener('keydown', e => { if (e.target.closest('button, input') && e.key !== 'Tab') { setPlay(false); if (!OWN.includes(s.dataset.k)) live[i].stop(); } }));
  let sx = null, sy = 0; stage.addEventListener('pointerdown', e => { sx = e.target.closest('input, .bar') ? null : e.clientX; sy = e.clientY; });
  stage.addEventListener('pointerup', e => { if (sx === null) return; const d = e.clientX - sx; if (Math.abs(d) > 50 && Math.abs(d) > Math.abs(e.clientY - sy) * 1.4) user(() => show(at + (d < 0 ? 1 : -1), d < 0 ? 1 : -1)); sx = null; });
  stage.addEventListener('dragstart', e => e.preventDefault());
  const wake = () => { if (at < 0) return; seen && !document.hidden ? live[at].start() : live[at].stop(); };
  document.addEventListener('visibilitychange', wake);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }, { threshold: 0.15 }).observe(stage);
  addEventListener('load', () => { wakeImages(slides[at + 1]); if (saved() !== 'off') Music.warm(slides[at].dataset.k); });
  slides.forEach(s => { s.inert = true; }); setPlay(playing); show(0);

  /* ---------- projects: scrolling moves them, a halftone wave carries one into the next ---------- */
  const deck = $('.deck'), works = $$('.work', deck), rail = $$('.rail button', deck), railName = $('.rail p', deck), wash = $('.wash'), words = $$('.big span'), intro = $('.intro');
  const fits = matchMedia('(min-height: 560px)'), HEAD = 69, N = works.length, EDGE = 0.3; // EDGE: how much of a project's scroll is spent arriving, and again leaving
  const proj = works.filter(w => w.id), art = new Map(); // art: the dot pictures of the story chapters
  let card = -1, tone = '', pos = null, goal = 0, jump = null, heading = 1, lastY = scrollY, touching = false, restId;
  const isOn = () => deck.classList.contains('on');
  const step = () => (deck.offsetHeight - (innerHeight - HEAD)) / N, top = () => deck.getBoundingClientRect().top + scrollY - HEAD;
  const load = i => { if (works[i]) { const wait = $$('img[data-src]', works[i]); $$('img', works[i]).forEach(m => { m.loading = 'eager'; }); wakeImages(works[i]); wait.forEach(m => m.decode?.().catch(() => {})); } };
  const pick = i => {
    if (i === card) return;
    if (works[card]) works[card].inert = true;
    card = i; const now = works[i]; if (!now) return;
    load(i); load(i + 1); load(i - 1); now.inert = false; railName.textContent = now.dataset.group; deck.style.setProperty('--hue', now.style.getPropertyValue('--hue')); railName.classList.toggle('big', !now.id);
    rail.forEach((b, j) => proj[j] === now ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
  };
  const visible = (...list) => works.forEach((w, i) => w.classList.toggle('now', list.includes(i)));
  // each symbol is drawn once, turned into the same number of dots, and the dots travel from one symbol to the next
  const DOTS = 170, SYMBOL = {
    phone: c => { c.roundRect(29, 6, 42, 88, 8); c.roundRect(36, 17, 28, 60, 2); c.moveTo(54, 85.5); c.arc(50, 85.5, 4, 0, 7); },
    pencil: c => { c.moveTo(10, 90); c.lineTo(17, 64); c.lineTo(36, 83); c.closePath(); c.moveTo(22, 59); c.lineTo(61, 20); c.lineTo(80, 39); c.lineTo(41, 78); c.closePath(); c.moveTo(66, 15); c.lineTo(74, 7); c.lineTo(93, 26); c.lineTo(85, 34); c.closePath(); },
    sun: c => { c.arc(50, 50, 20, 0, 7); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, x = Math.cos(a), y = Math.sin(a), p = (r, s) => [50 + x * r - y * s, 50 + y * r + x * s]; c.moveTo(...p(29, -4.5)); c.lineTo(...p(46, -4.5)); c.lineTo(...p(46, 4.5)); c.lineTo(...p(29, 4.5)); c.closePath(); } },
    chip: c => { c.roundRect(27, 8, 46, 84, 5); c.moveTo(56.5, 17); c.arc(50, 17, 6.5, 0, 7); for (let i = 0; i < 5; i++) { c.rect(9, 17 + i * 15, 14, 7); c.rect(77, 17 + i * 15, 14, 7); } },
    pad: c => { c.moveTo(28, 26); c.lineTo(72, 26); c.bezierCurveTo(92, 26, 99, 58, 96, 74); c.bezierCurveTo(93, 86, 82, 84, 75, 74); c.lineTo(68, 64); c.lineTo(32, 64); c.lineTo(25, 74); c.bezierCurveTo(18, 84, 7, 86, 4, 74); c.bezierCurveTo(1, 58, 8, 26, 28, 26); c.closePath(); c.rect(26, 36, 6, 6); c.rect(20, 42, 18, 6); c.rect(26, 48, 6, 6); for (const [x, y] of [[64, 45], [72, 37], [72, 53], [80, 45]]) { c.moveTo(x + 3.6, y); c.arc(x, y, 3.6, 0, 7); } }
  };
  const spots = name => {
    if (art.has(name)) return art.get(name);
    const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), S = 4, all = []; c.canvas.width = c.canvas.height = 100 * S; c.scale(S, S); c.beginPath(); SYMBOL[name](c); c.fill('evenodd');
    const d = c.getImageData(0, 0, 100 * S, 100 * S).data; for (let y = 2, r = 0; y < 100; y += 3.3, r++) for (let x = r % 2 ? 3.9 : 2; x < 100; x += 3.81) if (d[((y * S | 0) * 100 * S + (x * S | 0)) * 4 + 3] > 127) all.push([x, y]);
    // ordered around the middle, so dots take short, swirling paths
    all.sort((p, q) => Math.atan2(p[1] - 50, p[0] - 50) - Math.atan2(q[1] - 50, q[0] - 50)); const out = Array.from({ length: DOTS * 2 }, (_, i) => all[Math.floor(i * all.length / (DOTS * 2))]); art.set(name, out); return out;
  };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const morph = (w, t) => {
    const cv = $('canvas', w), z = Math.round(cv.clientWidth * Math.min(2, devicePixelRatio || 1)); if (!z) return; if (cv.width !== z) cv.width = cv.height = z;
    const c = cv.getContext('2d'), A = spots(w.dataset.a), B = spots(w.dataset.b), u = clamp((t - 0.16) / 0.34), from = rgb(w.dataset.from), to = rgb(w.dataset.accent), k = z / 100, mid = Math.sin(u * Math.PI);
    c.clearRect(0, 0, z, z); c.lineWidth = 0.55 * k; c.strokeStyle = `rgb(${from.map((v, i) => Math.round(v + (to[i] - v) * u))})`; c.beginPath();
    for (let i = 0; i < A.length; i++) {
      const s = clamp(u * 1.5 - (i % 97) / 97 * 0.5), e = s * s * (3 - 2 * s), sw = Math.sin(e * Math.PI) * 7, a = i * 2.4, x = (A[i][0] + (B[i][0] - A[i][0]) * e + Math.cos(a) * sw) * k, y = (A[i][1] + (B[i][1] - A[i][1]) * e + Math.sin(a) * sw) * k, r = (1.95 - 0.5 * mid * (i % 3 / 2)) * k, h = r * 0.866;
      c.moveTo(x, y - r); c.lineTo(x + h, y - r / 2); c.lineTo(x + h, y + r / 2); c.lineTo(x, y + r); c.lineTo(x - h, y + r / 2); c.lineTo(x - h, y - r / 2); c.closePath();
    }
    c.stroke();
  };
  const outEase = x => 1 - (1 - x) ** 3, inEase = x => x * x;
  const pose = (i, into, out, t, clip = 'none') => { const s = works[i].style; s.setProperty('--in', outEase(into).toFixed(4)); s.setProperty('--out', inEase(out).toFixed(4)); s.setProperty('--t', t.toFixed(4)); s.maskImage = clip; if (!works[i].id) morph(works[i], t); };

  // a band of hollow hexagons around the line y: full size on the line, smaller and smaller away from it
  const dots = $('.dots', deck), ink = dots.getContext('2d'); let inked = false;
  const band = (line, reach, color) => {
    railName.classList.toggle('hush', line !== null);
    if (line === null) { if (inked) { ink.clearRect(0, 0, dots.width, dots.height); inked = false; } return; }
    const W = dots.clientWidth, H = dots.clientHeight; if (dots.width !== W || dots.height !== H) { dots.width = W; dots.height = H; }
    const g = W < 700 ? 15 : 22, w = g * 1.732; ink.clearRect(0, 0, W, H); ink.strokeStyle = color; ink.globalAlpha = 0.7; ink.lineWidth = W < 700 ? 1.3 : 1.8; ink.beginPath(); inked = true;
    for (let r = Math.max(0, Math.floor((line - reach) / g / 1.5)), end = Math.min(H + g, line + reach); r * g * 1.5 <= end; r++) {
      const y = r * g * 1.5, k = Math.min(1, (1 - Math.abs(y - line) / reach) * 1.35); if (k < 0.08) continue; const s = g * 0.9 * k, h = s * 0.866;
      for (let x = r % 2 ? w / 2 : 0; x <= W + w; x += w) { ink.moveTo(x, y - s); ink.lineTo(x + h, y - s / 2); ink.lineTo(x + h, y + s / 2); ink.lineTo(x, y + s); ink.lineTo(x - h, y + s / 2); ink.lineTo(x - h, y - s / 2); ink.closePath(); }
    }
    ink.stroke();
  };
  // s runs from 0 (all of project a) to 1 (all of project b); going down the page the line climbs, going up it falls
  const cross = (a, b, s, ta = 0.5, tb = 0.5, climbs = true) => {
    const H = dots.clientHeight || innerHeight, reach = H * 0.46, span = H + reach * 2, line = climbs ? H + reach - span * s : -reach + span * s;
    visible(a, b); pick(s < 0.5 ? a : b);
    const f = H * 0.2, L = (line - f).toFixed(1), U = (line + f).toFixed(1), above = `linear-gradient(#000 ${L}px, #0000 ${U}px)`, below = `linear-gradient(#0000 ${L}px, #000 ${U}px)`; // see-through hexagons need a soft edge behind them
    pose(a, 1, s, ta, climbs ? above : below); pose(b, s, 0, tb, climbs ? below : above); band(line, reach, works[b].dataset.accent);
  };
  // everything on screen follows one number: how far into the projects the page is scrolled
  const paint = () => {
    if (pos < -1.6) { visible(); pick(-1); band(null); return; }
    const b = Math.round(pos), d = pos - b;
    if (b > 0 && b < N && Math.abs(d) < EDGE) { cross(b - 1, b, (d + EDGE) / (2 * EDGE), clamp(1 + d), clamp(d)); return; }
    const i = Math.min(N - 1, Math.max(0, Math.floor(pos))); visible(i); pick(i); pose(i, i ? 1 : clamp(1 + pos / 0.95), 0, clamp(pos - i)); band(null);
  };
  const move = dt => {
    if (!isOn()) return;
    if (jump) { // a click on the marks or the menu: the same wave, played by itself
      jump.s = Math.min(1, jump.s + dt / 720); const { from, to, s } = jump, e = s < 0.5 ? 2 * s * s : 1 - 2 * (1 - s) ** 2;
      if (from >= 0) cross(from, to, e, 0.5, 0.5, to > from); else { visible(to); pick(to); pose(to, s, 0, 0.5); }
      if (s >= 1) { jump = null; pos = goal; paint(); dirty = true; } return;
    }
    if (pos === null) pos = goal; if (pos === goal) return;
    pos += (goal - pos) * (1 - Math.exp(-dt / 85)); if (Math.abs(goal - pos) < 0.0008) pos = goal; paint(); // glide instead of stepping with the wheel
  };
  const goTo = id => {
    const i = works.findIndex(w => w.id === id); if (i < 0) return; load(i);
    const y = isOn() ? top() + step() * (i + 0.5) : works[i].getBoundingClientRect().top + scrollY - HEAD;
    if (isOn() && i !== card) jump = { from: card, to: i, s: 0 };
    document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, y); document.documentElement.style.scrollBehavior = ''; goal = i + 0.5;
  };
  rail.forEach((b, i) => b.addEventListener('click', () => goTo(proj[i].id)));
  // if scrolling stops halfway through a wave, finish it in the direction it was going
  const rest = () => {
    if (!isOn() || touching || jump || menu.open) return; const b = Math.round(goal), d = goal - b; if (b < 1 || b > N - 1 || Math.abs(d) >= EDGE) return;
    scrollTo({ top: top() + step() * (b + (heading > 0 ? EDGE + 0.12 : -EDGE - 0.12)), behavior: 'smooth' });
  };
  const mode = () => {
    const on = fits.matches && !calm.matches; if (on === isOn() && pos !== null) return;
    if (!on) wakeImages(deck);
    deck.classList.toggle('on', on); works.forEach(w => { w.classList.remove('now'); w.inert = on; w.style.maskImage = ''; }); card = -1; pos = null; jump = null; dirty = true; if (!on) works.forEach(w => { if (!w.id) morph(w, 1); });
  };
  const tune = w => w ? w.id || w.dataset.play : null; // a chapter already plays the theme of the project it leads to
  const onScroll = () => {
    const vh = innerHeight, r = deck.getBoundingClientRect(); let now = '#07090d';
    if (scrollY !== lastY) { heading = scrollY > lastY ? 1 : -1; lastY = scrollY; }
    if (isOn()) {
      goal = (HEAD - r.top) / step(); if (pos === null) { pos = goal; paint(); }
      if (r.top < vh * 0.55 && r.bottom > vh * 0.45 && works[card]) now = works[card].dataset.tone;
    }
    // music follows what fills the screen: a slide, then a project, then quiet at the end
    if (r.top < vh * 0.5) Music.play(r.bottom < vh * 0.5 ? null : tune(isOn() ? (jump ? works[jump.to] : works[card]) : works.find(w => w.getBoundingClientRect().bottom > vh * 0.5))); else Music.play(slides[at].dataset.k);
    if (now !== tone) wash.style.setProperty('--tone', tone = now);
    if (!calm.matches) {
      stage.style.setProperty('--sy', clamp(scrollY / vh).toFixed(4)); intro.style.setProperty('--iv', outEase(clamp((vh - intro.getBoundingClientRect().top - vh * 0.1) / (vh * 0.55))).toFixed(4));
      for (const s of words) { const q = s.getBoundingClientRect(); s.style.setProperty('--on', clamp((vh * 0.88 - q.top) / (vh * 0.36)).toFixed(3)); }
    }
  };
  const moved = () => { dirty = true; clearTimeout(restId); restId = setTimeout(rest, 240); };
  addEventListener('scroll', moved, { passive: true }); addEventListener('resize', () => { dirty = true; });
  addEventListener('touchstart', () => { touching = true; }, { passive: true }); for (const e of ['touchend', 'touchcancel']) addEventListener(e, () => { touching = false; moved(); }, { passive: true });
  fits.addEventListener('change', mode); calm.addEventListener('change', mode); mode();
  const fromHash = () => { if (location.hash.length > 1) goTo(location.hash.slice(1)); };
  addEventListener('load', () => { fromHash(); dirty = true; }); addEventListener('hashchange', fromHash);
  const frame = now => {
    const dt = Math.min(100, now - last); last = now;
    if (playing && seen && !document.hidden && !menu.open) { clock += dt; tabs[at].style.setProperty('--t', clamp(clock / LEN()).toFixed(3)); if (clock >= LEN()) show(at + 1, 1); }
    if (dirty) { dirty = false; onScroll(); }
    const was = card; move(dt); if (card !== was) dirty = true;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  /* ---------- numbers: counted up, then refreshed from GitHub ---------- */
  const fmt = n => Math.round(n).toLocaleString('en-US'), nums = $$('.nums dd');
  const count = (el, to) => { const from = +el.dataset.now || 0; el.dataset.now = to; if (calm.matches) { el.textContent = fmt(to); return; } const t0 = performance.now(); const step = t => { const k = clamp((t - t0) / 1300), v = from + (to - from) * (1 - (1 - k) ** 3); if (+el.dataset.now !== to) return; el.textContent = fmt(v); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); };
  let shown = false; new IntersectionObserver(([e], o) => { if (e.isIntersecting) { shown = true; o.disconnect(); nums.forEach(n => count(n, +n.dataset.to)); } }, { threshold: 0.35 }).observe($('.nums'));
  const apply = d => {
    for (const k of ['downloads', 'stars']) { const el = $(`[data-n="${k}"]`); if (d[k] >= +el.dataset.to * 0.98) { el.dataset.to = d[k]; if (shown) count(el, d[k]); } }
    for (const [repo, v] of Object.entries(d.repos)) { const el = $(`[data-repo="${repo}"]`); if (el) el.textContent = [v.dl > 1 ? fmt(v.dl) + ' downloads' : '', v.stars > 1 ? v.stars + ' stars' : ''].filter(Boolean).join(', '); }
    const l = $('.live'); l.classList.add('ok'); l.textContent = 'Downloads and stars are live from GitHub.';
  };
  (async () => {
    try {
      const c = JSON.parse(sessionStorage.getItem('gh-live') || 'null'); if (c && Date.now() - c.t < 36e5) return apply(c.d);
      const get = async u => { const r = await fetch('https://api.github.com/' + u, { signal: AbortSignal.timeout(9000) }); if (!r.ok) throw r.status; return r.json(); };
      const list = (await get('users/Arglax/repos?per_page=100')).filter(r => !r.fork), d = { downloads: 0, stars: 0, repos: {} };
      const has = ['Mobile-WuWa-Config', 'WuWa-Mobile-Config-Patcher', 'MVS', 'DQ', 'MVA', 'WuWaLab', 'Custom-Metadata-Builder', 'Farcave', 'solar-dashboard'];
      list.forEach(r => { d.stars += r.stargazers_count; d.repos[r.name] = { stars: r.stargazers_count, dl: 0 }; });
      await Promise.all(has.filter(n => d.repos[n]).map(async n => { const rel = await get(`repos/Arglax/${n}/releases?per_page=100`); const s = rel.flatMap(r => r.assets).reduce((a, x) => a + x.download_count, 0); d.repos[n].dl = s; d.downloads += s; }));
      sessionStorage.setItem('gh-live', JSON.stringify({ t: Date.now(), d })); apply(d);
    } catch { /* the saved numbers stay */ }
  })();

  /* ---------- music ---------- */
  const mb = $('#music'), toast = $('#toast'); let toastId;
  function saved(v) { try { return v === undefined ? localStorage.getItem('sound') : localStorage.setItem('sound', v); } catch { return null; } };
  const say = t => { toast.textContent = t; toast.classList.add('show'); clearTimeout(toastId); toastId = setTimeout(() => toast.classList.remove('show'), 4200); };
  const music = v => { v ? Music.start() : Music.stop(); mb.setAttribute('aria-pressed', String(v)); mb.classList.remove('ask'); };
  mb.addEventListener('click', () => { const v = !Music.on; music(v); saved(v ? 'on' : 'off'); say(v ? 'Music is on. Each project has its own.' : 'Music is off.'); });
  // browsers only allow sound after a tap, click or key press, so the first one starts it (unless it was turned off before)
  const first = e => {
    if (e.type === 'keydown' && ['Tab', 'Shift', 'Control', 'Alt', 'Meta', 'Escape'].includes(e.key)) return;
    if (e.target.closest?.('#music, a[href^="http"], a[href$=".html"]')) return;
    removeEventListener('click', first, true); removeEventListener('keydown', first, true); if (saved() === 'off' || Music.on) return;
    music(true); say('Music is on. Tap Music to turn it off.');
  };
  addEventListener('click', first, true); addEventListener('keydown', first, true);
  if (saved() !== 'off') { if (Music.allowed()) music(true); else { mb.classList.add('ask'); setTimeout(() => { if (!Music.on) say('Tap anywhere to play music.'); }, 1200); } } document.addEventListener('visibilitychange', () => Music.hush(document.hidden));

  /* ---------- larger picture ---------- */
  const view = $('#shot-view'), big = $('img', view);
  $$('[data-shot]').forEach(a => a.addEventListener('click', e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); big.src = a.href; big.alt = $('img', a).alt; view.showModal(); }));
  view.addEventListener('click', () => view.close());
})();
