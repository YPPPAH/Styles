/* Style Lab — tree subjects: eight species, each with a skeleton recipe (how it branches, where
   its foliage hangs, how stiff it is) and a place to grow: a stand of its own kind at several
   distances, sometimes with a neighbour of another kind that shows the season differently.
   Everything else, from wind to seasons, comes from trees.js, so any style can draw any tree in
   any weather. A recipe is told when its tree is `far`, and then grows fewer, larger puffs. */
(function (FL) {
  'use strict';
  const K = FL.kit;
  const shed = (spring, autumn) => ({ spring, summer: 0.25, autumn }); // leaves or petals let go per second, before wind

  const SP = {
    // Broad dome on a stout trunk: heavy limbs that barely move, foliage that shimmers.
    oak: { bark: '#5b4636', tint: '#3f7a34', autumn: ['#a8562a', '#c7772c', '#8c4a22', '#d99a3a'], bloom: 0, flex: 0.075, shed: shed(0.3, 5),
      grow(seg, puff, r, far) {
        const t1 = seg(-1, -3, 26, 13, 11), t2 = seg(t1, 5, 18, 11, 9);
        const limb = (par, a, len, w) => {
          const l = seg(par, a, len, w, w * 0.62);
          for (const da of [-28 - r() * 12, 24 + r() * 14]) {
            const b = seg(l, da, len * 0.66, w * 0.55, w * 0.3);
            for (const dc of [-26, 22]) { const c = seg(b, dc + (r() - 0.5) * 16, len * 0.42, w * 0.26, 0.9); puff(c, 1, 0, 0, 11 + r() * 4, 9 + r() * 3); }
            puff(b, 0.8, 0, 0, 13 + r() * 4, 11 + r() * 3, { layer: 0 });
          }
          puff(l, 0.9, 0, 0, 14 + r() * 3, 12 + r() * 3, { layer: 0 });
        };
        limb(t1, -72, 30, 5.5); limb(t1, 68, 28, 5);
        for (const a of [-58, -27, 2, 30, 57]) limb(t2, a + (r() - 0.5) * 8, 34 + r() * 6, 6.5);
      } },
    // Slender white stem, fine twigs that hang, small leaves that never keep still.
    birch: { bark: '#e4e0d4', barkMark: '#3a3632', tint: '#9ccf5a', tintK: 0.35, autumn: ['#f0c63a', '#e8b02c', '#f5d868'], bloom: 0, flex: 0.13, shed: shed(0.3, 6),
      grow(seg, puff, r, far) {
        let t = -1; const J = [];
        for (let i = 0; i < 6; i++) { t = seg(t, i ? (r() - 0.5) * 7 : -2, 30 - i * 3.2, 6.2 - i * 0.95, 5.3 - i * 0.95); J.push(t); }
        J.forEach((j, i) => {
          if (i < 5) seg(j, i % 2 ? 90 : -90, 2.9 - i * 0.45, 1.3, 1.1, { mark: 1 }); // the dark scars in the bark
          if (!i) return;
          for (const side of [-1, 1]) {
            const b = seg(j, side * (48 - i * 4 + r() * 10), 30 - i * 3.4, 2.2 - i * 0.25, 1.1);
            for (let q = 0; q < (i < 5 && !far ? 3 : 2); q++) {
              const tw = seg(b, side * (62 + q * 20 + r() * 12), 13 + r() * 9, 0.9, 0.6, { flexK: 1.5 });
              if (far) puff(tw, 0.7, (r() - 0.5) * 4, (r() - 0.5) * 3, 7.4 + r() * 2, 5.6 + r() * 1.6);
              else for (const at of [0.35, 0.75, 1]) puff(tw, at, (r() - 0.5) * 4, (r() - 0.5) * 3, 4.6 + r() * 1.6, 3.6 + r() * 1.4);
            }
            puff(b, 0.7, 0, -2, 6 + r() * 2, 5, { layer: 0 });
          }
        });
        puff(t, 1, 0, 0, 5, 6);
      } },
    // Short thick trunk, limbs that arch out, then long strands that hang like rope and stream in any wind.
    willow: { bark: '#6a5a44', tint: '#a9c84a', tintK: 0.5, autumn: ['#d9c04a', '#c9a83a', '#e3d06a'], bloom: 0, flex: 0.12, shed: shed(0.3, 5),
      grow(seg, puff, r, far) {
        const t1 = seg(-1, 4, 26, 12, 10), t2 = seg(t1, -7, 20, 10, 8);
        const n = far ? 2 : 4, L = far ? 31 : 15; // far off, a strand is two long pieces instead of four short ones
        const strand = (par, lean) => {
          let s = seg(par, 180 + lean, L, 0.9, 0.8, { abs: 1, flexK: 2.2 });
          for (let i = 0; i < n; i++) { puff(s, 0.5, 0, 0, far ? 4.4 : 3.4, L * 0.6, { along: 1, kind: 'strand', layer: 1 }); if (i < n - 1) s = seg(s, (r() - 0.5) * 8, L + r() * 3, 0.8, 0.6, { flexK: 2.2 }); }
        };
        for (const a of [-76, -46, -16, 14, 44, 74]) {
          const l = seg(t2, a + (r() - 0.5) * 8, 32 + r() * 8, 5, 3), m = seg(l, a * 0.55, 22 + r() * 6, 2.8, 1.6);
          puff(l, 1, 0, -2, 12, 9, { layer: 0 }); puff(m, 0.6, 0, -3, 11, 8, { layer: 0 }); puff(l, 0.6, 0, -4, 11, 7, { layer: 1 });
          strand(l, (r() - 0.5) * 10); strand(m, -6 + r() * 4); strand(m, 4 + r() * 6);
        }
        puff(t2, 1, 0, -10, 17, 10, { layer: 1 });
      } },
    // Low spreading umbrella. Pink for two weeks in spring, then it gives the blossom to the wind.
    cherry: { bark: '#4c342e', tint: '#5c9a40', tintK: 0.2, autumn: ['#c2402a', '#e0662c', '#a83226', '#ee8a3a'], bloom: 0.92, blossom: '#f4b4cd', flex: 0.1, shed: shed(7, 5),
      grow(seg, puff, r, far) {
        const t1 = seg(-1, -4, 22, 8.5, 7), t2 = seg(t1, 8, 14, 7, 6);
        for (const a of [-66, -36, -8, 22, 50, 76]) {
          const l = seg(t2, a + (r() - 0.5) * 8, 30 + r() * 8, 4.4, 2.6);
          for (const da of [-24, 20]) {
            const b = seg(l, da - a * 0.25 + (r() - 0.5) * 10, 20 + r() * 6, 2.2, 1.2);
            for (const dc of [-22, 20]) { const c = seg(b, dc + (r() - 0.5) * 12, 11 + r() * 4, 1, 0.7); if (far) puff(c, 0.8, 0, 0, 10 + r() * 2.5, 8.5 + r() * 2); else { puff(c, 1, 0, 0, 8 + r() * 2.5, 7 + r() * 2); puff(c, 0.3, 0, 0, 7, 6); } }
          }
          puff(l, 1, 0, 0, 10, 8, { layer: 0 }); puff(l, 0.55, 0, -3, 9, 7, { layer: 1 });
        }
      } },
    // Tall bare stem, orange bark, flat plates of needles near the top. Sways as one piece.
    pine: { evergreen: true, bark: '#9a5f3c', needle: '#2f5f48', flex: 0.085, shed: shed(0, 0),
      grow(seg, puff, r, far) {
        let t = -1; const J = [];
        for (let i = 0; i < 6; i++) { t = seg(t, i ? (r() - 0.5) * 9 : 3, 30 - i * 2.6, 8 - i * 1.05, 7 - i * 1.05); J.push(t); }
        seg(J[1], -64, 9, 1.6, 0.8); seg(J[2], 58, 7, 1.4, 0.7); // dead stubs
        const pad = (par, a, len) => {
          const b = seg(par, a, len, 2.6, 1.6), e = seg(b, -a * 0.3, len * 0.6, 1.6, 1);
          puff(b, 0.7, 0, -2, 11 + r() * 3, 5.5, { layer: 0 }); puff(e, 0.6, 0, -3, 15 + r() * 4, 6.5 + r() * 2, { layer: 1 });
        };
        pad(J[3], -70, 26); pad(J[3], 66, 22); pad(J[4], -58, 24); pad(J[4], 72, 28); pad(J[5], -48, 18); pad(J[5], 52, 20);
        puff(t, 1, 0, -2, 14, 7, { layer: 1 });
      } },
    // A cone of tiers. Low boughs droop and turn up at the tip; each one bounces on its own.
    spruce: { evergreen: true, bark: '#5a4a3c', needle: '#234f3a', flex: 0.07, shed: shed(0, 0),
      grow(seg, puff, r, far) {
        let t = -1;
        for (let i = 0; i < 10; i++) {
          t = seg(t, i ? (r() - 0.5) * 3 : 0, i ? 15.5 - i * 0.75 : 14, 7.2 - i * 0.68, 6.5 - i * 0.68);
          const len = 46 - i * 4.3;
          puff(t, 1, 0, 2, len * 0.3, 7, { layer: 0 });
          for (const side of [-1, 1]) {
            const b = seg(t, side * (104 - i * 5 + (r() - 0.5) * 8), len * 0.6, 1.8 - i * 0.1, 1.1, { flexK: 0.8 }), e = seg(b, -side * 16, len * 0.42, 1, 0.6, { flexK: 0.8 });
            puff(b, 0.55, 0, 3, 6.2 - i * 0.25, len * 0.36, { along: 1, layer: 1 }); puff(e, 0.5, 0, 2.5, 5 - i * 0.2, len * 0.27, { along: 1, layer: 1 });
          }
        }
        puff(t, 1, 0, -4, 3, 7, { layer: 1 });
      } },
    // The conifer that behaves like a broadleaf: soft tufts, gold in autumn, bare in winter.
    larch: { bark: '#6b5645', tint: '#7ab86a', autumn: ['#e8b830', '#f0cc48', '#d9a024'], bloom: 0, flex: 0.1, shed: shed(0.2, 6),
      grow(seg, puff, r, far) {
        let t = -1;
        for (let i = 0; i < 9; i++) {
          t = seg(t, i ? (r() - 0.5) * 4 : 1, i ? 16.5 - i * 0.7 : 20, 6.4 - i * 0.66, 5.7 - i * 0.66);
          const len = 40 - i * 3.9;
          for (const side of [-1, 1]) {
            const b = seg(t, side * (88 - i * 3 + (r() - 0.5) * 10), len * 0.62, 1.5, 1), e = seg(b, -side * 24, len * 0.4, 0.9, 0.6);
            if (far) for (const [s, at] of [[b, 0.7], [e, 0.8]]) puff(s, at, (r() - 0.5) * 3, 1 + r() * 3, 6.6 + r() * 1.8, 5 + r() * 1.4);
            else for (const [s, at] of [[b, 0.45], [b, 0.9], [e, 0.6], [e, 1]]) puff(s, at, (r() - 0.5) * 3, 1 + r() * 3, 4.4 + r() * 1.6, 3.6 + r() * 1.2);
          }
        }
        puff(t, 1, 0, -3, 2.6, 6, { layer: 1 });
      } },
    // One dark column. Nothing flutters; the whole spire bends and the tip whips.
    cypress: { evergreen: true, bark: '#5c4a3a', needle: '#27503a', flex: 0.1, shed: shed(0, 0),
      grow(seg, puff, r, far) {
        let t = -1; const wide = [0, 10.5, 13, 13.5, 12.5, 10.5, 8, 5];
        for (let i = 0; i < 8; i++) {
          t = seg(t, i ? (r() - 0.5) * 2.5 : 0, i ? 19 - i * 0.5 : 12, 4 - i * 0.42, 3.6 - i * 0.42, { flexK: 0.6 + i * 0.22 });
          if (!i) continue;
          puff(t, 0.3, 0, 0, wide[i], 12, { along: 1, layer: 1 }); puff(t, 0.8, 0, 0, wide[i] * 0.94, 12, { along: 1, layer: 1 });
          puff(t, 0.55, -wide[i] * 0.34, 0, wide[i] * 0.5, 10, { along: 1, layer: 1 }); // the lit flank
        }
        puff(t, 1, 0, -5, 2.8, 8, { along: 1, layer: 1 });
      } }
  };

  const rocks = (dst, r, list) => { for (const [x, y, rx, ry] of list) dst.push(...K.blob(r, x, y, rx, ry, 'stone', -0.4)); };
  // a stand: [species, x, foot, size, seed] for each tree, in any order
  const stand = (sc, list) => { for (const [sp, x, y, k, seed] of list) K.plant(sc, SP[sp], x, y, seed, k); };
  function subject(id, kind, name, blurb, build) { FL.subject({ id, lab: 'trees', kind, name, blurb, build }); }

  subject('oak', 'broadleaf', 'English oak', 'Old oaks in a pasture: broad domes on short, thick trunks. The limbs hardly move, so the wind shows in the foliage: it shimmers, and in autumn it empties.', () => {
    const sc = K.grove(), r = FL.rng(101);
    K.meadow(sc, r, { horizon: 152 });
    for (let i = 0; i < 8; i++) sc.back.push(K.rect(10 + i * 43, 164 + (i % 2), 2.6, 13, 'trunk', -0.5)); // post-and-rail fence
    sc.back.push(K.poly([[0, 167], [320, 166], [320, 168.2], [0, 169.2]], 'trunk', 0), K.poly([[0, 172], [320, 171], [320, 173.2], [0, 174.2]], 'trunk', 0));
    stand(sc, [['oak', 172, 214, 1.06, 7], ['oak', 44, 198, 0.76, 8], ['oak', 290, 187, 0.5, 9]]);
    K.blades(sc, r, 46, 0, 320, 216, 240, 11); rocks(sc.front, r, [[264, 224, 12, 7]]);
    return sc;
  });
  subject('birch', 'broadleaf', 'Silver birch', 'A birch grove: slender white stems with fine hanging twigs. The lightest tree here: everything on it moves, and a breeze is enough.', () => {
    const sc = K.grove(), r = FL.rng(102);
    K.meadow(sc, r, { horizon: 150, clouds: [[70, 30, 56], [250, 44, 40]] });
    stand(sc, [['birch', 84, 198, 0.62, 21], ['birch', 240, 202, 0.74, 22], ['birch', 158, 216, 1.06, 23],
      ['birch', 26, 207, 0.84, 24], ['birch', 294, 190, 0.56, 25], ['birch', 200, 184, 0.45, 26], ['birch', 124, 181, 0.4, 27]]);
    K.blades(sc, r, 50, 0, 320, 214, 240, 12);
    return sc;
  });
  subject('willow', 'broadleaf', 'Weeping willow', 'Willows round a pond: arching limbs and long strands that hang like rope. A gust runs down each strand as a wave, and a strong wind lifts the whole curtain sideways.', () => {
    const sc = K.grove(), r = FL.rng(103);
    K.meadow(sc, r, { horizon: 150 });
    sc.back.push(K.ell(222, 205, 118, 16, 'earth', -1.5), K.ell(222, 204, 112, 14, 'pond', 0), K.ell(250, 201, 30, 1.8, 'pond', 1, 1), K.ell(190, 208, 24, 1.6, 'pond', 1, 1));
    stand(sc, [['willow', 112, 214, 1.1, 31], ['willow', 268, 190, 0.62, 32], ['willow', 18, 190, 0.5, 33], ['willow', 204, 181, 0.36, 34]]);
    K.blades(sc, r, 30, 0, 200, 216, 240, 11); K.blades(sc, r, 26, 236, 320, 212, 232, 22);
    return sc;
  });
  subject('cherry', 'broadleaf', 'Cherry orchard', 'Low umbrellas of trees on either side of a stone wall. In spring the orchard is all blossom and sheds petals with every gust; in autumn it turns red.', () => {
    const sc = K.grove(), r = FL.rng(104);
    K.meadow(sc, r, { horizon: 152, clouds: [[50, 26, 50], [200, 36, 62]] });
    sc.back.push(K.poly([[0, 170], [320, 166], [320, 178], [0, 183]], 'stone', -0.4), K.poly([[0, 170], [320, 166], [320, 168.4], [0, 172.4]], 'stone', 1, 1));
    stand(sc, [['cherry', 150, 214, 1.1, 41], ['cherry', 268, 200, 0.8, 42], ['cherry', 28, 196, 0.7, 43], ['cherry', 70, 169, 0.36, 46]]);
    K.blades(sc, r, 44, 0, 320, 216, 240, 10);
    return sc;
  });
  subject('pine', 'conifer', 'Scots pine', 'Tall bare stems with flat plates of needles at the top, on a heath above a lake. A pine keeps its shape and sways as one piece, slowly; the birch beside it does everything else.', () => {
    const sc = K.grove(), r = FL.rng(105);
    K.meadow(sc, r, { horizon: 154, peaks: 22 });
    sc.back.push(K.ell(248, 163, 96, 5, 'pond', 0));
    rocks(sc.back, r, [[96, 204, 16, 9], [226, 208, 11, 6]]);
    stand(sc, [['pine', 152, 216, 1.1, 51], ['pine', 58, 207, 0.9, 52], ['pine', 252, 209, 0.96, 53], ['pine', 104, 190, 0.62, 54], ['pine', 204, 187, 0.54, 55],
      ['pine', 298, 183, 0.46, 56], ['pine', 18, 187, 0.5, 57], ['birch', 284, 196, 0.5, 58]]);
    K.blades(sc, r, 38, 0, 320, 216, 240, 9); rocks(sc.front, r, [[60, 228, 14, 8]]);
    return sc;
  });
  subject('spruce', 'conifer', 'Norway spruce', 'Cones of drooping tiers at a forest edge under a mountain. The stems are stiff; each bough bounces on its own, and in winter every one of them carries snow.', () => {
    const sc = K.grove(), r = FL.rng(106);
    K.meadow(sc, r, { horizon: 156, peaks: 34, hedge: -1.5 });
    for (let i = 0; i < 16; i++) { const x = 6 + i * 20.5 + r() * 8; if (Math.abs(x - 160) > 46) K.fir(sc.back, x, 162 + r() * 6, 14 + r() * 12, r() < 0.5 ? 0 : -1.5); }
    stand(sc, [['spruce', 160, 217, 1.2, 61], ['spruce', 56, 206, 0.92, 62], ['spruce', 264, 209, 1, 63], ['spruce', 108, 188, 0.56, 64], ['larch', 216, 187, 0.5, 65],
      ['spruce', 306, 190, 0.6, 66], ['larch', 14, 192, 0.6, 67]]);
    K.blades(sc, r, 36, 0, 320, 218, 240, 9); rocks(sc.front, r, [[250, 226, 13, 8]]);
    return sc;
  });
  subject('larch', 'conifer', 'European larch', 'The conifer that keeps the seasons: soft green tufts, gold in autumn, bare in winter, when the one spruce among them is the only green left. Lighter than a spruce, so it trembles more.', () => {
    const sc = K.grove(), r = FL.rng(107);
    K.meadow(sc, r, { horizon: 154, peaks: 30 });
    rocks(sc.back, r, [[232, 204, 15, 9], [64, 210, 10, 6]]);
    stand(sc, [['larch', 76, 196, 0.5, 71], ['larch', 166, 217, 1.16, 72], ['larch', 256, 208, 0.94, 73], ['larch', 22, 208, 0.88, 74], ['larch', 120, 186, 0.44, 75],
      ['spruce', 212, 185, 0.44, 76], ['larch', 300, 190, 0.56, 77]]);
    K.blades(sc, r, 40, 0, 320, 218, 240, 9);
    return sc;
  });
  subject('cypress', 'conifer', 'Italian cypress', 'An avenue of dark columns climbing to a farmhouse, with one fruit tree to show the season. Nothing on a cypress flutters: the wind bends the whole spire and whips the tip.', () => {
    const sc = K.grove(), r = FL.rng(108);
    K.meadow(sc, r, { horizon: 150, clouds: [[230, 30, 52]] });
    for (const [x, h] of [[226, 9], [233, 12], [262, 8], [288, 11], [294, 8], [312, 10]]) { const e = K.ell(x, 151 - h / 2, 1.5, h / 2, 'hill', -0.5); e.bg = 1; sc.back.push(e); } // more of them along the skyline
    const hill = K.poly([[0, 150], [40, 138], [96, 134], [150, 142], [200, 152], [0, 168]], 'hill', 0.6); hill.bg = 1; sc.back.push(hill);
    const road = K.poly([[66, 138], [71, 138], [100, 150], [136, 168], [176, 192], [214, 240], [150, 240], [132, 192], [108, 168], [84, 150]], 'sand', 0); road.bg = 1; sc.back.push(road); // the white road up to the house
    sc.back.push(K.rect(54, 124, 28, 13, 'lime', 0), K.poly([[50, 125], [68, 115], [86, 125]], 'mesa', -0.5), K.rect(64, 129, 5, 8, 'cave', 0, 1), K.rect(73, 127, 4, 4, 'cave', 0, 1));
    stand(sc, [['cypress', 104, 150, 0.3, 81], ['cypress', 124, 217, 1.14, 83], ['cypress', 236, 216, 1.04, 84], ['cypress', 112, 192, 0.72, 85], ['cypress', 192, 190, 0.68, 86],
      ['cypress', 100, 174, 0.48, 87], ['cypress', 150, 172, 0.44, 88], ['cypress', 86, 160, 0.34, 89], ['cypress', 122, 159, 0.32, 90],
      ['cypress', 290, 201, 0.8, 82], ['cypress', 308, 188, 0.56, 92], ['cypress', 268, 185, 0.5, 93], ['cherry', 36, 213, 0.64, 91], ['cherry', 24, 147, 0.22, 94]]);
    K.blades(sc, r, 40, 0, 320, 218, 240, 10);
    return sc;
  });
})(window.FL);
