/* Japan Escape v2 — world-building helpers: PBR materials, props, characters, weather & particles */
(() => {
const J = window.JE = window.JE || {};
const T = THREE;

J.mkStage = (idx, o) => {
  const S = Object.assign({ idx, group: new T.Group(), colliders: [], acts: [], rings: [], sync() {}, update: null, finale: null, objective: () => '' }, o);
  J._building = S; return S;
};

/* materials */
J.mat = (c, o = {}) => {
  if (o.basic) return new T.MeshBasicMaterial({ color: c, map: o.map || null, transparent: !!o.transparent, opacity: o.opacity ?? 1, side: o.side || T.FrontSide, toneMapped: o.toneMapped ?? false, fog: o.fog ?? true, depthWrite: o.depthWrite ?? true, blending: o.add ? T.AdditiveBlending : T.NormalBlending });
  return new T.MeshStandardMaterial({ color: c, map: o.map || null, roughness: o.r ?? 0.75, metalness: o.m ?? 0, emissive: o.e ?? 0x000000, emissiveIntensity: o.ei ?? 1, transparent: !!o.transparent, opacity: o.opacity ?? 1, side: o.side || T.FrontSide, envMapIntensity: o.env ?? 0.45, flatShading: !!o.flat });
};
const aabb = (x, z, w, d, ry) => { const sw = Math.abs(Math.cos(ry)) * w + Math.abs(Math.sin(ry)) * d, sd = Math.abs(Math.sin(ry)) * w + Math.abs(Math.cos(ry)) * d; return [x - sw / 2, x + sw / 2, z - sd / 2, z + sd / 2]; };
J.mesh = (geo, mat, x = 0, y = 0, z = 0, parent) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); if (parent) parent.add(m); return m; };
J.box = (w, h, d, c, x, y, z, parent, o = {}) => { const m = J.mesh(new T.BoxGeometry(w, h, d), o.mat || J.mat(c, o), x, y, z, parent); if (o.ry) m.rotation.y = o.ry; if (o.collide && J._building) J._building.colliders.push(aabb(x, z, w, d, o.ry || 0)); return m; };
J.cyl = (rt, rb, h, c, x, y, z, parent, o = {}) => { const m = J.mesh(new T.CylinderGeometry(rt, rb, h, o.seg || 18), o.mat || J.mat(c, o), x, y, z, parent); if (o.collide && J._building) J._building.colliders.push(aabb(x, z, rb * 2, rb * 2, 0)); return m; };
J.sphere = (r, c, x, y, z, parent, o = {}) => J.mesh(new T.SphereGeometry(r, o.seg || 18, o.seg2 || 14), o.mat || J.mat(c, o), x, y, z, parent);
J.collider = (x, z, w, d) => J._building && J._building.colliders.push(aabb(x, z, w, d, 0));

