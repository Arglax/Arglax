/* Soft background music, one small original theme per project (showcase/music/*.json, each loaded only when needed).
   Music.play(key) crossfades to a theme, Music.play(null) fades out. */
const Music = (() => {
  const LEN = /*LEN*/{"brewlytics": 41.14286, "config-patcher": 36.92308, "cvlytics": 34.28571, "dreamquest": 51.42857, "farcave": 38.4, "lbelieve": 35.12195, "metadata-builder": 37.89474, "mvs": 51.89189, "resize": 40, "solar-dashboard": 43.63636, "wuwa-configs": 30.96774, "line-follower": 38.4, "liquid-dispenser": 37.89474, "buzzer": 33.10345}/*END*/, VOL = 0.7, OVER = 0.6;
  let ctx, out, now = null, want = null, on = false, swap; const files = new Map(), raw = new Map();
  // The themes are stored as text, because download managers take .mp3 files away from the page. They load ahead of the pictures.
  const ask = async (key, left = 2) => {
    try {
      const r = await fetch(`showcase/music/${key}.json`, { priority: 'high', cache: left < 2 ? 'reload' : 'default' }), s = atob(await r.json()), b = new Uint8Array(s.length);
      if (!r.ok || s.length < 1000) throw new Error('empty'); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b.buffer;
    } catch (e) { if (!left) throw e; await new Promise(r => setTimeout(r, 500)); return ask(key, left - 1); }
  };
  const bytes = key => { if (!raw.has(key)) raw.set(key, ask(key).catch(e => { raw.delete(key); throw e; })); return raw.get(key); };
  const get = key => { if (!files.has(key)) files.set(key, bytes(key).then(b => ctx.decodeAudioData(b)).then(b => { raw.delete(key); return b; }).catch(e => { files.delete(key); raw.delete(key); throw e; })); return files.get(key); };
  // each file is one loop plus a little of the next one, so the seam is a short crossfade between equal sounds
  const loop = v => {
    const s = ctx.createBufferSource(), g = ctx.createGain(), t = v.next; s.buffer = v.buf; s.connect(g); g.connect(v.gain);
    g.gain.setValueAtTime(v.first ? 1 : 0, t); if (!v.first) g.gain.linearRampToValueAtTime(1, t + OVER); g.gain.setValueAtTime(1, t + v.len); g.gain.linearRampToValueAtTime(0, t + v.len + OVER);
    s.start(t); s.stop(t + v.len + OVER + 0.05); v.src.push(s); if (v.src.length > 2) v.src.shift(); v.first = false; v.next = t + v.len; s.onended = () => { if (!v.dead) loop(v); };
  };
  const fade = (v, to, sec) => { const g = v.gain.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(to, t + sec); };
  const end = (v, sec) => { v.dead = true; fade(v, 0, sec); setTimeout(() => v.src.forEach(s => { try { s.stop(); } catch { /* already over */ } }), sec * 1000 + 100); };
  const change = async () => {
    if (!on || (now && now.key === want)) return; if (now) { end(now, 1.2); now = null; } if (!want) return;
    const key = want; let buf; try { buf = await get(key); } catch { return; } if (!on || want !== key || now) return;
    now = { key, buf, len: LEN[key], gain: ctx.createGain(), src: [], first: true, next: ctx.currentTime + 0.05 }; now.gain.gain.value = 0; now.gain.connect(out); loop(now); loop(now); fade(now, 1, 1.6);
  };
  return {
    get on() { return on; }, get key() { return now?.key ?? null; }, get context() { return ctx; },
    // must be called from a tap, click or key press: browsers do not allow sound before that
    start() { on = true; if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); out.gain.value = VOL; out.connect(ctx.destination); } ctx.resume(); change(); },
    // true if this browser lets the page play sound right away
    allowed() { try { const c = new (window.AudioContext || window.webkitAudioContext)(), ok = c.state === 'running'; c.close(); return ok; } catch { return false; } },
    stop() { on = false; if (now) { end(now, 0.35); now = null; } },
    // waits a moment, so skipping past a project does not start its music
    play(key) { if (key === want) return; want = key; clearTimeout(swap); swap = setTimeout(change, 260); },
    warm(key) { bytes(key).catch(() => {}); }, // fetch ahead, so the first click is heard at once
    tap(node) { out?.connect(node); }, // lets a meter listen
    hush(quiet) { if (ctx && on) quiet ? ctx.suspend() : ctx.resume(); }
  };
})();
