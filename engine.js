/* Japan Escape v2 — engine: cinematic renderer (bloom + grade), first-person controls (WASD/mouse-lock/joystick), proximity interaction, audio, subtitles */
(() => {
const J = window.JE = window.JE || {};
const T = THREE, A = window.ADDONS;
let renderer, scene, camera, composer, bloom, grade, canvas;
const P = J.player = { x: 0, z: 0, yaw: 0, pitch: 0, h: 1.62, lock: 0 };
const keys = {}, joy = { x: 0, y: 0 };
let stage = null, tween = null, bob = 0, shake = 0, locked = false, drag = null, near = null, lastT = 0, perfAcc = 0, perfN = 0, perfLevel = 0;
J.coarse = matchMedia('(pointer:coarse)').matches;
J.peers3d = new Map();

const GradeShader = {
  uniforms: { tDiffuse: { value: null }, t: { value: 0 }, vig: { value: 0.9 }, warm: { value: 0.04 } },
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse;uniform float t,vig,warm;varying vec2 vUv;
    float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    void main(){vec4 c=texture2D(tDiffuse,vUv);vec2 d=vUv-.5;float v=1.-dot(d,d)*vig*1.6;
      c.rgb*=v;c.r+=warm*c.r;c.b-=warm*.6*c.b;c.rgb+=(h(vUv*vec2(731.,513.)+t)-.5)*.035;gl_FragColor=c;}`
};

J.init = (cv) => {
  canvas = cv;
  renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.25));
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1;
  renderer.outputColorSpace = T.SRGBColorSpace;
  scene = new T.Scene();
  camera = new T.PerspectiveCamera(70, 1, 0.05, 900); camera.rotation.order = 'YXZ'; scene.add(camera);
  const pm = new T.PMREMGenerator(renderer); J.envTex = pm.fromScene(new A.RoomEnvironment(), 0.04).texture; scene.environment = J.envTex;
  composer = new A.EffectComposer(renderer);
  composer.addPass(new A.RenderPass(scene, camera));
  bloom = new A.UnrealBloomPass(new T.Vector2(512, 512), 0.4, 0.5, 0.9); composer.addPass(bloom);
  grade = new A.ShaderPass(GradeShader); composer.addPass(grade);
  composer.addPass(new A.OutputPass());
  J.scene = scene; J.camera = camera; J.renderer = renderer;
  const rs = () => { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); composer.setSize(w, h); camera.aspect = w / h; camera.fov = w < h ? 80 : 70; camera.updateProjectionMatrix(); };
  addEventListener('resize', rs); rs();
  bindInput();
  requestAnimationFrame(loop);
};

/* ---------- stages ---------- */
J.setStage = (st) => {
  if (stage) { scene.remove(stage.group); stage.dispose && stage.dispose(); disposeTree(stage.group); }
  stage = st; J.stage = st; near = null; J.onPrompt && J.onPrompt(null);
  if (!st) return;
  scene.add(st.group);
  scene.background = st.skyTex || new T.Color(st.sky ?? 0x0c0806);
  scene.fog = st.fog ? new T.Fog(st.fog[0], st.fog[1], st.fog[2]) : null;
  renderer.toneMappingExposure = st.exposure ?? 1;
  bloom.strength = st.bloom ? st.bloom[0] : 0.4; bloom.threshold = st.bloom ? st.bloom[1] : 0.9; bloom.radius = 0.45;
  grade.uniforms.warm.value = st.warm ?? 0.04;
  P.x = st.spawn[0]; P.z = st.spawn[1]; P.yaw = st.spawn[2] || 0; P.pitch = st.spawn[3] || 0;
  J.peers3d.forEach(p => { p.mesh = null; });
};
function disposeTree(o) {
  o.traverse(n => {
    if (n.geometry) n.geometry.dispose();
    if (n.material) [].concat(n.material).forEach(m => { for (const k in m) if (m[k] && m[k].isTexture && m[k] !== J.envTex) m[k].dispose(); m.dispose(); });
  });
}

/* ---------- interaction registry ---------- */
J.act = (obj, label, fn, range = 2.4, o = {}) => {
  obj.userData.act = { label, fn, range, when: o.when, global: o.global, fov: o.fov };
  if (J._building) J._building.acts.push(obj);
  return obj;
};
const _v = new T.Vector3(), _d = new T.Vector3();
function visibleChain(o) { while (o) { if (!o.visible) return false; o = o.parent; } return true; }
function findNear() {
  if (!stage || P.lock) return null;
  camera.getWorldDirection(_d);
  const fx = _d.x, fz = _d.z, fl = Math.hypot(fx, fz) || 1;
  let best = null, bs = 1e9;
  for (const o of stage.acts) {
    const a = o.userData.act; if (!a || !visibleChain(o)) continue;
    if (a.when && !a.when()) continue;
    o.getWorldPosition(_v);
    const dx = _v.x - P.x, dz = _v.z - P.z, d = Math.hypot(dx, dz);
    if (!a.global && d > a.range) continue;
    let ang;
    if (a.global) { const dy = _v.y - P.h; const l = Math.hypot(dx, dy, dz); ang = Math.acos(Math.max(-1, Math.min(1, (_d.x * dx + _d.y * dy + _d.z * dz) / l))); if (ang > (a.fov || 0.3)) continue; }
    else { ang = d < 0.9 ? 0 : Math.acos(Math.max(-1, Math.min(1, (fx * dx + fz * dz) / (fl * d)))); if (ang > (a.fov || 1.15)) continue; }
    const s = (a.global ? 0 : d) + ang * 1.6;
    if (s < bs) { bs = s; best = o; }
  }
  return best;
}
J.interact = () => {
  if (!near || P.lock) return;
  const a = near.userData.act; J.audio.unlock(); a.fn(near);
};

/* ---------- input ---------- */
const modalOpen = () => J.uiBlocking && J.uiBlocking();
function bindInput() {
  addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('input,textarea,select')) return;
    if (modalOpen()) return;
    keys[e.code] = true;
    if (/^(KeyW|KeyA|KeyS|KeyD|ArrowUp|ArrowDown|ArrowLeft|ArrowRight)$/.test(e.code) && J.onKeyMove) J.onKeyMove();
    if (e.code === 'KeyE' || e.code === 'Enter') J.interact();
    if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
  });
  addEventListener('keyup', e => { keys[e.code] = false; });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
  document.addEventListener('pointerlockchange', () => { locked = document.pointerLockElement === canvas; J.onLock && J.onLock(locked); });
  document.addEventListener('mousemove', e => { if (!locked || P.lock) return; P.yaw -= e.movementX * 0.0022; P.pitch = clampP(P.pitch - e.movementY * 0.0022); });
  canvas.addEventListener('pointerdown', e => {
    if (!stage || modalOpen()) return;
    J.audio.unlock(); try { canvas.focus({ preventScroll: true }); } catch (_) {}
    if (e.pointerType === 'touch' && J.onTouch) J.onTouch();
    if (e.pointerType === 'mouse' && !locked && !J.coarse && J.allowLock) { try { const r = canvas.requestPointerLock(); r && r.catch && r.catch(() => {}); } catch (_) {} }
    if (!locked) drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
  });
  canvas.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId || P.lock) return;
    const s = e.pointerType === 'touch' ? 0.0068 : 0.005;
    P.yaw -= (e.clientX - drag.x) * s; P.pitch = clampP(P.pitch - (e.clientY - drag.y) * s); drag.x = e.clientX; drag.y = e.clientY;
  });
  const end = e => { if (drag && drag.id === e.pointerId) drag = null; };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
  // joystick
  const j = document.getElementById('joy'), k = document.getElementById('knob');
  if (j) {
    let id = null, cx = 0, cy = 0;
    const mv = e => { if (e.pointerId !== id) return; let dx = e.clientX - cx, dy = e.clientY - cy; const l = Math.hypot(dx, dy); if (l > 50) { dx *= 50 / l; dy *= 50 / l; } joy.x = dx / 50; joy.y = dy / 50; k.style.transform = `translate(${dx}px,${dy}px)`; };
    j.addEventListener('pointerdown', e => { id = e.pointerId; const r = j.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; try { j.setPointerCapture(id); } catch (_) {} J.audio.unlock(); mv(e); });
    j.addEventListener('pointermove', mv);
    const up = e => { if (e.pointerId !== id) return; id = null; joy.x = joy.y = 0; k.style.transform = ''; };
    j.addEventListener('pointerup', up); j.addEventListener('pointercancel', up);
  }
}
const clampP = p => Math.max(-1.25, Math.min(1.25, p));
J.releaseInput = () => { if (locked) document.exitPointerLock(); for (const k in keys) keys[k] = false; joy.x = joy.y = 0; const k = document.getElementById('knob'); if (k) k.style.transform = ''; drag = null; };

/* ---------- movement ---------- */
function collide(nx, nz) {
  const R = 0.3, b = stage.bounds;
  nx = Math.max(b[0] + R, Math.min(b[1] - R, nx)); nz = Math.max(b[2] + R, Math.min(b[3] - R, nz));
  for (const c of stage.colliders) {
    if (nx > c[0] - R && nx < c[1] + R && nz > c[2] - R && nz < c[3] + R) {
      const pl = nx - (c[0] - R), pr = (c[1] + R) - nx, pt = nz - (c[2] - R), pb = (c[3] + R) - nz, m = Math.min(pl, pr, pt, pb);
      if (m === pl) nx = c[0] - R; else if (m === pr) nx = c[1] + R; else if (m === pt) nz = c[2] - R; else nz = c[3] + R;
    }
  }
  return [nx, nz];
}
const vel = { x: 0, z: 0 };
function move(dt) {
  if (!stage || P.lock || modalOpen()) { vel.x = vel.z = 0; return; }
  let f = 0, s = 0;
  if (keys.KeyW || keys.ArrowUp) f++; if (keys.KeyS || keys.ArrowDown) f--;
  if (keys.KeyA || keys.ArrowLeft) s--; if (keys.KeyD || keys.ArrowRight) s++;
  let jx = joy.x, jy = joy.y; const jl = Math.hypot(jx, jy);
  if (jl < 0.15) { jx = jy = 0; } else { const k = (jl - 0.15) / 0.85 / jl; jx *= k; jy *= k; }
  f -= jy; s += jx;
  const l = Math.hypot(f, s); if (l > 1) { f /= l; s /= l; }
  const sp = (keys.ShiftLeft || keys.ShiftRight) ? 6.0 : 3.6, sy = Math.sin(P.yaw), cy = Math.cos(P.yaw);
  const tx = (-sy * f + cy * s) * sp, tz = (-cy * f - sy * s) * sp, a = Math.min(1, dt * 14);
  vel.x += (tx - vel.x) * a; vel.z += (tz - vel.z) * a;
  if (Math.abs(vel.x) + Math.abs(vel.z) < 0.02) return;
  const ox = P.x, oz = P.z;
  [P.x, P.z] = collide(P.x + vel.x * dt, P.z + vel.z * dt);
  bob += Math.hypot(P.x - ox, P.z - oz) * 2.1;
}
J.shake = (v) => { shake = Math.max(shake, v); };
J.lookAtPoint = (x, y, z, dur = 1.2) => new Promise(res => {
  const dx = x - P.x, dz = z - P.z, dy = y - P.h;
  const yaw = Math.atan2(-dx, -dz), pitch = Math.atan2(dy, Math.hypot(dx, dz));
  let dyaw = yaw - P.yaw; dyaw = Math.atan2(Math.sin(dyaw), Math.cos(dyaw));
  tween = { y0: P.yaw, y1: P.yaw + dyaw, p0: P.pitch, p1: pitch, t0: performance.now(), dur, res };
});

function loop(t) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.1, (t - lastT) / 1000 || 0); lastT = t;
  if (tween) { const k = Math.min(1, (performance.now() - tween.t0) / 1000 / tween.dur), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; P.yaw = tween.y0 + (tween.y1 - tween.y0) * e; P.pitch = tween.p0 + (tween.p1 - tween.p0) * e; if (k >= 1) { const r = tween.res; tween = null; r(); } }
  if (J.menuCam && stage) { J.menuCam(t / 1000, camera); }
  else {
    move(dt);
    if (shake > 0) shake = Math.max(0, shake - dt);
    const sh = shake * 0.06, r = () => (Math.random() - .5) * 2 * sh;
    camera.position.set(P.x + r(), P.h + Math.sin(bob) * 0.03 + r(), P.z); camera.rotation.set(P.pitch, P.yaw, 0);
  }
  if (stage && stage.update) stage.update(dt, t / 1000);
  // prompt
  const n = J.menuCam ? null : findNear();
  if (n !== near) { near = n; J.onPrompt && J.onPrompt(n ? n.userData.act.label : null); }
  J.peers3d.forEach(p => { if (p.mesh) { p.mesh.position.x += (p.x - p.mesh.position.x) * Math.min(1, dt * 8); p.mesh.position.z += (p.z - p.mesh.position.z) * Math.min(1, dt * 8); p.mesh.rotation.y = p.r + Math.PI; const sw = Math.sin(t / 160) * 0.35 * Math.min(1, Math.hypot(p.x - p.mesh.position.x, p.z - p.mesh.position.z) * 6); if (p.mesh.userData.legs) { p.mesh.userData.legs[0].rotation.x = sw; p.mesh.userData.legs[1].rotation.x = -sw; } } });
  J.onFrame && J.onFrame(dt);
  grade.uniforms.t.value = (t / 1000) % 10;
  // adaptive quality
  perfAcc += dt; perfN++;
  if (perfN >= 40) { const avg = perfAcc / perfN; perfAcc = 0; perfN = 0;
    if (avg > 1 / 40 && perfLevel === 0) { perfLevel = 1; bloom.enabled = false; renderer.setPixelRatio(1); composer.setSize(innerWidth, innerHeight); }
    else if (avg > 1 / 30 && perfLevel === 1) { perfLevel = 2; renderer.setPixelRatio(0.8); renderer.setSize(innerWidth, innerHeight, false); } }
  if (stage) { if (perfLevel >= 2) renderer.render(scene, camera); else composer.render(); }
}

/* ---------- teammates ---------- */
J.updatePeer = (id, data, name, color) => {
  let p = J.peers3d.get(id);
  if (!data || !stage || data.s !== stage.idx) { if (p && p.mesh && p.mesh.parent) p.mesh.parent.remove(p.mesh); if (p) p.mesh = null; if (!data) J.peers3d.delete(id); return; }
  if (!p) { p = {}; J.peers3d.set(id, p); }
  p.x = +data.x || 0; p.z = +data.z || 0; p.r = +data.r || 0;
  if (!p.mesh || p.name !== name || !p.mesh.parent) {
    if (p.mesh && p.mesh.parent) p.mesh.parent.remove(p.mesh);
    const m = J.person({ top: color, bottom: 0x2a2622, hair: 0x1a1410 });
    const s = J.nameSprite(name); s.position.y = 2.15; m.add(s);
    m.position.set(p.x, 0, p.z); stage.group.add(m); p.mesh = m; p.name = name;
  }
};

/* ---------- subtitles + recorded voices (queued: one voice at a time) ---------- */
// original Japanese line [+ speaker] -> recorded clip (+ the clip's own Japanese / Arabic / speaker)
const SORA = 'المرشدة سورا';
const VMAP = {
  'ようこそ日本へ！': { k: 'nar1', n: SORA, ja: '', ar: 'أهلًا في رحلة اليابان! ورا كل باب عالم جديد… وصلنا مطعم الرامن، كلّموا الطباخ عند الكاونتر.' },
  'いらっしゃいませ！特別な一杯を作るよ！': { k: 'chef2', ja: 'いらっしゃいませ！' },
  'それだ！材料を集めてくれ！': { k: 'chef8', ja: '食券、確かに！…でも大変だ！材料がなくなっちまった！', ar: 'التذكرة صح! بس… كارثة، المكوّنات خلصت! جيبوا مكوّنات هالطبق — القائمة تقول لكم وش فيه.' },
  '材料はまだかな？': { k: 'chef10', ja: 'まだ材料が足りないぞ！床もよく見てみな。' },
  '最後の質問だ！': { k: 'chef11', ja: '全部そろった！じゃあ、ちょっとクイズだ！' },
  'はい、お待ち！': { k: 'chef3', ja: 'ラーメン、一杯どうぞ！' },
  'ありがとう！|الطباخ تايشو': { k: 'chef4', ja: 'いってらっしゃい！', ar: 'شكرًا لكم! روحوا بالسلامة واستمتعوا بالرحلة.' },
  '証拠は、嘘をつかない！': { k: 'det1' },
  '私は探偵キツネ。': { k: 'det2', ja: 'この謎、君たちに解けるかな？', ar: 'في هذا القطار لغز… تقدرون تحلّونه؟' },
  'ありがとう！|المحقق كيتسونه': { k: 'det3', ja: '見事だ！また会おう！', ar: 'رائع! القضية انحلّت… نلتقي مرة ثانية!' },
  '次は、渋谷です。': { k: 'shibuya' },
  '渋谷へようこそ！': { k: 'nar5', n: SORA, ja: '', ar: 'الكود يحتاج ٤ ملصقات إيموجي… بتطيح في الشارع! وراقبوا الشاشة الكبيرة: بتعرض ترتيب الكود.' },
  '暗いな…光を探せ。': { k: 'nar7', n: SORA, ja: '', ar: 'الرمز تكسّر لـ ٤ قطع ضايعة في الظلام… القطع ما تبان إلا لما تقربون منها.' },
  'QRコードが復活した！': { k: 'nar9', n: SORA, ja: '', ar: 'الرمز اشتغل! «デンソー · 1994»' },
  'いらっしゃい！': { k: 'nar10', n: SORA, ja: '', ar: 'الووكمان ينتظر الأشرطة… ٤ أشرطة تايهة في المحل. شغّلوها بنفس ترتيب قائمة التشغيل.' },
  // lines still without a recording: drop an mp3 with this name next to index.html and it plays automatically
  'ご案内いたします。': { k: 'ann1' }, '4番線に、のぞみ7号が到着します。': { k: 'ann2' }, 'まもなく発車します。': { k: 'ann3' },
  '緊急事態です！': { k: 'staff1' }, 'ご乗車ください！': { k: 'staff2' },
  '駅弁が消えた！': { k: 'det10' }, '犯人はこの中にいる。': { k: 'det11' }, 'もっと証拠を！': { k: 'det12' },
  'ずっと寝てたよ…': { k: 'pax1' }, '私のお弁当は京都で買ったのよ。': { k: 'pax2' }, '何も食べてないよ！': { k: 'pax3' }, 'ごめんなさい…': { k: 'pax4' },
  'やったね！': { k: 'guide1' }, 'よくできました！次は富士山です。': { k: 'shop1' }, '富士山へようこそ。': { k: 'fuji1' }, 'ご来光だ…': { k: 'fuji2' },
};
const VO = {}; let voLoading = false;
J.loadVoices = () => {
  if (voLoading || !J.audio.ctx) return; voLoading = true;
  const keys = new Set(Object.values(VMAP).map(v => v.k));
  keys.forEach(k => { try { fetch('voices/' + k + '.mp3').then(r => r.ok ? r.arrayBuffer() : null).then(b => b && new Promise((ok, no) => J.audio.ctx.decodeAudioData(b, ok, no))).then(buf => { if (buf) VO[k] = buf; }).catch(() => {}); } catch (_) {} });
};
const vmap = (ja, name) => (ja && (VMAP[ja + '|' + name] || VMAP[ja])) || null;
let VQ = Promise.resolve(), VQn = 0, VGEN = 0, curSrc = null, lastKey = '';
const wait2 = ms => new Promise(r => setTimeout(r, ms));
async function playLine(gen, name, ja, ar, ms) {
  if (gen !== VGEN) return;
  const m = vmap(ja, name), AU = J.audio;
  if (m) { name = m.n || name; if (m.ja !== undefined) ja = m.ja; if (m.ar !== undefined) ar = m.ar; }
  const el = document.getElementById('sub'); if (!el) return;
  document.getElementById('subN').textContent = name || ''; document.getElementById('subN').hidden = !name;
  const sj = document.getElementById('subJ'); sj.textContent = ja || ''; sj.hidden = !ja;
  document.getElementById('subA').textContent = ar || '';
  if (!J.subMuted) el.hidden = false;
  const buf = m && VO[m.k];
  let dur = ms;
  if (buf && AU.ctx && !AU.muted) {
    try { speechSynthesis.cancel(); } catch (_) {}
    try { const s = AU.ctx.createBufferSource(); s.buffer = buf; const g = AU.ctx.createGain(); g.gain.value = 1.6; s.connect(g); g.connect(AU.ctx.destination); s.start(); curSrc = s; AU.duck(true); } catch (_) {}
    dur = Math.max(ms, buf.duration * 1000 + 350);
  } else if (ja && !(m && m.ja === '')) AU.speak(ja, ar, name, true);
  await wait2(dur);
  if (buf) AU.duck(false);
  curSrc = null;
  if (gen === VGEN && VQn <= 1) el.hidden = true;
}
J.sub = (name, ja, ar, ms = 4200) => {
  const key = name + '|' + ja + '|' + ar;
  if (VQn > 0 && key === lastKey) return VQ; // same line tapped twice: don't stack it
  lastKey = key; VQn++;
  const gen = VGEN;
  const p = VQ.then(() => playLine(gen, name, ja, ar, ms)).catch(() => {}).finally(() => { VQn--; if (!VQn) lastKey = ''; });
  VQ = p; return p;
};
J.hideSub = (flush) => {
  const el = document.getElementById('sub'); if (el) el.hidden = true;
  if (flush) { VGEN++; try { curSrc && curSrc.stop(); } catch (_) {} curSrc = null; try { J.audio.duck(false); } catch (_) {} }
};

/* ---------- audio (WebAudio synth + rain + Japanese voice) ---------- */
const AU = J.audio = { ctx: null, master: null, muted: false, drone: null, rain: null };
AU.unlock = () => {
  AU.speakUnlock();
  if (AU.ctx) { if (AU.ctx.state === 'suspended') AU.ctx.resume(); return; }
  try { AU.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) { return; }
  AU.master = AU.ctx.createGain(); AU.master.gain.value = AU.muted ? 0 : 0.6; AU.master.connect(AU.ctx.destination);
  if (AU.pending !== undefined) AU.music(AU.pending);
  J.loadVoices();
};
AU.duck = on => { try { if (AU.master && !AU.muted) AU.master.gain.setTargetAtTime(on ? 0.22 : 0.6, AU.ctx.currentTime, .12); } catch (_) {} };
AU.setMuted = m => { AU.muted = m; if (AU.master) AU.master.gain.setTargetAtTime(m ? 0 : 0.6, AU.ctx.currentTime, .05); if (m) { try { speechSynthesis.cancel(); } catch (_) {} try { curSrc && curSrc.stop(); } catch (_) {} } };
AU.tone = (f, dur = .3, type = 'triangle', vol = .25, when = 0) => {
  if (!AU.ctx) return; const t0 = AU.ctx.currentTime + when;
  const o = AU.ctx.createOscillator(), g = AU.ctx.createGain(); o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(AU.master); o.start(t0); o.stop(t0 + dur + .05);
};
AU.koto = (f, when = 0, vol = .2) => { AU.tone(f, 1.2, 'triangle', vol, when); AU.tone(f * 2, .45, 'sine', vol * .35, when); AU.tone(f * 3.01, .2, 'sine', vol * .12, when); };
AU.noise = (dur, vol, freq, when = 0) => {
  if (!AU.ctx) return; const t0 = AU.ctx.currentTime + when, n = AU.ctx.sampleRate * dur, b = AU.ctx.createBuffer(1, n, AU.ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = AU.ctx.createBufferSource(); s.buffer = b; const f = AU.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; const g = AU.ctx.createGain();
  g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); s.connect(f); f.connect(g); g.connect(AU.master); s.start(t0);
};
AU.sfx = n => {
  if (!AU.ctx) return;
  if (n === 'ok') [659, 880, 1175].forEach((f, i) => AU.koto(f, i * .09, .18));
  else if (n === 'pick') { AU.tone(880, .12, 'triangle', .12); AU.tone(1320, .18, 'triangle', .12, .07); }
  else if (n === 'bad') { AU.tone(160, .35, 'sawtooth', .1); AU.tone(110, .4, 'square', .05, .05); }
  else if (n === 'tap') AU.tone(1400, .05, 'sine', .07);
  else if (n === 'chop') AU.noise(.06, .25, 2400);
  else if (n === 'door') { AU.noise(.5, .18, 500); AU.koto(523, .1, .15); }
  else if (n === 'sting') { [196, 233, 277].forEach((f, i) => AU.tone(f, .9, 'sawtooth', .07, i * .02)); AU.noise(.3, .3, 3000); }
  else if (n === 'walk') [0, .25, .5, .75].forEach(w => { AU.tone(2600, .08, 'sine', .06, w); AU.tone(2000, .08, 'sine', .06, w + .12); });
  else if (n === 'chime') [659.3, 830.6, 987.8, 1318.5, 987.8, 1108.7, 1318.5].forEach((f, i) => AU.tone(f, .5, 'sine', .14, i * .17));
  else if (n === 'stage') [440, 523, 659, 784, 1047].forEach((f, i) => AU.koto(f, i * .12, .18));
};
const SCALES = { yo: [293.7, 329.6, 392, 440, 493.9, 587.3, 659.3], in: [293.7, 311.1, 392, 440, 466.2, 587.3, 622.3] };
AU.music = (key, rain) => {
  AU.pending = key; if (!AU.ctx) return;
  if (AU.drone) { const d = AU.drone; d.g.gain.setTargetAtTime(0.0001, AU.ctx.currentTime, .4); setTimeout(() => { d.o.forEach(o => { try { o.stop(); } catch (_) {} }); clearInterval(d.iv); }, 1500); AU.drone = null; }
  if (AU.rain) { const r = AU.rain; r.g.gain.setTargetAtTime(0.0001, AU.ctx.currentTime, .4); setTimeout(() => { try { r.s.stop(); } catch (_) {} }, 1500); AU.rain = null; }
  if (!key) return;
  const cfg = { ramen: ['yo', 146.8, 2300, .55], train: ['yo', 164.8, 1600, .45], kitsune: ['in', 73.4, 900, .7], shibuya: ['yo', 196, 850, .5], light: ['in', 110, 2800, .45], cassette: ['yo', 174.6, 1200, .5], fuji: ['in', 98, 3000, .4], sunrise: ['yo', 130.8, 650, .65] }[key] || ['yo', 146.8, 2000, .4];
  const g = AU.ctx.createGain(); g.gain.value = 0.0001; g.connect(AU.master); g.gain.setTargetAtTime(0.05, AU.ctx.currentTime, 1);
  const lp = AU.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520; lp.connect(g);
  const o = [1, 1.5, 2.005].map(m => { const x = AU.ctx.createOscillator(); x.type = 'sawtooth'; x.frequency.value = cfg[1] * m; x.connect(lp); x.start(); return x; });
  const sc = SCALES[cfg[0]];
  const iv = setInterval(() => { if (document.hidden) return; if (Math.random() < cfg[3]) AU.koto(sc[(Math.random() * sc.length) | 0] * (Math.random() < .3 ? 2 : 1), 0, .08); }, cfg[2]);
  if (key === 'kitsune') { // suspense: low pulse like a heartbeat + dissonant high notes
    clearInterval(iv); let k = 0;
    const iv2 = setInterval(() => { if (document.hidden) return; k++; AU.tone(55, .25, 'sine', .35); AU.tone(52, .2, 'sine', .25, .22); if (k % 2 === 0) AU.tone([622.3, 587.3, 659.3, 554.4][(k / 2) % 4], 1.4, 'sawtooth', .025); if (k % 4 === 1) AU.noise(.6, .04, 4000); }, 900);
    AU.drone = { g, o, iv: iv2 }; return;
  }
  AU.drone = { g, o, iv };
  if (rain) {
    const n = AU.ctx.sampleRate * 2, b = AU.ctx.createBuffer(1, n, AU.ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = AU.ctx.createBufferSource(); s.buffer = b; s.loop = true; const f = AU.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = rain === 'in' ? 900 : 2200;
    const rg = AU.ctx.createGain(); rg.gain.value = 0.0001; s.connect(f); f.connect(rg); rg.connect(AU.master); rg.gain.setTargetAtTime(rain === 'in' ? 0.05 : 0.08, AU.ctx.currentTime, 1); s.start(); AU.rain = { s, g: rg };
  }
};
/* voices: device text-to-speech. Japanese line (if a Japanese voice exists) then the Arabic line. */
let VOICES = [];
const loadVoices = () => { try { VOICES = window.speechSynthesis ? speechSynthesis.getVoices() : []; } catch (_) { VOICES = []; } };
if (window.speechSynthesis) { loadVoices(); try { speechSynthesis.addEventListener('voiceschanged', loadVoices); } catch (_) { speechSynthesis.onvoiceschanged = loadVoices; } }
const MALE = /maged|majed|naayf|hamed|tarik|shakir|male|ذكر|otoya|ichiro|keita|daichi|naoki|takumi|hattori/i, FEMALE = /laila|salma|zariyah|hoda|zeina|mariam|female|kyoko|nanami|haruka|ayumi|sayaka/i;
const pick = (lang, gender) => { const vs = VOICES.filter(v => new RegExp('^' + lang, 'i').test(v.lang)); if (!vs.length) return null; if (gender === 'm') return vs.find(v => MALE.test(v.name)) || vs.find(v => !FEMALE.test(v.name)) || vs[0]; if (gender === 'f') return vs.find(v => FEMALE.test(v.name)) || vs[0]; return vs[0]; };
const PROFILE = { 'الطباخ تايشو': ['m', .98, .9], 'المحقق كيتسونه': ['m', 1.02, .85], 'المرشدة سورا': ['f', 1.02, 1.08], 'مرشد شيبويا': ['m', 1.05, 1], 'حارس الضوء': ['m', .92, .85], 'صاحب المتجر': ['m', .9, .85], 'راوي فوجي': ['m', .88, .9], 'إعلان القطار': ['f', 1, 1.05] };
AU.speakUnlock = () => { try { if (window.speechSynthesis && !AU.ttsOk) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); AU.ttsOk = true; loadVoices(); } } catch (_) {} };
AU.speak = (ja, ar, who, direct) => {
  if (!direct) { const m = vmap(ja, who); if (m && VO[m.k]) { J.sub(who, ja, ar, 2500); return; } }
  if (AU.muted || !window.speechSynthesis) return;
  try {
    if (!VOICES.length) loadVoices();
    const syn = window.speechSynthesis; syn.cancel();
    const [gd, rate, pitch] = PROFILE[who] || ['m', 1, 1];
    const say = (txt, lang, code) => { const v = pick(lang, gd); if (!v || !txt) return false; const u = new SpeechSynthesisUtterance(txt.replace(/[🦊📱✨🎉]/gu, '')); u.lang = code; u.voice = v; u.rate = rate; u.pitch = pitch; u.volume = 1; syn.speak(u); return true; };
    say(ja, 'ja', 'ja-JP');
  } catch (_) {}
};
})();