/* canvas textures */
J.tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.userData = { canvas: c, g, draw }; return t; };
J.redraw = (t, ...a) => { const { g, canvas: c, draw } = t.userData; g.clearRect(0, 0, c.width, c.height); draw(g, c.width, c.height, ...a); t.needsUpdate = true; };
J.plane = (w, h, tex, x, y, z, ry, parent, o = {}) => { const m = J.mesh(new T.PlaneGeometry(w, h), o.std ? J.mat(0xffffff, { map: tex, r: o.r ?? .85, transparent: o.transparent }) : new T.MeshBasicMaterial({ map: tex, transparent: !!o.transparent, side: o.double ? T.DoubleSide : T.FrontSide, toneMapped: o.glow ? false : true, color: o.tint ?? 0xffffff, fog: o.fog ?? true, depthWrite: o.depthWrite ?? true }), x, y, z, parent); m.rotation.y = ry || 0; return m; };
J.font = (px, w = 700, fam = "'Tajawal','IBM Plex Sans Arabic',sans-serif") => `${w} ${px}px ${fam}`;
J.jp = (px, w = 700) => `${w} ${px}px 'Shippori Mincho','Noto Serif JP',serif`;
J.emoji = px => `${px}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
J.roundRect = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
J.signTex = (lines, o = {}) => J.tex(o.w || 512, o.h || 256, (g, w, h) => {
  g.fillStyle = o.bg || '#f6efe2'; g.fillRect(0, 0, w, h);
  if (o.border) { g.strokeStyle = o.border; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach(([t, px, col, y, jp]) => { g.fillStyle = col || '#1d1714'; g.font = jp ? J.jp(px) : J.font(px); g.direction = /[؀-ۿ]/.test(t) ? 'rtl' : 'ltr'; g.fillText(t, w / 2, y * h, w - 30); });
});
J.neonTex = (txt, col, o = {}) => J.tex(o.w || 512, o.h || 192, (g, w, h) => {
  g.fillStyle = o.bg || '#0b0710'; g.fillRect(0, 0, w, h);
  g.strokeStyle = col; g.lineWidth = 6; g.globalAlpha = .6; J.roundRect(g, 8, 8, w - 16, h - 16, 18); g.stroke(); g.globalAlpha = 1;
  g.shadowColor = col; g.shadowBlur = 26; g.fillStyle = '#fff'; g.font = o.jp === false ? J.font(h * .46, 800) : J.jp(h * .46); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(txt, w / 2, h / 2 + 4); g.fillStyle = col; g.globalAlpha = .55; g.fillText(txt, w / 2, h / 2 + 4); g.globalAlpha = 1;
});
J.woodTex = (base = '#7a5534') => J.tex(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(0,0,0,${0.08 + (i % 3) * 0.05})`; g.fillRect(0, i * 64, w, 2); for (let k = 0; k < 14; k++) { g.strokeStyle = `rgba(40,20,8,${Math.random() * .18})`; g.beginPath(); const y = i * 64 + Math.random() * 64; g.moveTo(0, y); g.bezierCurveTo(w * .3, y + 6, w * .6, y - 6, w, y + 3); g.stroke(); } g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(((i * 173) % 400) + 40, i * 64, 3, 64); } });
J.floor = (S, w, d, tex, rep, x = 0, z = 0, o = {}) => { tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(rep[0], rep[1]); const m = J.mesh(new T.PlaneGeometry(w, d), J.mat(0xffffff, { map: tex, r: o.r ?? .7, m: o.m ?? 0, env: o.env ?? .5 }), x, o.y || 0, z, S.group); m.rotation.x = -Math.PI / 2; return m; };
J.walls = (S, w, d, h, mat, ceil) => {
  const g = S.group;
  [[0, -d / 2, 0, w], [0, d / 2, Math.PI, w], [-w / 2, 0, Math.PI / 2, d], [w / 2, 0, -Math.PI / 2, d]].forEach(([x, z, r, len]) => { const p = J.mesh(new T.PlaneGeometry(len, h), mat, x, h / 2, z, g); p.rotation.y = r; });
  if (ceil) { const c = J.mesh(new T.PlaneGeometry(w, d), ceil, 0, h, 0, g); c.rotation.x = Math.PI / 2; }
};
J.light = (S, c, i, d, x, y, z) => { const l = new T.PointLight(c, i, d, 2); l.position.set(x, y, z); S.group.add(l); return l; };
J.lantern = (S, x, y, z, c = 0xd8412c, txt = '') => {
  const g = new T.Group(); g.position.set(x, y, z); S.group.add(g);
  const tex = J.tex(256, 256, (q, w, h) => { const gr = q.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); gr.addColorStop(0, '#ffe0a0'); gr.addColorStop(1, '#' + c.toString(16).padStart(6, '0')); q.fillStyle = gr; q.fillRect(0, 0, w, h); q.strokeStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 8; i++) { q.beginPath(); q.moveTo(0, i * 32 + 8); q.lineTo(w, i * 32 + 8); q.stroke(); } if (txt) { q.fillStyle = '#1d1714'; q.font = J.jp(90); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(txt, w / 2, h / 2); } });
  const b = J.mesh(new T.SphereGeometry(0.28, 20, 16), new T.MeshBasicMaterial({ map: tex, toneMapped: true, color: 0xeeeeee }), 0, 0, 0, g); b.scale.y = 1.25;
  J.cyl(0.17, 0.17, 0.06, 0x111111, 0, 0.36, 0, g); J.cyl(0.17, 0.17, 0.06, 0x111111, 0, -0.36, 0, g);
  return g;
};
J.ring = (S, x, z, r = .6) => { const m = J.mesh(new T.RingGeometry(r * .82, r, 48), new T.MeshBasicMaterial({ color: 0xffc861, transparent: true, opacity: .7, toneMapped: false, depthWrite: false }), x, .03, z, S.group); m.rotation.x = -Math.PI / 2; S.rings.push(m); return m; };

