/* Japan Escape v2 — stages 4–6: Light room (QR), Cassette shop 1979, Mount Fuji at dawn */
(() => {
const J = window.JE = window.JE || {};
const T = THREE, A = window.ADDONS;
const C = () => J.ctx;
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ---------- QR pieces (real, scannable: opens a Japanese name converter; v3-L, 2-module quiet zone, 9 pieces of 11×11) ---------- */
const QR = ["11111110010010110111001111111","10000010100110011010101000001","10111010111110100111101011101","10111010011100100010001011101","10111010100001011000001011101","10000010110100010111001000001","11111110101010101010101111111","00000000110010100101000000000","11010011001001111000001110110","00100101101101101100111001001","10001110111000101001011111110","00001000000001010011011000110","01011011000011001100111001011","11100000111111000111110000000","10010111010011101010111111111","11010100000011111101100101010","11001111011110010100110100010","01100100100000101010001101001","10111111010011000000001110011","00110001110100000100000100011","10011111011111011000111110100","00000000100100001101100010111","11111110101000000000101010010","10000010000011101010100011100","10111010010111011100111110010","10111010111010000110101111110","10111010000101001011100011101","10000010100011101101100110010","11111110101110010110110001010"], QK = 11, QB = 2;
const mod = (x, y) => x >= QB && y >= QB && x < QB + 29 && y < QB + 29 && QR[y - QB][x - QB] === '1';
J.drawPiece = (q, i, S, ox = 0, oy = 0) => {
  const r = (i / 3) | 0, cI = i % 3, m = S / QK;
  q.fillStyle = '#fbf8f1'; q.fillRect(ox, oy, S, S); q.fillStyle = '#141414';
  for (let y = 0; y < QK; y++) for (let x = 0; x < QK; x++) if (mod(cI * QK + x, r * QK + y)) q.fillRect(ox + x * m - .3, oy + y * m - .3, m + .6, m + .6);
};
const pieceURL = (() => { const cache = {}; return i => cache[i] || (cache[i] = (() => { const c = document.createElement('canvas'); c.width = c.height = 180; J.drawPiece(c.getContext('2d'), i, 180); return c.toDataURL(); })()); })();
const fullQR = () => { const cv = document.createElement('canvas'); cv.width = cv.height = 297; const q = cv.getContext('2d'); for (let i = 0; i < 9; i++) J.drawPiece(q, i, 99, (i % 3) * 99, ((i / 3) | 0) * 99); return cv; };
const HIDDEN = [1, 3, 5, 8];
const SIG = Array.from({ length: 9 }, (_, i) => { const r = (i / 3) | 0, cI = i % 3; let k = ''; for (let y = 0; y < QK; y++) for (let x = 0; x < QK; x++) k += mod(cI * QK + x, r * QK + y) ? 1 : 0; return k; });

/* =========================================================
   STAGE 4 — Light room
   ========================================================= */
J.buildLight = () => {
  const S = J.mkStage(3, { bounds: [-4.8, 4.8, -4.8, 4.8], spawn: [0, 3.8, 0, -.2], sky: 0x010102, exposure: 1.1, bloom: [.55, .82], warm: 0 });
  const g = S.group, c = C();
  const amb = new T.AmbientLight(0x5060a0, .05); g.add(amb); S.amb = amb;
  const spot = new T.SpotLight(0xfff2d6, 38, 14, .4, .55, 1.5); spot.position.set(0, -.12, 0); J.camera.add(spot); spot.target.position.set(0, 0, -1); J.camera.add(spot.target);
  const fill = new T.PointLight(0xffe8c0, 0, 14, 2); fill.position.set(0, 3, 0); g.add(fill);
  const tat = J.tex(256, 256, (q, w, h) => { q.fillStyle = '#8a8058'; q.fillRect(0, 0, w, h); for (let i = 0; i < 256; i += 3) { q.fillStyle = `rgba(60,50,20,${.1 + Math.random() * .1})`; q.fillRect(0, i, w, 1); } q.strokeStyle = '#2a2618'; q.lineWidth = 8; q.strokeRect(0, 0, w, h); });
  J.floor(S, 10, 10, tat, [5, 5], 0, 0, { r: .9 });
  const shoji = J.tex(256, 256, (q, w, h) => { q.fillStyle = '#ece4d0'; q.fillRect(0, 0, w, h); q.strokeStyle = '#4a3a2a'; q.lineWidth = 6; for (let i = 0; i <= 4; i++) { q.beginPath(); q.moveTo(i * 64, 0); q.lineTo(i * 64, h); q.stroke(); q.beginPath(); q.moveTo(0, i * 64); q.lineTo(w, i * 64); q.stroke(); } });
  shoji.wrapS = T.RepeatWrapping; shoji.repeat.set(4, 1);
  J.walls(S, 10, 10, 3.4, J.mat(0x9a9284, { map: shoji, r: .9 }), J.mat(0x1a1612, { r: .9 }));
  // table
  J.box(2.6, .08, 1.6, 0x4a3020, 0, .78, 0, g, { collide: true, r: .5 }); [[-1.2, -.7], [1.2, -.7], [-1.2, .7], [1.2, .7]].forEach(([x, z]) => J.box(.08, .76, .08, 0x2a1a10, x, .38, z, g));
  const pad = J.box(1.4, .05, 1.4, 0x111111, 0, .82, 0, g, { r: .3 });
  J.act(pad, 'افتح طاولة التركيب', () => board(), 2.3, { when: () => !!S.allPc });
  S.ringT = J.ring(S, 0, 1.5, .55);
  const tablePieces = {};
  for (let i = 0; i < 9; i++) {
    const t = J.tex(128, 128, q => J.drawPiece(q, i, 128));
    const m = J.mesh(new T.PlaneGeometry(.4, .4), J.mat(0xffffff, { map: t, r: .6 }), 0, 0, 0, g); m.rotation.x = -Math.PI / 2;
    const sp = [[-.95, .45], [0, 0], [.95, -.4], [0, 0], [.2, .5], [0, 0], [-.7, -.45], [.75, .35], [0, 0]][i];
    m.position.set(sp[0], .85, sp[1]); m.rotation.z = (i * .7) % 1 - .5; m.visible = !HIDDEN.includes(i); tablePieces[i] = m;
  }
  // hidden pieces — only interactable when lit by the flashlight
  const hid = {};
  const hp = (i, x, y, z, rx, ry) => { const t = J.tex(128, 128, q => J.drawPiece(q, i, 128)); const m = J.mesh(new T.PlaneGeometry(.42, .42), J.mat(0xffffff, { map: t, side: T.DoubleSide, r: .5 }), x, y, z, g); m.rotation.set(rx, ry, 0); hid[i] = m; J.act(m, 'التقط قطعة الرمز!', () => takePiece(i), 2.6, { fov: .5 }); };
  J.box(.7, .06, .7, 0x3a2a1a, -3.5, .5, 3, g, { collide: true }); J.box(.7, .8, .06, 0x3a2a1a, -3.5, .9, 3.33, g);
  [[-.3, -.3], [.3, -.3], [-.3, .3], [.3, .3]].forEach(([x, z]) => J.box(.05, .5, .05, 0x2a1a10, -3.5 + x, .25, 3 + z, g));
  hp(1, -3.5, .015, 3, -Math.PI / 2, 0);
  J.box(.5, 2.6, 2, 0x3a2a1a, 4.55, 1.3, -3, g, { collide: true });
  [[.5, -3.6], [1.3, -3.4], [1.3, -2.5], [2.1, -2.4]].forEach(([y, z]) => J.box(.42, .4, .5, 0x8a6a4a, 4.3, y + .25, z, g));
  hp(3, 4.27, 2.3, -3.4, 0, -Math.PI / 2);
  J.box(.8, 1.2, 1.2, 0x4a3020, -4.4, .6, -2, g, { collide: true });
  const door = J.box(.05, 1.1, 1.1, 0x5a3a22, -3.6, .6, -1.0, g); door.rotation.y = -.9;
  hp(5, -3.98, .55, -2, 0, Math.PI / 2);
  for (let k = 0; k < 4; k++) J.box(.9, 1.8, .04, 0xc99a3a, 1.3 + k * .85, .9, 3.9 + (k % 2) * .25, g, { ry: k % 2 ? -.5 : .5, m: .5, r: .4 });
  J.collider(2.6, 4.0, 3.6, .5);
  hp(8, 2.6, 1.0, 4.97, 0, Math.PI);
  // posters
  J.plane(1.6, 1.25, J.signTex([['1994', 80, '#1d1714', .25], ['DENSO WAVE', 36, '#c8341c', .5], ['مستوحى من رقعة «غو»', 30, '#1d1714', .72], ['ثلاث عيون في الزوايا تدلّك على الاتجاه', 22, '#5a4a3a', .9]], { bg: '#efe6d2', w: 512, h: 400, border: '#1d1714' }), -4.97, 1.8, 1, Math.PI / 2, g, { std: true });
  const go = J.tex(256, 256, (q, w, h) => { q.fillStyle = '#d9b06a'; q.fillRect(0, 0, w, h); q.strokeStyle = '#3a2a1a'; q.lineWidth = 2; for (let i = 1; i < 9; i++) { q.beginPath(); q.moveTo(i * 28, 14); q.lineTo(i * 28, 242); q.stroke(); q.beginPath(); q.moveTo(14, i * 28); q.lineTo(242, i * 28); q.stroke(); } [[1, 1, 0], [7, 1, 1], [1, 7, 0], [4, 4, 1], [5, 3, 0], [6, 6, 1]].forEach(([x, y, b]) => { q.beginPath(); q.arc(x * 28, y * 28, 11, 0, 7); q.fillStyle = b ? '#f8f8f0' : '#111'; q.fill(); }); });
  J.plane(1.1, 1.1, go, 4.97, 1.7, 1.6, -Math.PI / 2, g, { std: true });
  const full = J.mesh(new T.PlaneGeometry(1.26, 1.26), new T.MeshBasicMaterial({ map: new T.CanvasTexture(fullQR()), toneMapped: false }), 0, .86, 0, g); full.rotation.x = -Math.PI / 2; full.visible = false; full.material.map.colorSpace = T.SRGBColorSpace;
  const motes = J.motes(S, [-4.5, 4.5, .2, 3.2, -4.5, 4.5], 160, 0x9fe8ff, .06);
  S.update = (dt, t) => { motes(dt, t); if (S.lightUp) { amb.intensity = Math.min(.9, amb.intensity + dt * .5); fill.intensity = Math.min(20, fill.intensity + dt * 12); } S.rings.forEach(r => { const k = 1 + Math.sin(t * 3) * .07; r.scale.set(k, k, 1); }); };
  S.dispose = () => { J.camera.remove(spot); J.camera.remove(spot.target); spot.dispose(); };
  function takePiece(i) { if (c.has('s3.pc.' + i)) return; J.audio.sfx('pick'); c.solve('s3.pc.' + i, `وجد قطعة مفقودة (${HIDDEN.filter(k => c.has('s3.pc.' + k)).length + 1}/4)`); }
  function board() {
    if (c.has('s3.qr')) return c.toast('الرمز مكتمل.');
    const n = HIDDEN.filter(k => c.has('s3.pc.' + k)).length;
    if (n < 4) return c.toast(`على الطاولة 5 قطع فقط. ابحثوا بالمصباح عن القطع المفقودة (${n}/4).`);
    const st = J.qrBoard = J.qrBoard || { slots: Array(9).fill(null), tray: [4, 7, 0, 5, 2, 8, 1, 6, 3], pick: null };
    const body = c.modal('لوحة التركيب — لوحتك الخاصة', `<p class="lead">رتّب القطع التسع. لكل لاعب لوحته، وأول تركيب صحيح يُكمل المرحلة للفريق.</p><p class="hint">ثلاث «عيون» كبيرة للزوايا، ومربع صغير يدل على الزاوية الرابعة، وخطوط منقّطة تصل بين العيون، وهامش أبيض يحيط بالرمز من الخارج. القطع لا تُدار.</p><div class="qr-wrap"><div class="qr-grid"></div><div class="qr-tray"></div></div><div class="route-bar"><button class="btn ghost" data-h>💡 تلميح (+5 ث)</button><button class="btn ghost" data-r>إفراغ اللوحة</button><button class="btn" data-go>تحقّق</button></div>`, { wide: true });
    const grid = body.querySelector('.qr-grid'), tray = body.querySelector('.qr-tray'), goB = body.querySelector('[data-go]');
    const draw = () => {
      grid.innerHTML = st.slots.map((p, i) => `<button class="qs ${p == null ? 'empty' : ''} ${st.lockd && st.lockd[i] && p != null && SIG[p] === SIG[i] ? 'hinted' : ''}" data-s="${i}" aria-label="خانة ${i + 1}">${p == null ? '' : `<img alt="" src="${pieceURL(p)}">`}</button>`).join('');
      tray.innerHTML = st.tray.map(p => `<button class="qp ${st.pick === p ? 'on' : ''}" data-p="${p}" aria-label="قطعة"><img alt="" src="${pieceURL(p)}"></button>`).join('') || '<span class="hint">كل القطع على اللوحة.</span>';
      goB.disabled = st.slots.some(s => s == null);
      tray.querySelectorAll('.qp').forEach(b => b.onclick = () => { J.audio.sfx('tap'); st.pick = st.pick === +b.dataset.p ? null : +b.dataset.p; draw(); });
      grid.querySelectorAll('.qs').forEach(b => b.onclick = () => { const i = +b.dataset.s; J.audio.sfx('tap'); if (st.pick != null) { if (st.slots[i] != null) st.tray.push(st.slots[i]); st.slots[i] = st.pick; st.tray = st.tray.filter(x => x !== st.pick); st.pick = null; } else if (st.slots[i] != null) { st.tray.push(st.slots[i]); st.slots[i] = null; } draw(); });
    };
    body.querySelector('[data-h]').onclick = () => {
      st.lockd = st.lockd || {};
      const ord = [0, 2, 6, 8, 1, 3, 4, 5, 7], i = ord.find(k => st.slots[k] == null || SIG[st.slots[k]] !== SIG[k]);
      if (i == null) return c.toast('كل القطع في مكانها — اضغط تحقّق.');
      // find a matching piece: tray first, then a misplaced one on the board
      let p = st.tray.find(x => SIG[x] === SIG[i]), from = -1;
      if (p == null) { from = st.slots.findIndex((x, k) => x != null && SIG[x] === SIG[i] && SIG[x] !== SIG[k]); p = st.slots[from]; }
      if (p == null) return;
      if (from >= 0) st.slots[from] = null; else st.tray = st.tray.filter(x => x !== p);
      if (st.slots[i] != null) st.tray.push(st.slots[i]);
      st.slots[i] = p; st.lockd[i] = 1; st.pick = null;
      c.pen('💡 تلميح: قطعة صارت في مكانها (بالإطار الذهبي)');
      draw();
    };
    body.querySelector('[data-r]').onclick = () => { st.slots.forEach(p => p != null && st.tray.push(p)); st.slots = Array(9).fill(null); st.pick = null; draw(); };
    goB.onclick = () => { if (st.slots.every((p, i) => SIG[p] === SIG[i])) { c.close(); c.solve('s3.qr', 'ركّب رمز QR بشكل صحيح'); } else { c.pen('تركيب غير صحيح'); grid.classList.add('shake'); setTimeout(() => grid.classList.remove('shake'), 500); } };
    draw();
  }
  S.sync = (E) => { S.allPc = HIDDEN.every(k => E['s3.pc.' + k]); HIDDEN.forEach(i => { hid[i].visible = !E['s3.pc.' + i]; tablePieces[i].visible = !!E['s3.pc.' + i]; }); S.ringT.visible = HIDDEN.every(k => E['s3.pc.' + k]) && !E['s3.qr']; };
  S.objective = (E) => { const n = HIDDEN.filter(k => E['s3.pc.' + k]).length; return n < 4 ? `الغرفة مظلمة — وجّه المصباح بنظرك وابحث عن 4 قطع مفقودة (${n}/4).` : 'افتح طاولة التركيب ورتّب القطع التسع. أول تركيب صحيح يكفي للفريق.'; };
  S.finale = async () => { c.closeAll(); J.player.lock = 1; J.releaseInput(); Object.values(tablePieces).forEach(m => m.visible = false); full.visible = true; S.lightUp = true; await J.lookAtPoint(0, .85, 0, 1); J.audio.sfx('stage'); J.sub('حارس الضوء', 'QRコードが復活した！', 'الرمز رجع للحياة! «デンソー · 1994»', 3000); await wait(2200); J.player.lock = 0; };
  S.fact = 'ابتكر ماساهيرو هارا في شركة DENSO WAVE رمز QR عام 1994، مستوحيًا الفكرة من أحجار لعبة «غو». 📱 امسح رمز الـQR بجوالك، واكتشف كيف يُكتب اسمك باليابانية!';
  S.extraReveal = () => `<img class="qr-final" alt="رمز QR المكتمل" src="${fullQR().toDataURL()}">`;
  return S;
};

/* =========================================================
   STAGE 5 — Cassette shop 1979
   ========================================================= */
const TAPES = { g: ['#3f9b5a', 'SYNTH 79', 'أخضر', [523, 659, 784, 1047]], r: ['#c8341c', 'CITY POP', 'أحمر', [587, 740, 880, 740]], y: ['#e8b923', 'JAZZ KISSA', 'أصفر', [440, 554, 659, 831]], b: ['#2f6fb3', 'ENKA', 'أزرق', [392, 466, 587, 523]] };
const TORDER = ['g', 'r', 'y', 'b'], MEM = [0, 1, 2, 3, 4, 5];
// six short tracks: each card is a cassette whose waveform follows its melody — flip to hear it on the Walkman
const TRK = [[392, 440, 523, 587, 523], [659, 587, 523, 440, 392], [523, 523, 659, 784, 659], [440, 587, 440, 659, 880], [784, 659, 587, 659, 523], [330, 392, 440, 392, 330]];
const trkURL = (() => { const cache = {}; return k => cache[k] || (cache[k] = (() => { const cv = document.createElement('canvas'); cv.width = 200; cv.height = 130; const q = cv.getContext('2d');
  q.fillStyle = '#2a2622'; q.beginPath(); q.roundRect(6, 10, 188, 110, 10); q.fill(); q.fillStyle = '#efe3c8'; q.beginPath(); q.roundRect(16, 16, 168, 64, 5); q.fill(); const lo = Math.min(...TRK[k]), hi = Math.max(...TRK[k]), Y = f => 72 - (f - lo) / (hi - lo) * 48;
  q.fillStyle = '#c8341c'; q.beginPath(); TRK[k].forEach((f, i) => { const y = Y(f), x = 30 + i * 35; i ? q.lineTo(x, y) : q.moveTo(x, y); }); q.lineWidth = 6; q.lineJoin = q.lineCap = 'round'; q.strokeStyle = '#c8341c'; q.stroke(); TRK[k].forEach((f, i) => { q.beginPath(); q.arc(30 + i * 35, Y(f), 6, 0, 7); q.fill(); });
  q.fillStyle = '#5a524a'; q.beginPath(); q.roundRect(56, 88, 88, 24, 12); q.fill(); [78, 122].forEach(x => { q.fillStyle = '#efe3c8'; q.beginPath(); q.arc(x, 100, 8, 0, 7); q.fill(); q.fillStyle = '#2a2622'; q.beginPath(); q.arc(x, 100, 3.5, 0, 7); q.fill(); });
  return cv.toDataURL(); })()); })();
const playTrk = k => TRK[k].forEach((f, i) => J.audio.koto(f, i * .16, .2));
J.buildCassette = () => {
  const S = J.mkStage(4, { bounds: [-5.35, 5.6, -4.3, 4.6], spawn: [0, 4.0, 0, -.08], sky: 0x140e0a, fog: [0x1a120c, 10, 24], exposure: 1.05, bloom: [.42, .9], warm: .07 });
  const g = S.group, c = C();
  g.add(new T.HemisphereLight(0xffe0c0, 0x2a1a10, .55));
  J.light(S, 0xffc080, 18, 14, 0, 3, 1); J.light(S, 0xff7060, 10, 10, -4, 2.6, -2);
  const discoL = [0xff5aa0, 0x5ad0ff, 0xffd23f].map((col, i) => J.light(S, col, 8, 9, 0, 2.6, 0));
  const fl = J.tex(256, 256, (q, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { q.fillStyle = (x + y) % 2 ? '#e9dcc4' : '#8a3a2a'; q.fillRect(x * 32, y * 32, 32, 32); } });
  J.floor(S, 12, 10, fl, [4, 4], 0, 0, { r: .35, env: .8 });
  const wl = J.tex(512, 256, (q, w, h) => { q.fillStyle = '#7a5a48'; q.fillRect(0, 0, w, h); [['#e8b923', .52], ['#c8341c', .58], ['#8a4b2a', .64]].forEach(([col, y]) => { q.fillStyle = col; q.fillRect(0, h * y, w, h * .05); }); });
  wl.wrapS = T.RepeatWrapping; wl.repeat.set(2, 1);
  J.walls(S, 12, 10, 3.4, J.mat(0xffffff, { map: wl, r: .9 }), J.mat(0x2e2420, { r: .9 }));
  const shelf = (x, z, ry, w) => {
    const grp = new T.Group(); grp.position.set(x, 0, z); grp.rotation.y = ry; g.add(grp);
    J.box(w, 2.2, .4, 0x4a3020, 0, 1.1, 0, grp, { r: .7 });
    const n = Math.floor(w / .14) * 5, im = new T.InstancedMesh(new T.BoxGeometry(.11, .17, .05), new T.MeshStandardMaterial({ roughness: .5 }), n), d = new T.Object3D(), col = new T.Color();
    for (let i = 0; i < n; i++) { const r = i % 5, k = (i / 5) | 0; d.position.set(-w / 2 + .1 + k * .14, .4 + r * .42, .18); d.updateMatrix(); im.setMatrixAt(i, d.matrix); col.setHSL(((i * 37) % 100) / 100, .55, .45); im.setColorAt(i, col); }
    grp.add(im);
  };
  shelf(-2.5, -4.75, 0, 5); shelf(-5.78, 1, Math.PI / 2, 5.5); shelf(3.2, -4.75, 0, 4.2);
  J.box(3.4, 1.0, .8, 0x6a4a30, 3, .5, -1.0, g, { collide: true, r: .6 }); J.box(3.5, .06, .9, 0x2a1a10, 3, 1.03, -1.0, g, { r: .3, env: .8 });
  J.box(.6, .35, .45, 0x333333, 4.2, 1.24, -1.0, g, { m: .5 });
  // CRT TV with static
  const crt = J.tex(160, 120, () => {});
  J.box(.9, .7, .6, 0x3a3030, -4.6, 1.95, 2.6, g); J.plane(.7, .52, crt, -4.29, 1.95, 2.6, Math.PI / 2, g, { glow: true });
  // record crate
  J.box(1.2, .6, .7, 0x8a6a40, -3.8, .3, 2.2, g, { collide: true });
  for (let i = 0; i < 7; i++) J.box(.04, .5, .6, [0x222222, 0xc8341c, 0x23305a, 0xe8b923][i % 4], -4.2 + i * .12, .62, 2.2, g);
  // window & poster & neon
  J.box(3.2, 1.6, .05, 0x2a4a6a, 2.6, 1.8, 4.97, g, { basic: true });
  J.plane(1.4, 1.9, J.signTex([['東京', 90, '#f6efe2', .2, 1], ['1979', 70, '#e8b923', .45], ['WALKMAN', 44, '#f6efe2', .66], ['الموسيقى في جيبك', 30, '#f6efe2', .84]], { bg: '#23305a', w: 300, h: 400 }), 5.96, 1.8, -2.6, -Math.PI / 2, g, { std: true });
  J.plane(2.2, .7, J.neonTex('レコード 1979', '#ff6ab0', { w: 512, h: 160 }), 0, 2.9, -4.98, 0, g, { glow: true });
  // disco ball
  const disco = J.mesh(new T.IcosahedronGeometry(.35, 2), J.mat(0xffffff, { m: 1, r: .08, flat: true, env: 1.6 }), 0, 3.0, 0, g);
  J.cyl(.01, .01, .4, 0x888888, 0, 3.4, 0, g);
  // Walkman
  // Sony Walkman TPS-L2 (1979): upright blue body, brushed-silver front with tape window, silver keys on top, orange "hotline" button; MDR-3L2 headphones with orange foam pads
  const wk = new T.Group(); wk.position.set(2.35, 1.06, -.9); wk.rotation.y = -.25; g.add(wk);
  const W = .27, H = .4, D = .09;
  const blue = J.mat(0x2f5fa8, { m: .55, r: .35 }), silver = J.mat(0xc9ccd2, { m: .85, r: .28 });
  J.box(W, H, D, 0, 0, H / 2, 0, wk, { mat: blue });
  const front = J.tex(270, 400, (q, w, h) => {
    const gr = q.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#b9bcc2'); gr.addColorStop(.5, '#e4e6ea'); gr.addColorStop(1, '#aeb1b8'); q.fillStyle = gr; q.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) { q.fillStyle = `rgba(255,255,255,${Math.random() * .08})`; q.fillRect(0, y, w, 1); }
    // cassette window
    q.fillStyle = '#1c1f26'; J.roundRect(q, 22, 36, w - 44, 170, 10); q.fill();
    q.fillStyle = '#d7d2c4'; J.roundRect(q, 34, 52, w - 68, 138, 6); q.fill();
    q.fillStyle = '#3a2a1a'; [[90, 120], [180, 120]].forEach(([x, y]) => { q.beginPath(); q.arc(x, y, 30, 0, 7); q.fill(); });
    q.fillStyle = '#f4f0e6'; [[90, 120], [180, 120]].forEach(([x, y]) => { q.beginPath(); q.arc(x, y, 12, 0, 7); q.fill(); });
    q.fillStyle = 'rgba(255,255,255,.18)'; q.beginPath(); q.moveTo(30, 40); q.lineTo(110, 40); q.lineTo(50, 200); q.lineTo(26, 200); q.fill();
    // blue band with logo
    q.fillStyle = '#2f5fa8'; q.fillRect(0, 236, w, 64);
    q.fillStyle = '#fff'; q.font = '800 40px Arial, sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('WALKMAN', w / 2, 268);
    q.fillStyle = '#1c1f26'; q.font = '700 20px Arial, sans-serif'; q.fillText('SONY', w / 2, 18); q.fillText('STEREO CASSETTE PLAYER', w / 2, 326); q.font = '700 22px Arial, sans-serif'; q.fillText('TPS-L2', w / 2, 362);
  });
  J.plane(W * .98, H * .98, front, 0, H / 2, D / 2 + .002, 0, wk, { std: true, r: .3 });
  J.box(W * .98, .012, D * .95, 0, 0, H + .006, 0, wk, { mat: silver });
  // piano keys on top
  ['#c9ccd2', '#c9ccd2', '#c9ccd2', '#c9ccd2', '#c9ccd2'].forEach((c2, i) => J.box(.042, .03, .055, 0, -.09 + i * .045, H + .025, .005, wk, { mat: silver }));
  J.cyl(.018, .018, .03, 0xff7a1a, .11, H + .02, -.025, wk, { r: .4 }); // orange hotline button
  [-.05, .05].forEach(x => J.cyl(.01, .01, .01, 0x111111, x, H + .015, -.03, wk)); // two headphone jacks
  // headphones MDR-3L2 lying next to it
  const hp = new T.Group(); hp.position.set(.32, .065, .05); hp.rotation.set(-Math.PI / 2 + .12, 0, .4); wk.add(hp);
  const band = J.mesh(new T.TorusGeometry(.14, .008, 8, 28, Math.PI), silver, 0, 0, 0, hp);
  [-.14, .14].forEach(x => { const cup = new T.Group(); cup.position.set(x, -.01, 0); hp.add(cup); J.cyl(.022, .022, .03, 0x9a9da4, 0, 0, 0, cup, { m: .8, r: .3 }).rotation.z = Math.PI / 2; const pad = J.cyl(.06, .06, .045, 0xff8a2a, x > 0 ? -.03 : .03, 0, 0, cup, { r: .95 }); pad.rotation.z = Math.PI / 2; });
  J.act(wk, 'شغّل جهاز Walkman TPS-L2', () => walkman(), 2.2, { when: () => !!S.allTp });
  S.ringW = J.ring(S, 2.4, -.15, .5);
  // tapes
  const tp = {};
  const tape = (k, x, y, z, ry) => {
    const [col, name] = TAPES[k];
    const o = new T.Group(); o.position.set(x, y, z); o.rotation.y = ry; g.add(o);
    J.box(.38, .24, .07, 0x1a1a1a, 0, 0, 0, o, { r: .4 });
    const lbl = J.tex(256, 160, (q, w, h) => { q.fillStyle = col; q.fillRect(0, 0, w, h); q.fillStyle = '#f6efe2'; q.fillRect(14, 14, w - 28, 50); q.fillStyle = '#1d1714'; q.font = J.font(30, 800); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(name, w / 2, 40); q.beginPath(); q.arc(80, 110, 22, 0, 7); q.arc(176, 110, 22, 0, 7); q.fill(); });
    J.plane(.36, .22, lbl, 0, 0, .036, 0, o, { std: true });
    const glow = new T.Sprite(new T.SpriteMaterial({ map: J.softTex(), color: 0xffd27a, transparent: true, opacity: .3, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); glow.scale.set(.8, .8, 1); o.add(glow);
    tp[k] = o; J.act(o, `خذ الشريط ${TAPES[k][2]} — ${name}`, () => takeTape(k), 2.2);
  };
  tape('g', -3.55, .92, 2.25, .2); tape('r', -5.45, 1.88, -.6, Math.PI / 2);
  J.box(.6, .5, .6, 0x3a2a20, 3.4, .25, 3.6, g, { collide: true }); tape('y', 3.4, .62, 3.6, -.6);
  J.box(.9, .4, .5, 0x88aacc, 3.6, 1.26, -1.05, g, { transparent: true, opacity: .25, r: .05, m: .2, env: 1.2 }); tape('b', 3.6, 1.2, -1.05, .1);
  // playlist card
  J.box(.06, .9, 1.2, 0xa07a4a, 5.95, 1.6, 1.4, g);
  const card = J.plane(.45, .6, J.signTex([['PLAYLIST', 40, '#c8341c', .12], ['〜 1979 〜', 30, '#1d1714', .28, 1], ['♪ ♪ ♪', 40, '#1d1714', .6]], { bg: '#fbf3dc', w: 256, h: 340 }), 5.91, 1.62, 1.2, -Math.PI / 2, g, { std: true });
  J.act(card, 'اقرأ بطاقة قائمة التشغيل', () => c.modal('قائمة تشغيل — طوكيو 1979', `<div class="playlist"><p>ترتيب الأشرطة الأربعة الليلة:</p><ul><li>الشريط <b class="cg">الأخضر</b> يسبق جميع الأشرطة.</li><li>الشريط <b class="cr">الأحمر</b> ليس أولًا ولا أخيرًا.</li><li>الشريط <b class="cb">الأزرق</b> يُشغَّل مباشرة بعد <b class="cy">الأصفر</b>.</li></ul><p class="small">— صاحب المتجر</p></div>`), 2.4, { when: () => !!S.allTp });
  // shop keeper
  const keeper = J.person({ top: 0x6a3a2a, bottom: 0x3a3028, hair: 0x5a5048, cap: 0x23305a });
  keeper.position.set(4.3, 0, -1.9); keeper.rotation.y = -.3; g.add(keeper);
  const motes = J.motes(S, [-5, 5, .5, 3, -4, 4], 80, 0xffe6b0, .04);
  let crtT = 0;
  S.update = (dt, t) => {
    motes(dt, t); disco.rotation.y += dt * .6; 
    discoL.forEach((l, i) => { const a = t * .8 + i * 2.1; l.position.set(Math.cos(a) * 3, 2.4, Math.sin(a) * 3); });
    crtT += dt; if (crtT > .08) { crtT = 0; const q = crt.userData.g; if (Math.random() < .6) { const im = q.createImageData(160, 120); for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 200; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } q.putImageData(im, 0, 0); } else ['#e0482c', '#f2b544', '#30a0c0', '#2e8b57', '#6b3fa0', '#f4f0e6', '#1d1714'].forEach((cc, i) => { q.fillStyle = cc; q.fillRect(i * 23, 0, 23, 120); }); crt.needsUpdate = true; }
    Object.values(tp).forEach((o, i) => { if (o.visible) o.rotation.y += dt * .5; });
    const ku = keeper.userData; ku.head.rotation.y = Math.sin(t * .8) * .3; ku.R.a.rotation.x = Math.sin(t * 2) * .2 - .2;
    S.rings.forEach(r => { const k = 1 + Math.sin(t * 3) * .07; r.scale.set(k, k, 1); });
  };
  function takeTape(k) { if (c.has('s4.tp.' + k)) return; J.audio.sfx('pick'); c.solve('s4.tp.' + k, `وجد الشريط ${TAPES[k][2]} — ${TAPES[k][1]}`); }
  function play(k, when = 0) { TAPES[k][3].forEach((f, i) => J.audio.koto(f, when + i * .14, .18)); }
  function walkman() {
    if (c.has('s4.mem')) return c.toast('المرحلة مكتملة.');
    const n = TORDER.filter(k => c.has('s4.tp.' + k)).length;
    if (n < 4) return c.toast(`ابحثوا عن الأشرطة الأربعة في المتجر (${n}/4).`);
    if (!c.has('s4.order')) {
      const sel = [];
      const body = c.modal('Walkman — رتّب الأشرطة', `<p class="lead">أدخل الأشرطة بالترتيب الصحيح حسب بطاقة قائمة التشغيل.</p><div class="slots tapes-slots"></div><div class="tapes">${TORDER.slice().sort().map(k => `<button class="tape" data-k="${k}" style="--tc:${TAPES[k][0]}"><span>${TAPES[k][1]}</span><small>${TAPES[k][2]}</small></button>`).join('')}</div><div class="route-bar"><button class="btn ghost" data-r>مسح</button><button class="btn" data-go disabled>▶ تشغيل</button></div>`);
      const slots = body.querySelector('.slots'), goB = body.querySelector('[data-go]');
      const draw = () => { slots.innerHTML = [0, 1, 2, 3].map(i => `<span class="slot" style="${sel[i] ? `background:${TAPES[sel[i]][0]};color:#fff` : ''}">${sel[i] ? TAPES[sel[i]][1] : i + 1}</span>`).join(''); goB.disabled = sel.length !== 4; body.querySelectorAll('.tape').forEach(b => b.disabled = sel.includes(b.dataset.k)); };
      body.querySelectorAll('.tape').forEach(b => b.onclick = () => { if (sel.length < 4 && !sel.includes(b.dataset.k)) { sel.push(b.dataset.k); play(b.dataset.k); draw(); } });
      body.querySelector('[data-r]').onclick = () => { sel.length = 0; draw(); };
      goB.onclick = async () => {
        if (sel.join('') === TORDER.join('')) { goB.disabled = true; sel.forEach((k, i) => play(k, i * .7)); await wait(2900); c.close(); await c.solve('s4.order', 'شغّل الأشرطة بالترتيب: أخضر ← أحمر ← أصفر ← أزرق'); setTimeout(walkman, 200); }
        else { c.pen('ترتيب خاطئ'); slots.classList.add('shake'); setTimeout(() => { slots.classList.remove('shake'); sel.length = 0; draw(); }, 500); }
      };
      draw(); return;
    }
    const deck = J.memDeck = (J.memDeck && typeof J.memDeck.a[0] === 'number') ? J.memDeck : (() => { const a = [...MEM, ...MEM]; for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return { a, done: new Set(), open: [] }; })();
    const body = c.modal('Walkman — تحدي الذاكرة', `<p class="lead">اقلب الأشرطة واسمع كل أغنية على الـWalkman 🎧 — طابق كل شريطين عليهما نفس الأغنية (نفس النغمة ونفس شكل الموجة). أول لاعب يُنهي يكمل المرحلة للفريق.</p><div class="mem"></div>`);
    const grid = body.querySelector('.mem'); let busy = false;
    const draw = () => {
      grid.innerHTML = deck.a.map((e, i) => `<button class="mc ${deck.done.has(i) ? 'done' : ''} ${deck.open.includes(i) ? 'open' : ''}" data-i="${i}" aria-label="بطاقة">${deck.done.has(i) || deck.open.includes(i) ? `<img alt="شريط" src="${trkURL(e)}">` : ''}</button>`).join('');
      grid.querySelectorAll('.mc').forEach(b => b.onclick = () => {
        const i = +b.dataset.i; if (busy || deck.done.has(i) || deck.open.includes(i)) return;
        J.audio.sfx('tap'); deck.open.push(i); playTrk(deck.a[i]); draw();
        if (deck.open.length === 2) { const [x, y] = deck.open; if (deck.a[x] === deck.a[y]) { deck.done.add(x); deck.done.add(y); deck.open = []; J.audio.sfx('pick'); draw(); if (deck.done.size === deck.a.length) setTimeout(() => { c.close(); c.solve('s4.mem', 'أنهى تحدي الذاكرة على Walkman'); }, 400); } else { busy = true; setTimeout(() => { deck.open = []; busy = false; draw(); }, 1300); } }
      });
    };
    draw();
  }
  S.sync = (E) => { S.allTp = TORDER.every(k => E['s4.tp.' + k]); TORDER.forEach(k => tp[k].visible = !E['s4.tp.' + k]); S.ringW.visible = TORDER.every(k => E['s4.tp.' + k]) && !E['s4.mem']; };
  S.objective = (E) => { const n = TORDER.filter(k => E['s4.tp.' + k]).length; return n < 4 ? `ابحثوا عن 4 أشرطة مميزة في المتجر (${n}/4).` : !E['s4.order'] ? 'اقرؤوا بطاقة قائمة التشغيل على الجدار، ثم رتّبوا الأشرطة في جهاز Walkman.' : 'أكمل تحدي الذاكرة على Walkman — أول من ينهي يكفي.'; };
  S.finale = async () => { c.closeAll(); J.player.lock = 1; J.releaseInput(); await J.lookAtPoint(2.4, 1.1, -.95, 1); TORDER.forEach((k, i) => play(k, i * .25)); J.sub('صاحب المتجر', 'よくできました！次は富士山です。', 'أبدعتوا! باقي لكم جبل فوجي.', 3200); await wait(2200); J.player.lock = 0; };
  S.fact = 'في 1979 أطلقت Sony جهاز Walkman TPS-L2، أول مشغل كاسيت محمول بسماعات خفيفة، فصارت الموسيقى ترافق صاحبها أينما ذهب.';
  return S;
};

/* =========================================================
   STAGE 6 — Mount Fuji (individual)
   ========================================================= */
const POEM = [
  'في مدينةٍ لا تنام، اختبأت المشاعر خلف وجوهٍ صغيرة.',
  'وعلى سكةٍ من حديد، سبق السهمُ الأبيض صوتَ الريح.',
  'ومن وعاءٍ يتصاعد بخاره، بدأت حكايةٌ وصلت إلى العالم.',
  'وعندما يلامس الشفقُ صخور الجبل، ينكشف ما أخفاه الليل.',
  'وفي جيب مسافرٍ قديم، ظلّت الألحان ترافق الطريق.',
  'وبين مربعاتٍ من نورٍ وظل، اختبأت رسالةٌ تنتظر من يقرأها.',
  'وحين يُطلّ أول شعاعٍ من خلف القمة، يكتمل السر.'];
const PRELUDE = 'كل ابتكارٍ مرّ عليكم كان شروقًا صغيرًا… رتّبوا الضوء كما أشرق.';
const ANSWER = 'غورايكو';
J.buildFuji = () => {
  const S = J.mkStage(5, { bounds: [-13.5, 13.5, -17, 13.5], spawn: [0, 10, 0, .12], sky: 0x0b1030, fog: [0x0b1030, 120, 800], exposure: .45, bloom: [.35, .93], warm: .03 });
  const g = S.group, c = C();
  const st = J.fujiState();
  const skyU = { top: { value: new T.Color() }, hor: { value: new T.Color() }, sunDir: { value: new T.Vector3(0, -.1, -1) }, glow: { value: 0 }, glowC: { value: new T.Color(0xffd9a0) } };
  const sky = new T.Mesh(new T.SphereGeometry(700, 32, 16), new T.ShaderMaterial({ uniforms: skyU, side: T.BackSide, depthWrite: false, fog: false, toneMapped: false,
    vertexShader: 'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform vec3 top,hor,glowC,sunDir;uniform float glow;varying vec3 vP;void main(){float h=clamp(vP.y,0.,1.);vec3 c=mix(hor,top,pow(h,.55));float d=max(dot(normalize(vP),normalize(sunDir)),0.);c+=glowC*(pow(d,8.)*.55+pow(d,120.)*1.2)*glow;gl_FragColor=vec4(c,1.);}' }));
  sky.renderOrder = -1; g.add(sky);
  const TOP = [new T.Color(0x050a1e), new T.Color(0x2a2350), new T.Color(0x6a9ad0)], HOR = [new T.Color(0x141a3a), new T.Color(0xc06a86), new T.Color(0xf2a878)];
  const sunSprite = new T.Sprite(new T.SpriteMaterial({ map: J.softTex(), color: 0xffe2a8, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, toneMapped: false })); sunSprite.scale.set(60, 60, 1); g.add(sunSprite);
  const hemi = new T.HemisphereLight(0x8090ff, 0x202030, .4); g.add(hemi);
  const sun = new T.DirectionalLight(0xffe5ba, .1); sun.position.set(15, 4, -50); g.add(sun);
  // ---- shrine yard at the foot of Fuji (stone path, torii, lanterns, sakura, shrine, pagoda)
  const rnd = (a, b) => a + Math.random() * (b - a);
  const grassT = J.tex(256, 256, (q, w, h) => { q.fillStyle = '#4f6a34'; q.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { q.fillStyle = ['#6b8a45', '#3a4e25', '#7c9a50', '#2f4220'][i % 4]; q.globalAlpha = .6; q.fillRect(Math.random() * w, Math.random() * h, 2.2, 2.2); } q.globalAlpha = 1; });
  grassT.wrapS = grassT.wrapT = T.RepeatWrapping; grassT.repeat.set(120, 120);
  const gr = J.mesh(new T.PlaneGeometry(600, 600), J.mat(0xffffff, { map: grassT, r: 1 }), 0, 0, -150, g); gr.rotation.x = -Math.PI / 2;
  const pathT = J.tex(512, 512, (q, w, h) => { q.fillStyle = '#4a453f'; q.fillRect(0, 0, w, h); for (let r = 0; r < 6; r++) { let x = -(r % 2) * 45; while (x < w) { const sw = rnd(70, 140), c = rnd(122, 160) | 0; q.fillStyle = `rgb(${c},${c - 5},${c - 12})`; q.fillRect(x + 3, r * 85 + 3, sw - 6, 79); x += sw; } } });
  pathT.wrapS = pathT.wrapT = T.RepeatWrapping; pathT.repeat.set(1, 6);
  const path = J.mesh(new T.PlaneGeometry(5, 40), J.mat(0xffffff, { map: pathT, r: .85 }), 0, .01, -6, g); path.rotation.x = -Math.PI / 2;
  // Mount Fuji: wide cone with jagged snow cap (vertex colours), unaffected by the yard fog
  { const geo = new T.CylinderGeometry(7, 120, 62, 128, 20, true), P = geo.attributes.position, col = [];
    for (let i = 0; i < P.count; i++) { const X = P.getX(i), Y = P.getY(i), Z = P.getZ(i), a = Math.atan2(Z, X), hN = (Y + 31) / 62, k = 1 + (Math.sin(a * 31) * .012 + Math.sin(a * 13) * .02) * (1 - hN * .7); P.setX(i, X * k); P.setZ(i, Z * k);
      const n = Math.sin(a * 9) * .035 + Math.sin(a * 23) * .02 + (Math.sin(a * 41) > .55 ? -.13 : 0); const cc = hN > .66 + n ? new T.Color(0xf6e4dc) : new T.Color().setHSL(.68, .2, .16 + .12 * hN); col.push(cc.r, cc.g, cc.b); }
    geo.setAttribute('color', new T.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
    const fm = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 })); fm.material.fog = false; fm.position.set(0, 31, -150); g.add(fm); S.fujiM = fm.material; }
  for (let i = 0; i < 9; i++) J.mesh(new T.ConeGeometry(18 + i % 3 * 5, 14 + (i % 4) * 4, 7), J.mat(0x1c2a24, { flat: true }), -90 + i * 22, 6, -85 - (i % 2) * 10, g);
  const sg = new T.BufferGeometry(), pos = [];
  for (let i = 0; i < 800; i++) { const a = Math.random() * Math.PI * 2, e = Math.random() * 1.2 + .08; pos.push(Math.cos(a) * 300 * Math.cos(e), 300 * Math.sin(e), Math.sin(a) * 300 * Math.cos(e)); }
  sg.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  const stars = new T.Points(sg, new T.PointsMaterial({ color: 0xffffff, size: 1.4, sizeAttenuation: false, transparent: true, fog: false, toneMapped: false })); g.add(stars);
  const stone = J.mat(0x8a8680, { r: .95 }), ver = J.mat(0xc8341c, { r: .55 }), blk = J.mat(0x1d1714, { r: .7 }), roofM = J.mat(0x2a2c33, { r: .8, flat: true });
  const pyr = (w, h, d, mat, x, y, z, par) => { const m = J.mesh(new T.ConeGeometry(Math.SQRT1_2, 1, 4, 1), mat, x, y, z, par); m.rotation.y = Math.PI / 4; m.scale.set(w, h, d); return m; };
  // big torii with shimenawa rope, paper shide and a 富士 plaque
  const torii = new T.Group(); torii.position.set(0, 0, -12); g.add(torii);
  [-2.6, 2.6].forEach(x => { J.cyl(.3, .34, 6.2, 0, x, 3.1, 0, torii, { mat: ver, seg: 20 }); J.cyl(.42, .42, .4, 0, x, .2, 0, torii, { mat: blk, seg: 20 }); J.collider(x, -12, .8, .8); });
  J.box(6.6, .32, .4, 0, 0, 5.0, 0, torii, { mat: ver }); J.box(7.8, .42, .7, 0, 0, 6.1, 0, torii, { mat: ver }); J.box(8.3, .24, .85, 0, 0, 6.42, 0, torii, { mat: blk });
  J.plane(.55, 1.1, J.tex(128, 256, q => { q.fillStyle = '#111'; q.fillRect(0, 0, 128, 256); q.strokeStyle = '#d9a441'; q.lineWidth = 6; q.strokeRect(8, 8, 112, 240); q.fillStyle = '#d9a441'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = J.jp(84); q.fillText('富', 64, 82); q.fillText('士', 64, 178); }), 0, 5.55, .22, 0, torii, { std: true });
  { const cv = new T.QuadraticBezierCurve3(new T.Vector3(-2.3, 4.4, .25), new T.Vector3(0, 3.6, .25), new T.Vector3(2.3, 4.4, .25)); J.mesh(new T.TubeGeometry(cv, 30, .13, 8), J.mat(0xd8c28a, { r: 1 }), 0, 0, 0, torii);
    for (let i = -2; i <= 2; i++) { const p = cv.getPoint((i + 2.5) / 5.5); J.mesh(new T.PlaneGeometry(.22, .5), J.mat(0xffffff, { r: 1, side: T.DoubleSide }), p.x, p.y - .35, .3, torii); } }
  // stone lanterns (tōrō) along the path
  const toro = (x, z) => { const l = new T.Group(); l.position.set(x, 0, z); g.add(l); J.cyl(.45, .52, .25, 0, 0, .12, 0, l, { mat: stone, seg: 8 }); J.cyl(.16, .2, 1.05, 0, 0, .76, 0, l, { mat: stone, seg: 8 }); J.box(.8, .15, .8, 0, 0, 1.36, 0, l, { mat: stone });
    J.box(.44, .4, .44, 0xffb35c, 0, 1.63, 0, l, { basic: true, toneMapped: true }); [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => J.box(.08, .4, .08, 0, a * .24, 1.63, b * .24, l, { mat: stone })); pyr(1.2, .45, 1.2, stone, 0, 2.06, 0, l); J.sphere(.1, 0, 0, 2.36, 0, l, { mat: stone, seg: 8, seg2: 6 }); J.collider(x, z, .9, .9); };
  [6, 0, -6].forEach(z => [-3.4, 3.4].forEach(x => toro(x, z)));
  J.light(S, 0xffa040, 5, 9, -3.4, 1.7, 0); J.light(S, 0xffa040, 5, 9, 3.4, 1.7, -6); J.light(S, 0xffa040, 4, 9, 0, 1.7, 5);
  // shrine (haiden) on a stone platform behind the torii
  J.box(12, .9, 7, 0, 0, .45, -21.5, g, { mat: stone }); for (let i = 0; i < 3; i++) J.box(4.5, .3, .6, 0, 0, .15 + i * .3, -17.4 - i * .55, g, { mat: stone });
  const sh = new T.Group(); sh.position.set(0, .9, -22); g.add(sh);
  J.box(9, 3.6, 5, 0xefe4cf, 0, 1.8, 0, sh, { r: .95 }); [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => J.box(.32, 3.6, .32, 0, a * 4.5, 1.8, b * 2.5, sh, { mat: ver }));
  J.box(3, 2.2, .08, 0xfff3dc, 0, 1.1, 2.52, sh, { e: 0xffb766, ei: .6 }); J.box(10.8, .18, 6.8, 0, 0, 3.7, 0, sh, { mat: blk }); pyr(11, 2.6, 7, roofM, 0, 5.1, 0, sh);
  [-1.9, 1.9].forEach(x => { const l = J.sphere(.24, 0xd62d20, x, 2.7, 2.8, sh, { basic: true, toneMapped: true }); l.scale.y = 1.35; });
  J.collider(0, -21.5, 12, 7);
  // pagoda on the left, beyond the trees
  { const pg = new T.Group(); pg.position.set(-26, 0, -34); g.add(pg); J.box(9, .8, 9, 0, 0, .4, 0, pg, { mat: stone }); let y = .8;
    for (let i = 0; i < 5; i++) { const s2 = 5.6 - i * .9; J.box(s2, 2, s2, 0, 0, y + 1, 0, pg, { mat: ver }); J.box(s2 + 2.8, .16, s2 + 2.8, 0, 0, y + 2.08, 0, pg, { mat: blk }); pyr(s2 + 2.8, .9, s2 + 2.8, roofM, 0, y + 2.6, 0, pg); y += 2.8; }
    J.cyl(.1, .14, 5, 0xd9a441, 0, y + 2, 0, pg, { m: .7, r: .3 }); }
  // sakura: trunks + lumpy textured blossom clusters (instanced)
  const blossomT = J.tex(256, 256, (q, w, h) => { q.fillStyle = '#fff'; q.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { q.fillStyle = ['#fff', '#f3dde4', '#e9c5d0', '#b88796', '#fff6f8'][i % 5]; q.globalAlpha = rnd(.4, 1); q.beginPath(); q.arc(rnd(0, w), rnd(0, h), rnd(1.5, 5), 0, 7); q.fill(); } q.globalAlpha = 1; });
  const barkM = J.mat(0x3d2e24, { r: 1 }), BL = [];
  const tree = (x, z, s2 = 1, col = true) => { const h = rnd(2.3, 3) * s2; J.cyl(.2 * s2, .34 * s2, h, 0, x, h / 2, z, g, { mat: barkM, seg: 7 });
    for (let i = 0; i < 3; i++) { const br = J.cyl(.06 * s2, .12 * s2, rnd(1.4, 2) * s2, 0, x, h * .85, z, g, { mat: barkM, seg: 6 }); br.rotation.set(rnd(-.7, .7), rnd(0, 6), rnd(-.8, .8)); }
    for (let i = 0; i < 12; i++) { const a = rnd(0, 6.28), rr = rnd(0, 2.2) * s2; BL.push([x + Math.cos(a) * rr, h + rnd(-.1, 1.8) * s2, z + Math.sin(a) * rr, rnd(.85, 1.4) * s2]); }
    if (col) J.collider(x, z, .7 * s2, .7 * s2); };
  [[-8, 5], [8, 4], [-9.5, -4], [9.5, -3], [-11, 10], [11, 11], [-7.5, -14], [8, -15], [-12.5, 1], [12.5, -9]].forEach(([x, z]) => tree(x, z, rnd(.95, 1.2)));
  for (let i = 0; i < 26; i++) { const sd = i % 2 ? 1 : -1; tree(sd * rnd(18, 60), rnd(-60, 12), rnd(1, 1.5), false); }
  { const bg = new T.SphereGeometry(1, 12, 9), P = bg.attributes.position; for (let i = 0; i < P.count; i++) { const X = P.getX(i), Y = P.getY(i), Z = P.getZ(i), k = 1 + .13 * Math.sin(X * 7.1 + Z * 3.3) * Math.cos(Y * 5.7); P.setXYZ(i, X * k, Y * k, Z * k); } bg.computeVertexNormals();
    const bm = new T.InstancedMesh(bg, J.mat(0xffffff, { map: blossomT, r: .85 }), BL.length), d = new T.Object3D(), cols = ['#f6c3d0', '#f0a9bf', '#fbd6e1', '#eeb4c6', '#f9cad6'].map(c2 => new T.Color(c2));
    BL.forEach((b, i) => { d.position.set(b[0], b[1], b[2]); d.rotation.set(rnd(0, 3), rnd(0, 3), 0); d.scale.set(b[3], b[3] * .78, b[3]); d.updateMatrix(); bm.setMatrixAt(i, d.matrix); bm.setColorAt(i, cols[i % 5]); }); g.add(bm); }
  const petals = J.petals(S, [-14, 14, 7, -18, 12], 260);
  // tablet
  const tab = new T.Group(); tab.position.set(-4.5, 0, -2.5); tab.rotation.y = .5; g.add(tab);
  J.box(2.4, 2.2, .4, 0x6a6a6e, 0, 1.1, 0, tab, { r: .9 }); J.collider(-4.5, -2.5, 2.4, 1.2);
  const tTex = J.tex(512, 470, (q, w, h) => { q.fillStyle = '#5a5a60'; q.fillRect(0, 0, w, h); q.fillStyle = '#e8e4da'; q.font = J.jp(40); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('頂の碑', w / 2, 36); q.font = J.font(22, 700); q.direction = 'rtl'; POEM.forEach((l, i) => q.fillText(l, w / 2, 96 + i * 52, w - 24)); });
  J.plane(2.2, 2.0, tTex, 0, 1.15, .21, 0, tab, { std: true });
  J.act(tab, 'اقرأ نقش القمة 頂の碑', () => tablet(), 2.6);
  S.ringTab = J.ring(S, -4.0, -1.6, .55);
  // letters
  J.mesh(new T.DodecahedronGeometry(1.3, 0), J.mat(0x55555c, { flat: true }), 6, .9, -7, g); J.collider(6, -7, 2.2, 2.2);
  // letters as glowing medallions — dark disc, gold rim, bright letter: readable on night and on bright dawn sky
  const ltex = (ch, rim, glow) => J.tex(512, 512, (q, w, h) => {
    const cx = w / 2, cy = h / 2;
    const gr = q.createRadialGradient(cx, cy, 120, cx, cy, 256); gr.addColorStop(0, glow); gr.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = gr; q.fillRect(0, 0, w, h);
    q.beginPath(); q.arc(cx, cy, 170, 0, 7); q.fillStyle = '#1a0f0c'; q.fill(); q.lineWidth = 16; q.strokeStyle = rim; q.stroke();
    q.beginPath(); q.arc(cx, cy, 146, 0, 7); q.lineWidth = 3; q.strokeStyle = rim; q.globalAlpha = .6; q.stroke(); q.globalAlpha = 1;
    q.shadowColor = rim; q.shadowBlur = 24; q.fillStyle = '#ffe9a8'; q.font = J.font(230, 900, "'Tajawal',sans-serif"); q.textAlign = 'center'; q.textBaseline = 'middle'; q.direction = 'rtl'; q.fillText(ch, cx, cy + 18);
  });
  const alef = J.plane(1.5, 1.5, ltex('ا', '#ff9a5a', 'rgba(255,140,90,.55)'), 6.1, 1.35, -5.45, -.37, g, { transparent: true, glow: true }); alef.material.opacity = 0;
  J.act(alef, 'التقط الحرف المنقوش', () => { if (alef.material.opacity < .5) return; st.a = true; J.saveFuji(); J.audio.sfx('pick'); c.toast('اكتشفت الحرف «ا» على صخرة الجبل!'); J.ui.renderLetters(); }, 3, { when: () => alef.material.opacity > .5 });
  const waw = J.plane(36, 36, ltex('و', '#ffd060', 'rgba(255,210,110,.7)'), 0, 74, -140, 0, g, { transparent: true, fog: false, glow: true }); waw.material.opacity = 0;
  J.act(waw, 'التقط الحرف من شعاع الشمس', () => { if (waw.material.opacity < .5) return; st.w = true; J.saveFuji(); J.audio.sfx('pick'); c.toast('اكتشفت الحرف «و» في أول شعاع للشمس!'); J.ui.renderLetters(); }, 400, { global: true, fov: .3, when: () => waw.material.opacity > .5 });
  const cHaze = new T.Color(0xeadbd0), fogC = new T.Color(), cN = new T.Color(0x0b1030), cD = new T.Color(0x6a3a5a), cS = new T.Color(0xd8956e);
  S.tm = st.done ? 1 : 0; S.target = S.tm;
  S.setTime = v => { S.target = v; };
  S.update = (dt, t) => {
    S.tm += (S.target - S.tm) * Math.min(1, dt * 3);
    const v = S.tm, fin = S.final || 0;
    const ang = -.12 + v * .26 + fin * .1;
    skyU.sunDir.value.set(0, Math.sin(ang), -Math.cos(ang));
    const lerp3 = (arr, out) => v < .5 ? out.copy(arr[0]).lerp(arr[1], v / .5) : out.copy(arr[1]).lerp(arr[2], (v - .5) / .5);
    lerp3(TOP, skyU.top.value); lerp3(HOR, skyU.hor.value); skyU.glow.value = Math.max(0, v - .3) * 1.4;
    sunSprite.position.set(0, Math.sin(ang) * 600, -Math.cos(ang) * 600); sunSprite.material.opacity = Math.max(0, Math.min(1, (v - .55) * 2.5));
    J.renderer.toneMappingExposure = .55 + v * .3;
    sun.intensity = Math.max(0, v - .35) * 2.2 + fin * .5; sun.position.set(15, 4 + v * 40, -50);
    hemi.intensity = .25 + v * .8; S.fujiM.color.setScalar(.42 + v * .58);
    stars.material.opacity = Math.max(0, 1 - v * 1.8);
    if (v < .5) fogC.copy(cN).lerp(cD, v / .5); else fogC.copy(cD).lerp(cS, (v - .5) / .5); J.scene.fog.color.copy(fogC);
    const al = !st.a && v > .3 && v < .7 ? 1.6 - Math.abs(v - .5) / .125 : 0; alef.material.opacity = Math.max(0, Math.min(1, al)); alef.visible = !st.a;
    const wa = !st.w && v > .82 ? (v - .82) / .08 : 0; if (!st.w) waw.scale.setScalar(1 + Math.sin(t * 2) * .04); waw.material.opacity = Math.max(0, Math.min(1, wa)); waw.visible = !st.w;
    if (S.final != null) S.final = Math.min(1, S.final + dt * .25);
    if (S.final != null && J.scene.fog) { const f2 = S.final; J.scene.fog.color.lerp(cHaze, f2 * .9); J.scene.fog.near = 120 - 108 * f2; J.scene.fog.far = 800 - 640 * f2; }
    petals(dt, t);
    S.rings.forEach(r => { const k = 1 + Math.sin(t * 3) * .07; r.scale.set(k, k, 1); });
  };
  function tablet() {
    const letters = J.myLetters(), have = letters.filter(Boolean).length;
    const tiles = J.fujiTiles = (J.fujiTiles && J.fujiTiles.length === have) ? J.fujiTiles : letters.map((l, i) => l && { ch: l.ch, ic: l.ic, id: i }).filter(Boolean).sort(() => Math.random() - .5);
    const body = c.modal('نقش القمة — 頂の碑', `<p class="lead" style="text-align:center">${PRELUDE}</p><ol class="poem">${POEM.map(l => `<li>${l}</li>`).join('')}</ol>${have < 7 ? `<p class="hint">معك ${have} من 7 حروف. حرّك شريط الوقت من الليل إلى الشروق — بعض الحروف لا تظهر إلا في لحظتها.</p>` : `<p class="lead">كل سطر في النقش يشير إلى حرف جمعته. رتّب الحروف السبعة بترتيب الأسطر (من اليمين إلى اليسار).</p><p class="hint">لإزالة حرف، اضغط عليه في الخانات.</p><div class="word"></div><div class="ltiles"></div><div class="route-bar"><button class="btn ghost" data-r>مسح الكل</button><button class="btn" data-go disabled>تحقّق</button></div>`}`, { wide: true });
    if (have < 7) return;
    const sel = [], word = body.querySelector('.word'), lt = body.querySelector('.ltiles'), goB = body.querySelector('[data-go]');
    const draw = () => {
      word.innerHTML = [0, 1, 2, 3, 4, 5, 6].map(i => sel[i] ? `<button class="slot big filled" data-i="${i}" aria-label="إزالة الحرف ${sel[i].ch}">${sel[i].ch}</button>` : `<span class="slot big"></span>`).join('');
      word.querySelectorAll('.filled').forEach(b => b.onclick = () => { J.audio.sfx('tap'); sel.splice(+b.dataset.i, 1); draw(); });
      lt.innerHTML = tiles.map(tl => `<button class="lt" data-id="${tl.id}" ${sel.includes(tl) ? 'disabled' : ''}><b>${tl.ch}</b><small>${tl.ic}</small></button>`).join('');
      goB.disabled = sel.length !== 7;
      lt.querySelectorAll('.lt').forEach(b => b.onclick = () => { const tl = tiles.find(x => x.id === +b.dataset.id); if (!sel.includes(tl) && sel.length < 7) { J.audio.sfx('tap'); sel.push(tl); draw(); } });
    };
    body.querySelector('[data-r]').onclick = () => { sel.length = 0; draw(); };
    goB.onclick = () => { if (sel.map(x => x.ch).join('') === ANSWER) { c.close(); J.fujiWin(); } else { st.pens++; J.saveFuji(); J.audio.sfx('bad'); c.toast('ليس الترتيب الصحيح (+5 ث)', 'bad'); J.ui.flashPenalty(); word.classList.add('shake'); setTimeout(() => { word.classList.remove('shake'); sel.length = 0; draw(); }, 500); } };
    draw();
  }
  S.objective = () => { const h = J.myLetters().filter(Boolean).length; return h < 7 ? 'تحدٍّ فردي: اقرأ النقش، وحرّك الوقت من الليل إلى الشروق لتكتشف الحرفين المخفيين.' : 'رتّب الحروف السبعة على نقش القمة.'; };
  S.fact = '';
  return S;
};
})();
