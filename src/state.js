// ===== Tenebrae state: defaults, presets, effective patterns =====
function mkCap(opt) {
  const c = Object.assign({ on: false, follow: true, hub: 22, bore: 0, gen: 'slots', params: { N: 18, twist: 2, duty: 0.38 } }, opt || {});
  const cp = genDefaults(); Object.assign(cp[c.gen], c.params);
  return { on: c.on, follow: c.follow, hub: c.hub, bore: c.bore, pattern: { gen: c.gen, invert: false, phase: 0, params: cp } };
}
function mkShell(shape, R, t, zBot, zTop, rimBot, rimTop, gen, params, invert, cap, capBot) {
  const p = genDefaults();
  if (params) Object.assign(p[gen], params);
  return { shape, R, t, zBot, zTop, rimBot, rimTop, pattern: { gen, invert: !!invert, phase: 0, params: p }, cap: mkCap(cap), capBot: mkCap(capBot) };
}
function tableUplightState() {
  const s = {
    v: 2,
    lamp: { mount: 'table', shells: 'two' },
    plan: { target: 'ceiling' },
    fit: { auto: true, gap: 9 },
    source: { type: 'disc', size: 1.4, length: 30, z: 0, emit: 'up', color: 'warm', rgb: false, spacing: 4 },
    shells: [
      mkShell('cylinder', 50, 3, -25, 110, 25, 6, 'slots', { N: 36, duty: 0.45 }, false, { on: true, follow: true, hub: 24 }),
      mkShell('cylinder', 62, 3, -34, 122, 34, 6, 'slots', { N: 39, duty: 0.45 }, false, { on: true, follow: true, hub: 24 }),
    ],
    link: { mode: 'linked', detune: 3, mirror: false },
    motion: { mode: 'manual', offset: 0, snap: 0, bookmarks: [], rpmA: 0, rpmB: 0.2 },
    process: { profile: 'FDM', minWeb: 2, minHole: 3, clearance: 0.4, split: true, seam: 4, fillSmall: true, capsSeparate: false },
    room: { W: 4200, D: 3600, H: 2600, lampZ: 900, exposure: 1, ambient: 0.02 },
    res: 0.7,
    export: { format: 'stl', omitCaps: false, shells: 'both', kerf: 0.15, strip: true, stripW: 10, joint: 'tabs', tabs: 8, tabW: 10, tabExtra: 3, flange: 4, fit: 0.1, depth: 5, lip: 1.6, plate: 2.4 },
  };
  fitOuter(s);
  return s;
}
// Outer shell derived from the inner shell and one gap (radial, and axial above a cap).
function fitOuter(s) {
  const A = s.shells[0], B = s.shells[1], g = s.fit.gap;
  B.shape = A.shape; B.t = A.t; B.R = A.R + A.t + g;
  const cb = A.capBot && A.capBot.on;
  if (A.shape === 'sphere') {
    const k = B.R / A.R;
    B.zBot = cb ? A.zBot - g - B.t : A.zBot * k; B.rimBot = cb ? A.rimBot : A.rimBot * k;
    B.zTop = A.cap.on ? A.zTop + g + B.t : A.zTop * k; B.rimTop = A.cap.on ? A.rimTop : A.rimTop * k;
  } else {
    B.zBot = A.zBot - g - (cb ? B.t : 0); B.rimBot = cb ? A.rimBot : A.rimBot + g;
    B.zTop = A.zTop + g + (A.cap.on ? B.t : 0); B.rimTop = A.cap.on ? A.rimTop : A.rimTop + g;
  }
  B.cap.on = A.cap.on; B.cap.hub = A.cap.hub; B.cap.follow = A.cap.follow;
  if (A.capBot && B.capBot) { B.capBot.on = A.capBot.on; B.capBot.hub = A.capBot.hub; B.capBot.follow = A.capBot.follow; }
}
function uplight(gen, params, link, cap) {
  const s = tableUplightState();
  s.shells[0] = mkShell('cylinder', 50, 3, -25, 110, 25, 6, gen, params, false, Object.assign({ on: true, follow: true, hub: 24 }, cap || {}));
  s.shells[1] = mkShell('cylinder', 62, 3, -34, 122, 34, 6, gen, params, false, { on: true, follow: true, hub: 24 });
  s.link = Object.assign({ mode: 'linked', detune: 3, mirror: false }, link || {});
  fitOuter(s);
  return s;
}
// The opening design: mirrored-spiral pendant with a short filament.
function defaultState() {
  const s = tableUplightState();
  Object.assign(s, {
    lamp: { mount: 'pendant', shells: 'two' },
    plan: { target: 'everywhere' },
    fit: { auto: true, gap: 23 },
    source: { type: 'line', size: 1.4, length: 8, z: 10, emit: 'omni', color: 'warm', rgb: false, spacing: 4 },
    link: { mode: 'linked', detune: 0, mirror: true },
    motion: { mode: 'motor', offset: 0, snap: 0, bookmarks: [], rpmA: 0.9, rpmB: 0 },
    process: { profile: 'FDM', minWeb: 2, minHole: 3, clearance: 0.4, split: true, seam: 4, fillSmall: true, capsSeparate: false },
    room: { W: 4900, D: 4150, H: 2700, lampZ: 940, exposure: 1, ambient: 0.015 },
    res: 0.7,
  });
  // Twist 0.85 leans the slots at 50 degrees, which FDM prints without supports.
  // Pendant: the stem comes in from above, so the top caps carry the bores (inner passes the LED board, outer rides on an 8 mm stem).
  s.shells[0] = mkShell('cylinder', 50, 3, -82.5, 119.5, 6, 6, 'slots', { N: 31, twist: 0.85, wobA: 0, wobK: 1.5, duty: 0.5 }, false, { on: true, follow: true, hub: 24, bore: 6 }, { on: true, follow: true, hub: 24 });
  s.shells[1] = mkShell('cylinder', 76, 3, -108.5, 145.5, 6, 6, 'slots', { N: 30, twist: 0.85, duty: 0.45 }, false, { on: true, follow: true, hub: 24, bore: 4.5 }, { on: true, follow: true, hub: 24 });
  fitOuter(s);
  return s;
}
// One shell and an all-round die: the shell's own pattern lands in the room, with no moiré.
function singleShell(shell) {
  const s = tableUplightState();
  s.lamp.shells = 'one'; s.plan.target = 'everywhere'; s.shells[0] = shell;
  fitOuter(s);
  return s;
}
const ALLROUND_SRC = { type: 'disc', size: 1.4, length: 30, z: 0, emit: 'omni', color: 'warm' }, RGB_SRC = Object.assign({}, ALLROUND_SRC, { rgb: true, spacing: 3 });
const SHADE_CAP = { on: true, follow: true, hub: 24 };
const leafShade = () => singleShell(mkShell('cylinder', 50, 3, -70, 95, 6, 6, 'leaf', {}, false, SHADE_CAP));
const girihLantern = () => singleShell(mkShell('cylinder', 60, 3, -90, 90, 6, 6, 'girih', { N: 4 }, false, { on: true, follow: true, hub: 18, bore: 6 }));
const UPLIGHT_SRC = { type: 'disc', size: 1.4, length: 30, z: 0, emit: 'up', color: 'warm' };
function helixState() {
  const s = tableUplightState();
  s.fit.auto = false; s.plan.target = 'walls';
  s.shells[0] = mkShell('cylinder', 58, 3.5, -90, 90, 10, 10, 'slots', { N: 40, duty: 0.4 });
  s.shells[1] = mkShell('cylinder', 70, 3.5, -96, 96, 10, 10, 'slots', { N: 43, duty: 0.4 });
  return s;
}
const PRESETS = [
  { name: 'Mirrored spiral pendant (default)', group: 'Pendants', source: { type: 'line', size: 1.4, length: 8, z: 10, emit: 'omni', color: 'warm' }, mount: 'pendant', lampZ: 940, make: () => defaultState() },
  { name: 'Leaf shade', group: 'Single shell', source: ALLROUND_SRC, mount: 'table', make: leafShade },
  { name: 'Leaf shade, coloured shadows', group: 'Single shell', source: RGB_SRC, mount: 'table', make: leafShade },
  { name: 'Lotus shade', group: 'Single shell', source: ALLROUND_SRC, mount: 'table', make: () => singleShell(mkShell('cylinder', 60, 3, -80, 105, 6, 6, 'lotus', { aspect: 2.1 }, false, SHADE_CAP)) },
  { name: 'Swirling dots globe', group: 'Single shell', source: ALLROUND_SRC, mount: 'table', make: () => singleShell(mkShell('sphere', 65, 3, -58, 61, 4, 4, 'swirl', {})) },
  { name: 'Box rosette lantern', group: 'Single shell', source: ALLROUND_SRC, mount: 'table', make: () => singleShell(mkShell('cylinder', 60, 3, -66, 66, 4, 4, 'facets', { solid: 'box' }, false, { on: true, follow: true, hub: 13 })) },
  { name: 'Girih star lantern', group: 'Single shell', source: ALLROUND_SRC, mount: 'pendant', make: girihLantern },
  { name: 'Girih star lantern, coloured shadows', group: 'Single shell', source: RGB_SRC, mount: 'pendant', make: girihLantern },
  { name: 'Dodecahedron rosette globe', group: 'Single shell', source: ALLROUND_SRC, mount: 'pendant', make: () => singleShell(mkShell('sphere', 65, 3, -61, 61, 3, 3, 'facets', {})) },
  { name: 'Icosahedron rosette globe', group: 'Single shell', source: ALLROUND_SRC, mount: 'pendant', make: () => singleShell(mkShell('sphere', 75, 3, -71, 71, 3, 3, 'facets', { solid: 'icosa', frame: 4 })) },
  { name: 'Table uplight, auto-fitted', group: 'Table uplights', source: UPLIGHT_SRC, mount: 'table', make: () => tableUplightState() },
  { name: 'Uplight: phyllotaxis dots', group: 'Table uplights', source: UPLIGHT_SRC, mount: 'table', make: () => uplight('phyllo', { N: 260, size: 0.6 }, { detune: 13 }) },
  { name: 'Uplight: Voronoi cells', group: 'Table uplights', source: UPLIGHT_SRC, mount: 'table', make: () => { const s = uplight('voronoi', { N: 150, web: 3, jitter: 0.6, seed: 7 }, { mode: 'independent' });
    Object.assign(s.shells[1].pattern.params.voronoi, { N: 170, seed: 21 }); return s; } },
  { name: 'Uplight: wavy rings', group: 'Table uplights', source: UPLIGHT_SRC, mount: 'table', make: () => uplight('rings', { pitch: 8, K: 6, amp: 2, duty: 0.45, bridges: 12, bridgeW: 3 }, { detune: 1 }) },
  { name: 'Uplight: counter-spirals', group: 'Table uplights', source: UPLIGHT_SRC, mount: 'table', make: () => uplight('slots', { N: 30, twist: 1.2, duty: 0.45 }, { detune: 0, mirror: true }) },
  { name: 'Uplight: superformula stars', group: 'Table uplights', source: UPLIGHT_SRC, mount: 'table', make: () => uplight('superformula', { N: 14, rows: 5, m: 5, n1: 0.8, n2: 1.2, n3: 1.2, size: 0.7 }, { detune: 2 }) },
  { name: 'Wall wash: filament and slots', group: 'Other targets', source: { type: 'line', size: 1.4, length: 30, z: 0, emit: 'omni', color: 'warm' }, make: () => { const s = tableUplightState();
    s.plan.target = 'walls';
    s.shells[0] = mkShell('cylinder', 55, 3, -80, 80, 10, 10, 'slots', { N: 24, duty: 0.42 });
    s.shells[1] = mkShell('cylinder', 67, 3, -89, 89, 19, 19, 'slots', { N: 26, duty: 0.42 });
    s.link = { mode: 'linked', detune: 2, mirror: false }; fitOuter(s); return s; } },
  { name: 'Helix moiré, cylinders', make: () => helixState() },
  { name: 'Phyllotaxis globe', make: () => { const s = tableUplightState(); s.fit.auto = false; s.plan.target = 'everywhere';
    s.shells[0] = mkShell('sphere', 58, 3.5, -46, 50, 6, 6, 'phyllo', { N: 360, size: 0.6 });
    s.shells[1] = mkShell('sphere', 74, 3.5, -58, 64, 6, 6, 'phyllo', { N: 380, size: 0.6 });
    s.link = { mode: 'linked', detune: 21, mirror: false }; return s; } },
  { name: 'Rings over Voronoi', make: () => { const s = tableUplightState(); s.fit.auto = false; s.plan.target = 'walls';
    s.shells[0] = mkShell('cylinder', 56, 3.5, -85, 85, 9, 9, 'rings', { pitch: 7, K: 8, amp: 1.5, duty: 0.45, bridges: 14, bridgeW: 3 });
    s.shells[1] = mkShell('cylinder', 70, 3.5, -92, 92, 9, 9, 'voronoi', { N: 220, web: 3.2, jitter: 0.7, seed: 11 });
    s.link = { mode: 'independent', detune: 0, mirror: false }; return s; } },
  { name: 'Counter-spirals', make: () => { const s = tableUplightState(); s.fit.auto = false; s.plan.target = 'walls';
    s.shells[0] = mkShell('cylinder', 58, 3.5, -90, 90, 10, 10, 'slots', { N: 30, twist: 1.1, duty: 0.42 });
    s.shells[1] = mkShell('cylinder', 70, 3.5, -96, 96, 10, 10, 'slots', { N: 30, twist: 1.1, duty: 0.42 });
    s.link = { mode: 'linked', detune: 0, mirror: true }; return s; } },
  { name: 'Uplight: slots, 5 mm cap gap', group: 'Table uplights', mount: 'table', source: { type: 'disc', size: 1.4, length: 30, z: 0, emit: 'up', color: 'warm' }, make: () => { const s = tableUplightState(); s.fit.auto = false;
    s.shells[0] = mkShell('cylinder', 50, 3, -25, 110, 25, 6, 'slots', { N: 36, duty: 0.45 }, false, { on: true, follow: true, hub: 24 });
    s.shells[1] = mkShell('cylinder', 62, 3, -30, 118, 30, 6, 'slots', { N: 39, duty: 0.45 }, false, { on: true, follow: true, hub: 24 });
    s.link = { mode: 'linked', detune: 3, mirror: false }; return s; } },
  { name: 'Superformula lantern', make: () => { const s = tableUplightState(); s.fit.auto = false; s.plan.target = 'everywhere';
    s.shells[0] = mkShell('sphere', 60, 3.5, -48, 52, 6, 6, 'superformula', { N: 16, rows: 6, m: 5, n1: 0.8, n2: 1.2, n3: 1.2, size: 0.66 });
    s.shells[1] = mkShell('sphere', 76, 3.5, -60, 66, 6, 6, 'voronoi', { N: 150, web: 3, jitter: 0.5, seed: 3 });
    s.link = { mode: 'independent', detune: 0, mirror: false }; return s; } },
];
function effectivePatterns(st) { return linkedPair(st, sh => sh.pattern); }
function effectiveCaps(st) { return linkedPair(st, sh => sh.cap.follow ? sh.pattern : sh.cap.pattern); }
function effectiveCapsBot(st) { return linkedPair(st, sh => sh.capBot.follow ? sh.pattern : sh.capBot.pattern); }
function capFollowsBot(st, k) { return (st.link.mode === 'linked' ? st.shells[0] : st.shells[k]).capBot.follow; }
function capFollows(st, k) { return (st.link.mode === 'linked' ? st.shells[0] : st.shells[k]).cap.follow; }
// Load a saved design. Caps saved before "follow" existed kept their own pattern.
function loadDesign(raw) {
  if (!raw || !Array.isArray(raw.shells)) throw new Error('it has no shells in it.');
  for (const sh of raw.shells) for (const q of [sh, sh && sh.cap, sh && sh.capBot]) {
    const g = q && q.pattern && q.pattern.gen; if (g && !GENS[g]) throw new Error(`this version has no “${g}” pattern.`);
  }
  const S = mergeDeep(defaultState(), raw);
  if (!raw.fit) S.fit.auto = false;
  raw.shells.forEach((sh, k) => {
    const T = S.shells[k]; if (!T || !sh) return;
    if (sh.cap && !('follow' in sh.cap)) T.cap.follow = false;
    if (sh.cap && !('bore' in sh.cap)) T.cap.bore = 0;          // saved before bores existed: solid hub
    if (!sh.capBot) { T.capBot.on = false; T.capBot.bore = 0; } // saved before bottom caps existed: open bottom
  });
  return S;
}
function linkedPair(st, pick) {
  const A = pick(st.shells[0]);
  let B = pick(st.shells[1]);
  if (st.link.mode === 'linked') {
    const key = GENS[A.gen].count, def = GENS[A.gen].params.find(q => q.k === key);
    const params = JSON.parse(JSON.stringify(A.params));
    params[A.gen][key] = Math.max(def.min, Math.round(A.params[A.gen][key] + st.link.detune));
    B = { gen: A.gen, invert: A.invert, phase: A.phase, params };
  }
  const flat = p => ({ gen: p.gen, invert: p.invert, phase: p.phase, params: p.params[p.gen] });
  return [flat(A), flat(B)];
}
function mergeDeep(base, over) {
  if (Array.isArray(base)) return Array.isArray(over) ? over.map((v, i) => i < base.length ? mergeDeep(base[i], v) : v) : base;
  if (base && typeof base === 'object') {
    const o = { ...base };
    if (over && typeof over === 'object') for (const k in over) o[k] = k in base ? mergeDeep(base[k], over[k]) : over[k];
    return o;
  }
  return (over === undefined || over === null || typeof over !== typeof base) ? base : over;
}
if (typeof module !== 'undefined') module.exports = { effectiveCapsBot, capFollowsBot, mkCap, fitOuter, helixState, tableUplightState, defaultState, PRESETS, effectivePatterns, effectiveCaps, capFollows, loadDesign, mergeDeep, mkShell };