/* characters: articulated low-poly people */
J.person = (o = {}) => {
  const g = new T.Group();
  const top = J.mat(o.top ?? 0x3a4a6a, { r: .8 }), bot = J.mat(o.bottom ?? 0x222222, { r: .85 }), skin = J.mat(o.skin ?? 0xf0c9a0, { r: .6 });
  const torso = J.mesh(new T.CapsuleGeometry(0.24, 0.42, 6, 12), top, 0, 1.12, 0, g);
  if (o.apron) J.box(0.42, 0.62, 0.04, o.apron, 0, 0.98, 0.23, g);
  if (o.coat) { const c = J.mesh(new T.CylinderGeometry(0.27, 0.42, 0.9, 14, 1, true), J.mat(o.coat, { side: T.DoubleSide }), 0, 0.82, 0, g); }
  const legs = [-0.12, 0.12].map(x => { const p = new T.Group(); p.position.set(x, 0.78, 0); g.add(p); J.mesh(new T.CapsuleGeometry(0.09, 0.56, 4, 8), bot, 0, -0.38, 0, p); J.box(0.14, 0.08, 0.26, 0x1a1410, 0, -0.74, 0.05, p); return p; });
  const arm = s => { const sh = new T.Group(); sh.position.set(s * 0.32, 1.38, 0); g.add(sh); J.mesh(new T.CapsuleGeometry(0.075, 0.28, 4, 8), top, 0, -0.18, 0, sh); const el = new T.Group(); el.position.y = -0.36; sh.add(el); J.mesh(new T.CapsuleGeometry(0.068, 0.24, 4, 8), top, 0, -0.15, 0, el); J.sphere(0.07, 0, 0, -0.32, 0, el, { mat: skin }); return { a: sh, el }; };
  const R = arm(-1), L = arm(1);
  const head = J.sphere(0.21, 0, 0, 1.72, 0, g, { mat: skin });
  if (o.hair !== false) { const hr = J.mesh(new T.SphereGeometry(0.225, 18, 12, 0, Math.PI * 2, 0, Math.PI * .55), J.mat(o.hair ?? 0x1a1410, { r: .9 }), 0, 1.74, -0.01, g); }
  [-0.07, 0.07].forEach(x => J.sphere(0.022, 0x111111, x, 1.74, 0.19, g));
  if (o.hat === 'chef') { J.cyl(0.19, 0.19, 0.28, 0xffffff, 0, 1.98, 0, g); J.sphere(0.24, 0xffffff, 0, 2.15, 0, g).scale.y = .7; }
  if (o.hat === 'band') J.cyl(0.225, 0.225, 0.07, 0xffffff, 0, 1.86, 0, g);
  if (o.hat === 'fedora') { J.cyl(0.36, 0.36, 0.03, 0x2a2a30, 0, 1.92, 0, g); J.cyl(0.2, 0.23, 0.2, 0x2a2a30, 0, 2.02, 0, g); J.cyl(0.235, 0.235, 0.04, 0xc8341c, 0, 1.96, 0, g); }
  if (o.cap) { J.cyl(0.23, 0.24, 0.12, o.cap, 0, 1.9, 0, g); J.box(0.28, 0.025, 0.2, o.cap, 0, 1.86, 0.2, g); }
  if (o.mask) { const mk = J.mesh(new T.ConeGeometry(0.14, 0.3, 4), J.mat(0xfafafa, { r: .4 }), 0, 1.7, 0.24, g); mk.rotation.x = Math.PI / 2; mk.rotation.y = Math.PI / 4; [-0.12, 0.12].forEach(x => J.mesh(new T.ConeGeometry(0.06, 0.18, 4), J.mat(0xfafafa), x, 1.95, 0.05, g)); J.box(0.2, 0.02, 0.02, 0xc8341c, 0, 1.74, 0.36, g, { basic: true }); [-0.05, 0.05].forEach(x => J.box(0.05, 0.015, 0.02, 0xc8341c, x, 1.79, 0.32, g, { basic: true })); }
  if (o.tail) { const t = new T.Group(); t.position.set(0, 0.85, -0.25); g.add(t); const tl = J.mesh(new T.ConeGeometry(0.13, 0.7, 10), J.mat(0xe98a3a), 0, 0.3, -0.1, t); tl.rotation.x = -0.9; J.sphere(0.08, 0xffffff, 0, 0.62, -0.38, t); g.userData.tail = t; }
  g.userData = Object.assign(g.userData, { R, L, legs, head, torso });
  return g;
};
J.nameSprite = (text, color = '#fff') => {
  const t = J.tex(256, 64, (g, w, h) => { g.font = J.font(30); g.textAlign = 'center'; g.textBaseline = 'middle'; const tw = Math.min(240, g.measureText(text).width + 28); g.fillStyle = 'rgba(15,10,8,.7)'; J.roundRect(g, (w - tw) / 2, 6, tw, 50, 24); g.fill(); g.fillStyle = color; g.fillText(text, w / 2, h / 2 + 1, 220); });
  const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true, toneMapped: false })); s.scale.set(1.1, .275, 1); s.renderOrder = 10; return s;
};

