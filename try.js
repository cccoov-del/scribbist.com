/* Scribbist "try it" pad: a tiny handwriting calculator that runs entirely in the browser.
   Reads digits, + − × ÷, =, brackets and a decimal point; nothing is sent anywhere. */
(() => {
  'use strict';

  // ---------- glyph templates (unit box, y down: 0 = top, 1 = baseline) ----------
  const CIRCLE0 = [[0.38, 0], [0.12, 0.12], [0.03, 0.5], [0.12, 0.88], [0.36, 1], [0.6, 0.88], [0.68, 0.5], [0.6, 0.12], [0.38, 0], [0.3, 0.04]];
  const NINE_HEAD = [[0.6, 0.3], [0.42, 0.04], [0.14, 0.08], [0.08, 0.32], [0.3, 0.5], [0.58, 0.38], [0.62, 0.2]];
  const T = {
    '0': [[CIRCLE0]],
    '1': [
      [[[0.3, 0], [0.3, 0.5], [0.3, 1]]],
      [[[0.08, 0.2], [0.24, 0.08], [0.36, 0], [0.36, 0.5], [0.36, 1]]],
      [[[0.1, 0.2], [0.35, 0], [0.35, 0.5], [0.35, 1]], [[0.05, 1], [0.35, 1], [0.65, 1]]],
    ],
    '2': [
      [[[0.04, 0.24], [0.18, 0.05], [0.42, 0], [0.62, 0.1], [0.66, 0.3], [0.5, 0.55], [0.24, 0.8], [0.02, 1], [0.36, 0.98], [0.72, 0.98]]],
      [[[0.05, 0.3], [0.2, 0.05], [0.45, 0], [0.65, 0.15], [0.62, 0.4], [0.3, 0.75], [0.05, 1], [0.18, 0.88], [0.4, 0.95], [0.72, 1]]],
    ],
    '3': [
      [[[0.05, 0.12], [0.3, 0], [0.55, 0.05], [0.62, 0.22], [0.46, 0.42], [0.28, 0.47], [0.5, 0.52], [0.68, 0.67], [0.64, 0.88], [0.4, 1], [0.12, 0.96], [0, 0.86]]],
      [[[0.05, 0.05], [0.6, 0.02], [0.3, 0.42], [0.58, 0.5], [0.68, 0.72], [0.55, 0.95], [0.3, 1], [0.05, 0.9]]],
    ],
    '4': [
      [[[0.44, 0], [0.24, 0.36], [0.02, 0.68], [0.4, 0.68], [0.8, 0.66]], [[0.6, 0], [0.58, 0.5], [0.57, 1]]],
      [[[0.55, 1], [0.55, 0.5], [0.55, 0], [0.25, 0.35], [0, 0.65], [0.4, 0.65], [0.75, 0.65]]],
      [[[0.1, 0], [0.07, 0.3], [0.05, 0.6], [0.4, 0.6], [0.72, 0.6]], [[0.55, 0.15], [0.55, 0.6], [0.55, 1]]],
    ],
    '5': [
      [[[0.14, 0], [0.1, 0.44], [0.36, 0.37], [0.6, 0.45], [0.7, 0.68], [0.6, 0.9], [0.35, 1], [0.04, 0.92]], [[0.14, 0], [0.42, 0], [0.7, -0.01]]],
      [[[0.68, 0], [0.4, 0], [0.14, 0], [0.1, 0.44], [0.36, 0.37], [0.6, 0.45], [0.7, 0.68], [0.6, 0.9], [0.35, 1], [0.04, 0.92]]],
    ],
    '6': [[[[0.6, 0.02], [0.3, 0.2], [0.1, 0.55], [0.15, 0.88], [0.38, 1], [0.62, 0.88], [0.65, 0.63], [0.42, 0.5], [0.18, 0.6], [0.1, 0.74]]]],
    '7': [
      [[[0, 0.02], [0.36, 0], [0.72, 0], [0.52, 0.4], [0.32, 1]]],
      [[[0, 0.02], [0.36, 0], [0.72, 0], [0.52, 0.4], [0.32, 1]], [[0.25, 0.5], [0.5, 0.5], [0.75, 0.48]]],
      [[[0, 0.02], [0.36, 0], [0.72, 0]], [[0.72, 0], [0.52, 0.45], [0.36, 1]]],
    ],
    '8': [
      [[[0.6, 0.15], [0.35, 0], [0.1, 0.12], [0.15, 0.35], [0.5, 0.55], [0.68, 0.78], [0.5, 1], [0.18, 0.98], [0.05, 0.78], [0.3, 0.55], [0.6, 0.35], [0.62, 0.16]]],
      [[[0.34, 0], [0.12, 0.1], [0.1, 0.3], [0.34, 0.46], [0.56, 0.3], [0.54, 0.1], [0.34, 0]], [[0.34, 0.46], [0.06, 0.6], [0.04, 0.85], [0.34, 1], [0.64, 0.85], [0.62, 0.6], [0.34, 0.46]]],
    ],
    '9': [
      [NINE_HEAD.concat([[0.6, 0.6], [0.5, 1]])],
      [NINE_HEAD, [[0.62, 0.1], [0.62, 0.55], [0.6, 1]]],
      [NINE_HEAD.concat([[0.62, 0.6], [0.62, 1]])],
    ],
    '+': [[[[0, 0.5], [0.32, 0.5], [0.64, 0.49]], [[0.32, 0.18], [0.32, 0.5], [0.32, 0.82]]]],
    '−': [[[[0, 0.5], [0.3, 0.5], [0.6, 0.49]]]],
    '×': [
      [[[0, 0], [0.32, 0.31], [0.62, 0.62]], [[0.62, 0], [0.31, 0.32], [0, 0.62]]],
      [[[0, 0], [0.62, 0.62]], [[0, 0.62], [0.62, 0]]],
    ],
    '÷': [[[[0, 0.5], [0.3, 0.5], [0.6, 0.49]], [[0.3, 0.2], [0.31, 0.22]], [[0.3, 0.8], [0.31, 0.82]]]],
    '=': [[[[0, 0.38], [0.3, 0.38], [0.6, 0.37]], [[0, 0.62], [0.3, 0.62], [0.6, 0.61]]]],
    '(': [[[[0.34, 0], [0.1, 0.3], [0.04, 0.55], [0.1, 0.8], [0.34, 1.1]]]],
    ')': [[[[0, 0], [0.24, 0.3], [0.3, 0.55], [0.24, 0.8], [0, 1.1]]]],
  };

  // ---------- $P point-cloud recogniser ----------
  const N = 32;
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

  function spline(pts, per = 6) {
    if (pts.length < 3) return pts;
    const p = [pts[0], ...pts, pts[pts.length - 1]];
    const out = [];
    for (let i = 1; i < p.length - 2; i++) {
      const [p0, p1, p2, p3] = [p[i - 1], p[i], p[i + 1], p[i + 2]];
      for (let k = 0; k < per; k++) {
        const t = k / per, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)));
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }

  function resample(strokes) {
    let total = 0;
    for (const s of strokes) for (let i = 1; i < s.length; i++) total += dist(s[i - 1], s[i]);
    const step = total / (N - 1) || 1;
    const out = [];
    let acc = 0;
    for (const s0 of strokes) {
      const s = s0.slice();
      out.push(s[0]);
      for (let i = 1; i < s.length; i++) {
        const d = dist(s[i - 1], s[i]);
        if (acc + d >= step && d > 0) {
          const t = (step - acc) / d;
          const q = [s[i - 1][0] + t * (s[i][0] - s[i - 1][0]), s[i - 1][1] + t * (s[i][1] - s[i - 1][1])];
          out.push(q);
          s.splice(i, 0, q);
          acc = 0;
        } else acc += d;
      }
    }
    while (out.length < N) out.push(out[out.length - 1]);
    return out.slice(0, N);
  }

  function normalize(pts) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    const sc = Math.max(x1 - x0, y1 - y0) || 1;
    let cx = 0, cy = 0;
    const q = pts.map(([x, y]) => [(x - x0) / sc, (y - y0) / sc]);
    for (const [x, y] of q) { cx += x; cy += y; }
    cx /= q.length; cy /= q.length;
    return q.map(([x, y]) => [x - cx, y - cy]);
  }

  function cloudDistance(a, b, start) {
    const matched = new Array(N).fill(false);
    let sum = 0, i = start;
    do {
      let best = Infinity, idx = -1;
      for (let j = 0; j < N; j++) if (!matched[j]) { const d = dist(a[i], b[j]); if (d < best) { best = d; idx = j; } }
      matched[idx] = true;
      const w = 1 - ((i - start + N) % N) / N;
      sum += w * best;
      i = (i + 1) % N;
    } while (i !== start);
    return sum;
  }

  function match(a, b) {
    const step = Math.floor(Math.sqrt(N));
    let best = Infinity;
    for (let i = 0; i < N; i += step) best = Math.min(best, cloudDistance(a, b, i), cloudDistance(b, a, i));
    return best;
  }

  const aspectOf = (strokes) => {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const s of strokes) for (const [x, y] of s) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    return Math.log((y1 - y0 + 0.05) / (x1 - x0 + 0.05));
  };

  // Templates, with slanted and stretched copies so different hands still match.
  const TEMPLATES = [];
  for (const [sym, forms] of Object.entries(T)) {
    for (const form of forms) {
      for (const slant of [-0.12, 0.05, 0.22]) {
        for (const sx of [0.8, 1.15]) {
          const strokes = form.map((s) => spline(s).map(([x, y]) => [(x + slant * (1 - y)) * sx, y]));
          TEMPLATES.push({ sym, n: form.length, aspect: aspectOf(strokes), cloud: normalize(resample(strokes)) });
        }
      }
    }
  }

  // Each stroke gets an id so groups that were already read are not read again.
  const ids = new WeakMap();
  let nextId = 1;
  const idOf = (s) => { if (!ids.has(s)) ids.set(s, nextId++); return ids.get(s); };
  const memo = new Map();

  function classify(strokes) {
    const key = strokes.map(idOf).join(',');
    if (memo.has(key)) return memo.get(key);
    const r = classifyNow(strokes);
    if (memo.size > 3000) memo.clear();
    memo.set(key, r);
    return r;
  }

  function classifyNow(strokes) {
    const cloud = normalize(resample(strokes));
    const aspect = aspectOf(strokes);
    const best = {};
    for (const t of TEMPLATES) {
      let d = match(cloud, t.cloud);
      d += 0.9 * Math.abs(aspect - t.aspect) ** 1.3;
      d += 0.6 * Math.abs(strokes.length - t.n);
      if (!(t.sym in best) || d < best[t.sym]) best[t.sym] = d;
    }
    return Object.entries(best).sort((a, b) => a[1] - b[1]);
  }

  // ---------- reading a line ----------
  const box = (strokes) => {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const s of strokes) for (const [x, y] of s) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 };
  };

  function crosses(a, b) {
    const cross = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
    const sa = a.length > 40 ? a.filter((_, k) => k % 3 === 0 || k === a.length - 1) : a;
    const sb = b.length > 40 ? b.filter((_, k) => k % 3 === 0 || k === b.length - 1) : b;
    for (let i = 1; i < sa.length; i++) for (let j = 1; j < sb.length; j++) {
      const p1 = sa[i - 1], p2 = sa[i], q1 = sb[j - 1], q2 = sb[j];
      if (cross(p1, p2, q1) * cross(p1, p2, q2) < 0 && cross(q1, q2, p1) * cross(q1, q2, p2) < 0) return true;
    }
    return false;
  }

  /** strokes: arrays of [x, y]; rowH: height of the ruled row. Returns the symbols left to right. */
  function readLine(strokes, rowH) {
    const items = strokes.map((s) => ({ s, b: box([s]) })).sort((a, b) => a.b.x0 - b.b.x0);
    const n = items.length;
    const dot = (b) => Math.max(b.w, b.h) < rowH * 0.12;
    // Best reading of items[0..i), trying groups of 1–3 neighbouring strokes that overlap.
    const best = [{ cost: 0, syms: [] }];
    for (let i = 1; i <= n; i++) {
      best[i] = { cost: Infinity, syms: [] };
      for (let k = 1; k <= Math.min(3, i); k++) {
        const g = items.slice(i - k, i);
        const gb = box(g.map((it) => it.s));
        if (k > 1) {
          // Every stroke must overlap the rest horizontally, or be a dot sitting over a dash (÷).
          let ok = true;
          for (const it of g) {
            const others = box(g.filter((o) => o !== it).map((o) => o.s));
            const ov = Math.min(it.b.x1, others.x1) - Math.max(it.b.x0, others.x0);
            if (ov < -rowH * 0.03 || (ov < Math.min(it.b.w, others.w) * 0.25 && !dot(it.b))) ok = false;
          }
          if (!ok) continue;
        }
        let sym, cost;
        const dots = g.filter((it) => dot(it.b)).length;
        if (k > 1 && dots) {
          // Dots only group as the two dots of ÷, above and below a dash.
          if (k !== 3 || dots !== 2) continue;
        }
        if (k === 1 && dot(gb)) {
          sym = '.'; cost = 0.4;
        } else {
          const ranked = classify(g.map((it) => it.s));
          [sym, cost] = ranked[0];
          // Size sense: a digit or bracket that is tiny is more likely an operator, and the reverse.
          const small = gb.h < rowH * 0.28 && gb.w < rowH * 0.5;
          if (/[0-9()]/.test(sym) && small && sym !== '0') {
            const op = ranked.find(([s2]) => /[+−×÷=]/.test(s2));
            if (op && op[1] < cost + 1.2) [sym, cost] = op;
          }
          if (sym === '−' && gb.h > rowH * 0.32) {
            const alt = ranked.find(([s2]) => s2 === '1' || s2 === '7');
            if (alt) [sym, cost] = alt;
          }
        }
        // Strokes that cross each other (+, ×, 4, a crossed 7) are one symbol.
        if (k === 2 && crosses(g[0].s, g[1].s)) cost -= 0.6;
        const total = best[i - k].cost + cost + 0.35; // small cost per symbol keeps × and + whole
        if (total < best[i].cost) best[i] = { cost: total, syms: best[i - k].syms.concat([{ sym, box: gb }]) };
      }
    }
    return best[n].syms;
  }

  // ---------- evaluating ----------
  function tokensOf(syms) {
    const out = [];
    for (const { sym } of syms) {
      const last = out[out.length - 1];
      if (/[0-9.]/.test(sym) && last && /^[0-9.]+$/.test(last)) out[out.length - 1] += sym;
      else out.push(sym);
    }
    return out;
  }

  function evaluate(tokens) {
    let i = 0;
    const peek = () => tokens[i];
    function primary() {
      const t = tokens[i++];
      if (t === undefined) throw 0;
      if (t === '−') return -primary();
      if (t === '+') return primary();
      if (t === '(') { const v = expr(); if (tokens[i] === ')') i++; return v; }
      if (/^\d*\.?\d+$|^\d+\.$/.test(t)) {
        let v = parseFloat(t);
        if (peek() === '(') v *= primary();
        return v;
      }
      throw 0;
    }
    function term() {
      let v = primary();
      while (peek() === '×' || peek() === '÷' || peek() === '(') {
        const op = peek();
        if (op === '(') { v *= primary(); continue; }
        i++;
        const r = primary();
        if (op === '÷') { if (r === 0) throw 1; v /= r; } else v *= r;
      }
      return v;
    }
    function expr() {
      let v = term();
      while (peek() === '+' || peek() === '−') { const op = tokens[i++]; const r = term(); v = op === '+' ? v + r : v - r; }
      return v;
    }
    const v = expr();
    if (i !== tokens.length) throw 0;
    return v;
  }

  const fmt = (v) => {
    if (!isFinite(v)) return '?';
    let s = String(Number(v.toPrecision(10)));
    if (/e/.test(s)) s = v.toPrecision(6);
    return s.replace('-', '−');
  };

  function answer(syms) {
    const toks = tokensOf(syms);
    const eq = toks.indexOf('=');
    const left = eq >= 0 ? toks.slice(0, eq) : toks;
    const right = eq >= 0 ? toks.slice(eq + 1) : [];
    if (!left.length) return null;
    let v;
    try { v = evaluate(left); } catch (e) { return { text: e === 1 ? '÷ 0 ?' : '?', ok: null }; }
    if (right.length) {
      let w;
      try { w = evaluate(right); } catch { return { text: '= ' + fmt(v), ok: null }; }
      return Math.abs(v - w) < 1e-9 * Math.max(1, Math.abs(v)) ? { text: '✓', ok: true } : { text: '✗ ' + fmt(v), ok: false };
    }
    if (left.length === 1) return null; // just a number
    return { text: '= ' + fmt(v), ok: null };
  }

  // ---------- the pad ----------
  function mount(root) {
    const canvas = root.querySelector('canvas');
    const readEl = root.querySelector('[data-read]');
    const ctx = canvas.getContext('2d');
    const ROWS = 3;
    let W = 0, H = 0, rowH = 0, dpr = 1;
    let strokes = []; // { row, pts: [[x, y]] }
    let current = null, timer = 0, results = [];

    function size() {
      const r = canvas.getBoundingClientRect();
      const oldW = W || r.width;
      dpr = window.devicePixelRatio || 1;
      W = r.width; H = r.height; rowH = H / ROWS;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      if (oldW !== W) for (const s of strokes) s.pts = s.pts.map(([x, y]) => [x * W / oldW, y * W / oldW]);
      draw();
    }

    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(120,150,220,0.16)';
      ctx.lineWidth = 1;
      for (let r = 1; r <= ROWS; r++) { const y = Math.round(r * rowH - rowH * 0.18) + 0.5; ctx.beginPath(); ctx.moveTo(14, y); ctx.lineTo(W - 14, y); ctx.stroke(); }
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = '#F4F7FF'; ctx.lineWidth = Math.max(2.5, rowH * 0.035);
      for (const s of strokes.concat(current ? [current] : [])) {
        ctx.beginPath();
        s.pts.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        if (s.pts.length === 1) ctx.lineTo(s.pts[0][0] + 0.1, s.pts[0][1]);
        ctx.stroke();
      }
      ctx.font = `700 ${Math.round(rowH * 0.42)}px Caveat, cursive`;
      ctx.textBaseline = 'alphabetic';
      for (const r of results) {
        if (!r.ans) continue;
        ctx.fillStyle = r.ans.ok === true ? '#3FD68B' : r.ans.ok === false ? '#FF6B81' : '#3395FF';
        const tw = ctx.measureText(r.ans.text).width;
        const x = r.x + rowH * 0.18;
        if (x + tw < W - 12) { ctx.fillText(r.ans.text, x, r.y); continue; }
        // No room beside the writing: smaller, right-aligned just under the ruled line.
        ctx.save();
        ctx.font = `700 ${Math.round(Math.min(rowH * 0.2, 22))}px Caveat, cursive`;
        ctx.textAlign = 'right';
        ctx.fillText(r.ans.text, W - 16, r.top + rowH - 3);
        ctx.restore();
      }
    }

    function read() {
      results = [];
      const lines = [];
      for (let r = 0; r < ROWS; r++) {
        const rs = strokes.filter((s) => s.row === r).map((s) => s.pts);
        if (!rs.length) continue;
        const syms = readLine(rs, rowH);
        const b = box(rs);
        results.push({ ans: answer(syms), x: b.x1, y: (r + 1) * rowH - rowH * 0.24, top: r * rowH });
        lines.push(syms.map((s) => s.sym).join(' '));
      }
      readEl.textContent = lines.length ? lines.join('   ·   ') : 'Write a sum on a line, like 5 × 2 or 12 + 7 × 3';
      draw();
    }

    const pos = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    canvas.addEventListener('pointerdown', (e) => {
      canvas.setPointerCapture(e.pointerId);
      clearTimeout(timer);
      const p = pos(e);
      current = { row: Math.min(ROWS - 1, Math.max(0, Math.floor(p[1] / rowH))), pts: [p] };
      draw();
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!current) return;
      const co = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
      const evs = co.length ? co : [e];
      for (const ev of evs) current.pts.push(pos(ev));
      draw();
    });
    const end = () => {
      if (!current) return;
      // A stroke belongs to the row its middle is in.
      const b = box([current.pts]);
      current.row = Math.min(ROWS - 1, Math.max(0, Math.floor(((b.y0 + b.y1) / 2) / rowH)));
      strokes.push(current); current = null;
      clearTimeout(timer); timer = setTimeout(read, 450);
      draw();
    };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
    root.querySelector('[data-clear]').addEventListener('click', () => { strokes = []; results = []; read(); });
    root.querySelector('[data-undo]').addEventListener('click', () => { strokes.pop(); read(); });
    new ResizeObserver(size).observe(canvas);
    if (document.fonts) document.fonts.ready.then(draw);
    size(); read();
  }

  window.ScribbistTry = { readLine, answer, tokensOf, evaluate, spline };
  document.querySelectorAll('[data-try]').forEach(mount);
})();
