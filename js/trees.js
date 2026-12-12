/* Style Lab — the shared tree model, used by every art style in the Trees section.
   A tree is a skeleton of jointed segments with puffs of foliage hung on it. Wind bends every
   segment a little, thin ones more than thick ones, so the crown leans, sways and flutters
   without any style having to know how. The season decides what a puff is: blossom, leaf,
   autumn colour, or nothing at all with snow lying on the bare wood.
   A scene is a stand of several trees. The ones further off are smaller, paler and grown with
   less detail, and every shape carries `far` (0 close by, 1 near the horizon) so a style can
   draw distance in its own way.
   Styles never see the skeleton. FL.treeShapes() hands back flat coloured shapes in paint order
   (tree by tree from the back: far foliage, limbs, snow, near foliage; then the grass) and each
   style draws them in its own idiom. */
(function (FL) {
  'use strict';
  const { clamp, lerp, noise1 } = FL, K = FL.kit, TAU = 6.2832, RAD = Math.PI / 180;
  const memo = new Map(); // one array per colour, so a style can tell colours apart by identity
  const col = FL.col = c => { const k = (c[0] | 0) << 16 | (c[1] | 0) << 8 | (c[2] | 0); let v = memo.get(k); if (!v) memo.set(k, v = [c[0] | 0, c[1] | 0, c[2] | 0]); return v; };
  const ramp3 = c => [col(FL.mul(c, 0.72)), col(c), col(FL.mix(FL.mul(c, 1.16), [255, 248, 214], 0.14))]; // shade, plain, sunlit

  // ---------- seasons: a foliage ramp, how much of it there is, what falls, and how the land is coloured ----------
  function season(id, name, note, stops, leaf, dens, fall, mat) {
    const s = FL.palette(id, name, note, stops); s.leaf = leaf.map(h => col(FL.hex(h))); s.dens = dens; s.fall = fall; s.mat = {};
    for (const k in mat) s.mat[k] = FL.hex(mat[k]);
    return s;
  }
  FL.seasons = [
    season('spring', 'Spring', 'New leaf, blossom on the cherry and petals on the wind', ['#35602b', '#6aa646', '#a9d46b', '#f2b3cc', '#fbe1ea', '#ffffff'],
      ['#4d8a3a', '#7cba4e', '#b4dc74'], 0.9, 'petal',
      { zenith: '#6fb0e6', day: '#a3d2f0', haze: '#d6edf6', grass: '#8fc65c', hill: '#7fb673', leaf: '#86c05e', fir: '#34704a', reed: '#b9c462', pond: '#6fb2d6' }),
    season('summer', 'Summer', 'Full leaf, deep shade and a steady rustle', ['#16361c', '#2c6a2c', '#4f9a3a', '#8cc653', '#cfe98f', '#f6fbdc'],
      ['#2a6a30', '#46943a', '#7dbf4e'], 1, 'leaf', {}),
    season('autumn', 'Autumn', 'Leaves turn and let go: the harder it blows, the faster they fall', ['#4a1c10', '#9c3a16', '#d9781c', '#f2b530', '#f7dc7a', '#fff6d0'],
      ['#a8481c', '#d9822a', '#f0b83e'], 0.8, 'leaf',
      { zenith: '#7fa9cf', day: '#b5cfe0', haze: '#ecdcc0', grass: '#b3a758', hill: '#a98f52', leaf: '#c98a3a', fir: '#345f40', reed: '#c9a85a', earth: '#7a5a3c', pond: '#6f93ad' }),
    season('winter', 'Winter', 'Bare wood, snow lying on every branch and flakes on the wind', ['#33414f', '#6f8496', '#a9bccb', '#dfe9f0', '#f4f8fb', '#ffffff'],
      ['#b9cad8', '#dfe9f0', '#fbfdff'], 0, 'snow',
      { zenith: '#8fb0cd', day: '#bcd0e0', haze: '#e3ecf2', grass: '#e6eef4', hill: '#c7d5e1', leaf: '#8d8f96', fir: '#3a5a4c', reed: '#cbbf9a', earth: '#b9c4cf', sand: '#dfe6ec',
        moss: '#cfdbe4', cloud: '#eef2f5', peak: '#a9b6c8', pond: '#cfe0ea', lime: '#dcd9d2', mesa: '#b9886a' })
  ];
  FL.mat.pond = FL.hex('#5f9fc4'); FL.mat.lime = FL.hex('#e6dfd0'); // still water, and a whitewashed wall

  // ---------- growing a tree ----------
  // sp.grow(seg, puff, rnd, far) lays out the skeleton. seg(parent, angle, length, width0, width1, opts) adds a segment
  // (angle in degrees from its parent, or from straight up with {abs: 1}) and returns its index;
  // puff(segment, at, dx, dy, rx, ry, opts) hangs foliage on it ({along: 1} lines the long axis up with the segment).
  // k is the size on screen. A small tree is the same tree further away: it bends and swings like a full-sized one,
  // and `far` tells the recipe it may grow fewer, larger puffs.
  FL.tree = function (sp, x, y, seed, k) {
    k = k || 1; const far = Math.round(clamp((0.9 - k) / 0.6, 0, 1) * 3) / 3; // four steps of distance are plenty, and keep the colour count down
    const r = FL.rng(seed), S = [], Pf = [], tr = { sp, x, y, k, far, segs: S, puffs: Pf, cols: {}, W: 0 };
    const kf = Math.max(1, k), fine = Math.min(1, k + 0.2);
    const seg = (par, a, len, w0, w1, o) => {
      const s = Object.assign({ par, len: len * k, w0: Math.max(0.5 * fine, w0 * k), w1: Math.max(0.4 * fine, w1 * k), ph: r() * TAU, flexK: 1 }, o), pth = par < 0 ? 0 : S[par].th;
      s.th = s.abs ? a * RAD : pth + a * RAD; s.a = s.th - pth; s.d = par < 0 ? 0 : S[par].d + 1;
      s.rx0 = par < 0 ? x : S[par].rx1; s.ry0 = par < 0 ? y : S[par].ry1; s.rx1 = s.rx0 + Math.sin(s.th) * s.len; s.ry1 = s.ry0 - Math.cos(s.th) * s.len;
      s.flex = s.mark ? 0 : Math.min(0.9, sp.flex * Math.pow(2.2 / ((Math.max(0.5, w0 * kf) + Math.max(0.4, w1 * kf)) / 2), 0.85) * s.flexK); // thin wood gives more
      s.om = 1 + 30 / (len * kf + 6);                                                                                               // and short wood swings faster
      return S.push(s) - 1;
    };
    const puff = (si, at, dx, dy, rx, ry, o) => {
      const p = Object.assign({ seg: si, at, dx: dx * k, dy: dy * k, rx: rx * k, ry: ry * k, h: r(), h2: r(), kind: sp.evergreen ? 'needle' : 'leaf' }, o);
      if (p.layer == null) p.layer = r() < 0.3 ? 0 : 1;
      p.lump = []; for (let i = 0; i < 10; i++) p.lump.push(0.87 + r() * 0.26);
      p.px = lerp(S[si].rx0, S[si].rx1, at) + p.dx; p.py = lerp(S[si].ry0, S[si].ry1, at) + p.dy; Pf.push(p);
    };
    sp.grow(seg, puff, r, k < 0.52);
    let cx = 0, cy = 0, R = 1; // light the crown from the upper left
    for (const p of Pf) { cx += p.px / Pf.length; cy += p.py / Pf.length; }
    for (const p of Pf) R = Math.max(R, Math.hypot(p.px - cx, p.py - cy));
    for (const p of Pf) p.tone = clamp(0.5 - ((p.px - cx) * 0.4 + (p.py - cy) * 0.6) / R * 0.9 + (p.h - 0.5) * 0.25, 0, 1) * (p.layer ? 1 : 0.55);
    const n = S.length, quad = () => [[0, 0], [0, 0], [0, 0], [0, 0]];
    tr.X0 = new Float32Array(n); tr.Y0 = new Float32Array(n); tr.X1 = new Float32Array(n); tr.Y1 = new Float32Array(n); tr.TH = new Float32Array(n);
    tr.limbs = S.map((s, i) => ({ k: 'limb', id: i, p: quad() })); tr.caps = S.map((s, i) => ({ k: 'snow', id: i, p: quad() }));
    tr.blobs = Pf.map((p, i) => ({ k: 'puff', id: i, sm: 1, p: Array.from({ length: 10 }, () => [0, 0]) }));
    tr.hats = Pf.map((p, i) => ({ k: 'snow', id: i, sm: 1, p: Array.from({ length: 8 }, () => [0, 0]) }));
    tr.spread = Math.max(6 * k, ...Pf.map(p => Math.abs(p.px - x) + p.rx), ...S.map(s => Math.abs(s.rx1 - x)));
    return tr;
  };

  // ---------- wind ----------
  // Signed wind at a place and time. Gusts roll downwind as fronts, so near things move before far ones.
  FL.gust = function (t, x, P) {
    const w = P.wind, n = P.gusts === false ? 0.5 : noise1(t * 0.6 - x * 0.007 * (w < 0 ? -1 : 1));
    return w * (0.55 + 0.9 * n);
  };
  // Forward kinematics: each segment adds its lean (wind against its exposure) and its own sway to its parent's angle.
  FL.pose = function (tr, t, P) {
    const S = tr.segs, W = tr.W = FL.gust(t, tr.x, P), aw = Math.abs(W), X0 = tr.X0, Y0 = tr.Y0, X1 = tr.X1, Y1 = tr.Y1, TH = tr.TH;
    for (let i = 0; i < S.length; i++) {
      const s = S[i], p = s.par;
      const th = TH[i] = (p < 0 ? 0 : TH[p]) + s.a + s.flex * (W * Math.cos(s.th) + (0.07 + 0.42 * aw) * Math.sin(t * s.om + s.ph - s.d * 0.5));
      X0[i] = p < 0 ? tr.x : X1[p]; Y0[i] = p < 0 ? tr.y : Y1[p];
      X1[i] = X0[i] + Math.sin(th) * s.len; Y1[i] = Y0[i] - Math.cos(th) * s.len;
    }
    return tr;
  };

  function colours(tr, pal) { // a tree's own colours for one season, worked out once
    let c = tr.cols[pal.id]; if (c) return c;
    const sp = tr.sp, tint = sp.tint ? FL.hex(sp.tint) : null, bark = FL.hex(sp.bark);
    const cool = pal.id === 'winter' ? [70, 100, 110] : pal.id === 'spring' ? [80, 140, 70] : [45, 90, 60];
    const air = pal.mat.haze || FL.mat.haze, f = tr.far * 0.36, hz = q => col(f ? FL.mix(q, air, f) : q); // distance fades every colour towards the sky
    return (tr.cols[pal.id] = {
      leaf: pal.leaf.map(q => hz(tint ? FL.mix(q, tint, sp.tintK || 0.3) : q)),
      bloom: [FL.mix(FL.hex(sp.blossom || '#f4b4cd'), [214, 110, 150], 0.5), FL.hex(sp.blossom || '#f4b4cd'), FL.mix(FL.hex(sp.blossom || '#f4b4cd'), [255, 255, 255], 0.5)].map(hz),
      autumn: (sp.autumn || ['#d9822a']).map(h => ramp3(FL.hex(h)).map(hz)), needle: ramp3(FL.mix(FL.hex(sp.needle || '#2d5a3c'), cool, 0.2)).map(hz),
      wood: [hz(FL.mul(bark, 0.76)), hz(bark)], mark: hz(FL.hex(sp.barkMark || '#2e2a27')), snow: [hz([206, 220, 234]), hz([248, 251, 255])]
    });
  }

  // ---------- the tree as flat shapes, in paint order. The shape objects are reused: draw them before asking again. ----------
  FL.treeShapes = function (sc, t, P) {
    const out = [], I = P.intensity, grow = 0.72 + 0.28 * I, id = P.pal.id, winter = id === 'winter';
    for (const tr of sc.trees) {
      FL.pose(tr, t, P);
      const C = colours(tr, P.pal), S = tr.segs, W = tr.W, aw = Math.abs(W), front = [], TH = tr.TH, X0 = tr.X0, Y0 = tr.Y0, X1 = tr.X1, Y1 = tr.Y1, sm = Math.min(1, tr.k);
      tr.puffs.forEach((p, j) => {
        const leafy = p.kind !== 'needle';
        if (p.h >= (leafy ? P.pal.dens : 1) * (0.3 + 0.7 * I)) return; // the canopy slider thins or fills the crown
        const b = tr.blobs[j], i = p.seg, fl = Math.sin(t * (6 + 4 * p.h) + p.h * 50) * aw; // flutter
        const x = lerp(X0[i], X1[i], p.at) + p.dx + W * p.rx * 0.3, y = lerp(Y0[i], Y1[i], p.at) + p.dy;
        const rot = (p.along ? TH[i] : 0) + fl * 0.22, ca = Math.cos(rot), sa = Math.sin(rot), rx = p.rx * grow * (1 + fl * 0.06), ry = p.ry * grow * (1 - fl * 0.06);
        for (let q = 0; q < 10; q++) { const a = q / 10 * TAU, ex = Math.cos(a) * rx * p.lump[q], ey = Math.sin(a) * ry * p.lump[q]; b.p[q][0] = x + ex * ca - ey * sa; b.p[q][1] = y + ex * sa + ey * ca; }
        const lv = p.tone < 0.36 ? 0 : p.tone < 0.7 ? 1 : 2, bloom = leafy && id === 'spring' && p.h2 < tr.sp.bloom;
        b.c = !leafy ? C.needle[lv] : bloom ? C.bloom[lv] : id === 'autumn' ? C.autumn[p.h2 * C.autumn.length | 0][lv] : C.leaf[lv];
        b.x = x; b.y = y; b.rx = rx; b.ry = ry; b.rot = rot; b.tone = p.tone; b.kind = bloom ? 'bloom' : p.kind; b.tr = tr; b.far = tr.far;
        (p.layer ? front : out).push(b);
        if (winter && !leafy && p.layer) { // snow lies on the upper side of evergreen foliage
          const h = tr.hats[j], hx = p.along ? rx * 0.45 : rx * 0.8, hy = (p.along ? ry * 0.85 : ry * 0.4) * (0.6 + 0.4 * I), up = p.along ? rx * 0.55 : ry * 0.48;
          for (let q = 0; q < 8; q++) { const a = q / 8 * TAU, ex = Math.cos(a) * hx, ey = Math.sin(a) * hy; h.p[q][0] = x + ex * ca - ey * sa; h.p[q][1] = y - up + ex * sa + ey * ca; }
          h.c = C.snow[1]; h.x = x; h.y = y - up; h.rx = hx; h.ry = hy; h.rot = rot; h.tone = 1; h.kind = 'snow'; h.far = tr.far; front.push(h);
        }
      });
      S.forEach((s, i) => {
        const L = tr.limbs[i], th = TH[i], nx = Math.cos(th), ny = Math.sin(th), a = s.w0 / 2, e = s.w1 / 2;
        const x0 = X0[i] - Math.sin(th) * a * 0.8, y0 = Y0[i] + Math.cos(th) * a * 0.8, x1 = X1[i], y1 = Y1[i]; // start a little inside the parent: no notch at the joint
        L.p[0][0] = x0 - nx * a; L.p[0][1] = y0 - ny * a; L.p[1][0] = x1 - nx * e; L.p[1][1] = y1 - ny * e;
        L.p[2][0] = x1 + nx * e; L.p[2][1] = y1 + ny * e; L.p[3][0] = x0 + nx * a; L.p[3][1] = y0 + ny * a;
        L.c = s.mark ? C.mark : C.wood[s.d > 2 ? 0 : 1]; L.x0 = x0; L.y0 = y0; L.x1 = x1; L.y1 = y1; L.w = a + e; L.a = th; L.tone = 0.3; L.kind = 'wood'; L.tr = tr; L.far = tr.far;
        out.push(L);
        if (winter && !s.mark && Math.abs(ny) > 0.42 && L.w > 0.9 * sm) { // snow lies on wood that leans away from upright
          const c = tr.caps[i], u = ny > 0 ? -1 : 1, ux = nx * u, uy = ny * u, h = (0.8 * sm + L.w * 0.3) * (0.5 + 0.5 * I);
          c.p[0][0] = x0 + ux * a; c.p[0][1] = y0 + uy * a; c.p[1][0] = x1 + ux * e; c.p[1][1] = y1 + uy * e;
          c.p[2][0] = x1 + ux * (e + h); c.p[2][1] = y1 + uy * (e + h); c.p[3][0] = x0 + ux * (a + h); c.p[3][1] = y0 + uy * (a + h);
          c.c = C.snow[1]; c.tone = 1; c.kind = 'snow'; c.w = h; c.x0 = x0; c.y0 = y0; c.x1 = x1; c.y1 = y1; c.a = th; c.far = tr.far; out.push(c);
        }
      });
      for (const b of front) out.push(b);
    }
    if (P.grass && sc.grass.length) { // grass in front: the nearest thing the wind moves
      const g = FL.gust(t, 160, P), ag = Math.abs(g), base = FL.shade({ m: winter ? 'reed' : 'grass', s: 0, lit: 0 }, sc, P, 0.5);
      const cs = [col(FL.mul(base, 0.78)), col(base), col(FL.mul(base, 1.15))];
      for (const b of sc.grass) {
        if (winter && b.h2 > 0.4) continue; // most of it is under the snow
        const q = b.prim, tip = b.l + g * b.h * 0.6 + Math.sin(t * (2.6 + b.h2 * 1.5) + b.ph) * b.h * (0.06 + 0.16 * ag);
        q.p[0][0] = b.x - b.w; q.p[0][1] = b.y; q.p[1][0] = b.x + b.w; q.p[1][1] = b.y; q.p[2][0] = b.x + tip; q.p[2][1] = b.y - b.h * (1 - 0.16 * ag);
        q.c = cs[b.tone]; q.tone = b.tone / 2; q.x0 = b.x; q.y0 = b.y; q.x1 = q.p[2][0]; q.y1 = q.p[2][1]; q.w = b.w; out.push(q);
      }
    }
    return out;
  };

  // ---------- what the wind carries: petals in spring, leaves in summer and autumn, snow in winter ----------
  FL.Drift = function (sc, max) { this.sc = sc; this.max = max || 110; this.list = []; this.acc = 0; };
  FL.Drift.prototype.step = function (dt, t, P) {
    const L = this.list, sc = this.sc, id = P.pal.id, snow = P.pal.fall === 'snow', W = FL.gust(t, 160, P), aw = Math.abs(W);
    let shed = 0; for (const tr of sc.trees) shed += (tr.sp.shed[id] || 0) * tr.k; // every tree in the stand sheds, the big ones most
    const rate = !P.fall ? 0 : snow ? 30 : shed * (0.35 + 2.4 * aw) * P.intensity;
    this.acc = Math.min(8, this.acc + dt * rate);
    while (this.acc >= 1 && L.length < this.max) {
      this.acc -= 1;
      const p = { z: 1, vx: W * 40, rot: Math.random() * TAU, spin: (Math.random() - 0.5) * 9, ph: Math.random() * TAU, fq: 2 + Math.random() * 3, land: sc.floor - Math.random() * 30 };
      if (snow) Object.assign(p, { kind: 'snow', x: -60 + Math.random() * 440, y: -4, vy: 20 + Math.random() * 16, sz: 0.7 + Math.random() * 0.9, sw: 8, c: [255, 255, 255] });
      else {
        let pick = Math.random() * shed, tr = sc.hero;
        for (const q of sc.trees) { pick -= (q.sp.shed[id] || 0) * q.k; if (pick <= 0) { tr = q; break; } }
        const b = tr.blobs[Math.random() * tr.blobs.length | 0]; if (!b.c || b.kind === 'needle') continue; // only what is on the tree can come off it
        const petal = b.kind === 'bloom', z = p.z = clamp(tr.k, 0.3, 1); // a leaf from a distant tree is smaller, slower and lands further up the picture
        Object.assign(p, { kind: petal ? 'petal' : 'leaf', x: b.x + (Math.random() - 0.5) * b.rx, y: b.y + (Math.random() - 0.5) * b.ry, vy: petal ? 11 + Math.random() * 9 : 17 + Math.random() * 14,
          sz: (petal ? 1.2 + Math.random() * 0.5 : 1.7 + Math.random() * 0.9) * (0.35 + 0.65 * z), sw: petal ? 16 : 11, c: b.c, land: tr.y + (Math.random() * 22 - 4) * tr.k });
      }
      L.push(p);
    }
    for (let i = L.length - 1; i >= 0; i--) {
      const p = L[i]; p.vx += (W * (p.kind === 'snow' ? 60 : 78) - p.vx) * dt * 1.5;
      p.x += (p.vx + Math.sin(t * p.fq + p.ph) * p.sw) * dt * p.z; p.y += p.vy * (1 - 0.25 * Math.min(1, aw)) * dt * p.z; p.rot += p.spin * dt * (0.4 + aw);
      if (p.y > p.land || p.x < -70 || p.x > 390) L.splice(i, 1);
    }
  };
  FL.fleck = function (ctx, p) { // one falling leaf, petal or flake as a path
    ctx.beginPath();
    if (p.kind === 'snow') ctx.arc(p.x, p.y, p.sz, 0, TAU); else ctx.ellipse(p.x, p.y, p.sz, p.sz * 0.52, p.rot, 0, TAU);
  };

  // ---------- kit: the stage a tree stands on ----------
  K.grove = function () { const sc = K.scene(); sc.trees = []; sc.grass = []; sc.floor = 236; sc.turf = 0; sc.hero = null; return sc; };
  // Stand a tree in the scene. Trees are kept sorted by where they stand, so the far ones are painted first,
  // and each lays a patch of shade on the turf (under any pond, wall or rock the scene adds).
  K.plant = function (sc, sp, x, y, seed, k) {
    const tr = FL.tree(sp, x, y, seed, k), T = sc.trees, w = tr.spread * 0.8, sh = K.ell(x + w * 0.24, y + 0.8 * tr.k, w, Math.max(1, w * 0.15), 'grass', -1);
    let i = T.length; while (i && T[i - 1].y > y) i--;
    T.splice(i, 0, tr); sh.bg = 1; sc.back.splice(sc.turf++, 0, sh);
    if (!sc.hero || tr.k > sc.hero.k) sc.hero = tr; // the biggest tree is the one the scene is about
    return tr;
  };
  K.blades = function (sc, r, n, x0, x1, y0, y1, h) {
    for (let i = 0; i < n; i++) sc.grass.push({ x: lerp(x0, x1, r()), y: lerp(y0, y1, r()), h: h * (0.6 + r() * 0.7), w: 0.8 + r() * 0.7, l: (r() - 0.5) * 5, ph: r() * TAU, h2: r(), tone: r() * 3 | 0,
      prim: { k: 'blade', id: i, p: [[0, 0], [0, 0], [0, 0]], kind: 'grass', far: 0 } });
    sc.grass.sort((a, b) => a.y - b.y);
  };
  // sky, clouds, an optional far range, a hedge line on the horizon and a meadow with one nearer swell
  K.meadow = function (sc, r, o) {
    const hy = o.horizon;
    K.sky(sc, hy + 2);
    for (const c of o.clouds || [[60, 34, 58], [236, 24, 44]]) K.cloud(sc.back, c[0], c[1], c[2]);
    if (o.peaks) K.ridge(sc.back, r, hy - o.peaks, o.peaks * 0.7, hy + 4, 'peak', 0.5, 46);
    K.ridge(sc.back, r, hy - 9, 6, hy + 5, 'hill', o.hedge == null ? -0.5 : o.hedge, 28);
    K.ground(sc, hy, 'grass', 0);
    const sw = K.poly([[0, hy + 44], [70, hy + 34], [170, hy + 40], [260, hy + 30], [320, hy + 36], [320, 240], [0, 240]], 'grass', 1); sw.bg = 1; sc.back.push(sw);
    sc.back.push(K.poly([[0, hy + 14], [320, hy + 9], [320, hy + 16], [0, hy + 23]], 'grass', -1, 1));
    sc.turf = sc.back.length; // shade from the trees goes in here, straight onto the grass
  };
})(window.FL);