/* weather & particles */
J.rain = (S, box, n = 900, col = 0x9fb8d8) => {
  const [x0, x1, y1, z0, z1] = box, pos = new Float32Array(n * 6), sp = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = x0 + Math.random() * (x1 - x0), y = Math.random() * y1, z = z0 + Math.random() * (z1 - z0); pos.set([x, y, z, x - .02, y - .35, z], i * 6); sp[i] = 9 + Math.random() * 5; }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  const m = new T.LineSegments(geo, new T.LineBasicMaterial({ color: col, transparent: true, opacity: .45, toneMapped: false, depthWrite: false }));
  m.frustumCulled = false; S.group.add(m);
  return dt => { for (let i = 0; i < n; i++) { const k = i * 6; let y = pos[k + 1] - sp[i] * dt; if (y < 0) y += y1; pos[k + 1] = y; pos[k + 4] = y - .35; } geo.attributes.position.needsUpdate = true; };
};
const softTex = (() => { let t; return () => t || (t = J.tex(64, 64, (g, w, h) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); })); })();
J.softTex = softTex;
J.steam = (S, x, y, z, n = 14, o = {}) => {
  const parts = []; const mat = new T.SpriteMaterial({ map: softTex(), color: o.color ?? 0xffffff, transparent: true, depthWrite: false, opacity: .25, toneMapped: true });
  for (let i = 0; i < n; i++) { const s = new T.Sprite(mat.clone()); s.userData.p = Math.random(); s.userData.o = Math.random() * 6; S.group.add(s); parts.push(s); }
  const h = o.h ?? 1.1, w = o.w ?? .5;
  return (dt, t, on = true) => parts.forEach(s => { s.visible = on; s.userData.p = (s.userData.p + dt * (o.speed ?? .35)) % 1; const p = s.userData.p; s.position.set(x + Math.sin(t + s.userData.o) * .12 * p, y + p * h, z + Math.cos(t * .8 + s.userData.o) * .1 * p); const sc = w * (.4 + p * 1.4); s.scale.set(sc, sc, 1); s.material.opacity = (o.op ?? .3) * Math.sin(p * Math.PI); });
};
J.motes = (S, box, n = 120, col = 0xffe6b0, size = .05) => {
  const [x0, x1, y0, y1, z0, z1] = box, pos = new Float32Array(n * 3), ph = new Float32Array(n);
  for (let i = 0; i < n; i++) { pos.set([x0 + Math.random() * (x1 - x0), y0 + Math.random() * (y1 - y0), z0 + Math.random() * (z1 - z0)], i * 3); ph[i] = Math.random() * 6; }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  const p = new T.Points(geo, new T.PointsMaterial({ color: col, size, map: softTex(), transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); S.group.add(p);
  return (dt, t) => { for (let i = 0; i < n; i++) { pos[i * 3 + 1] += Math.sin(t * .6 + ph[i]) * dt * .05; pos[i * 3] += Math.cos(t * .4 + ph[i]) * dt * .04; } geo.attributes.position.needsUpdate = true; };
};
J.petals = (S, box, n = 160) => {
  const [x0, x1, y1, z0, z1] = box, mats = new T.MeshBasicMaterial({ color: 0xffc0d4, side: T.DoubleSide, transparent: true, opacity: .9 });
  const im = new T.InstancedMesh(new T.PlaneGeometry(.07, .05), mats, n), d = new T.Object3D(), st = [];
  for (let i = 0; i < n; i++) st.push({ x: x0 + Math.random() * (x1 - x0), y: Math.random() * y1, z: z0 + Math.random() * (z1 - z0), s: .4 + Math.random() * .5, r: Math.random() * 6 });
  S.group.add(im);
  return (dt, t) => { st.forEach((p, i) => { p.y -= dt * p.s; p.x += Math.sin(t + p.r) * dt * .4; if (p.y < 0) p.y = y1; d.position.set(p.x, p.y, p.z); d.rotation.set(t * 2 + p.r, t + p.r, 0); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }); im.instanceMatrix.needsUpdate = true; };
};
J.puff = (S, x, y, z, n = 24, col = 0xffffff) => {
  const parts = [];
  for (let i = 0; i < n; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: softTex(), color: col, transparent: true, depthWrite: false, opacity: .8 })); s.position.set(x, y, z); s.userData.v = new T.Vector3((Math.random() - .5) * 2.5, Math.random() * 2, (Math.random() - .5) * 2.5); s.userData.life = 1; S.group.add(s); parts.push(s); }
  S.puffs = (S.puffs || []).concat(parts);
};
J.updPuffs = (S, dt) => { if (!S.puffs) return; S.puffs = S.puffs.filter(s => { s.userData.life -= dt * 1.2; if (s.userData.life <= 0) { S.group.remove(s); s.material.dispose(); return false; } s.position.addScaledVector(s.userData.v, dt); s.material.opacity = s.userData.life * .8; const k = .3 + (1 - s.userData.life) * 1.4; s.scale.set(k, k, 1); return true; }); };
/* waving cloth (noren / curtains) */
J.cloth = (S, w, h, tex, x, y, z, ry = 0) => {
  const geo = new T.PlaneGeometry(w, h, 24, 8); const m = J.mesh(geo, J.mat(0xffffff, { map: tex, side: T.DoubleSide, r: .9 }), x, y, z, S.group); m.rotation.y = ry;
  const base = geo.attributes.position.array.slice();
  return t => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const bx = base[i * 3], by = base[i * 3 + 1], k = (h / 2 - by) / h; p.setZ(i, Math.sin(t * 1.6 + bx * 1.3) * .045 * k + Math.sin(t * 2.7 + bx * 3.1) * .02 * k); } p.needsUpdate = true; };
};
})();
