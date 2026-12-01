/* Japan Escape v2 — stages 1–3: Ramen shop (rainy night), Shinkansen car, Shibuya crossing */
(() => {
const J = window.JE = window.JE || {};
const T = THREE;
const C = () => J.ctx;
const wait = ms => new Promise(r => setTimeout(r, ms));

/* =========================================================
   STAGE 1 — Ramen shop
   ========================================================= */
const DISHES = [
  { k: '醤油ラーメン', a: 'رامن الصويا', ing: ['men', 'chashu', 'nori', 'naruto'], p: 850, c: '#8a4b2a' },
  { k: '味噌野菜ラーメン', a: 'رامن الميسو بالخضار', ing: ['men', 'miso', 'corn', 'nori'], p: 980, c: '#c47a2c' },
  { k: '塩ラーメン', a: 'رامن الملح', ing: ['men', 'naruto', 'corn', 'nori'], p: 800, c: '#7c8a8f' },
  { k: '豚骨ラーメン', a: 'رامن تونكوتسو', ing: ['men', 'chashu', 'miso', 'nori'], p: 1100, c: '#b9a88a' },
  { k: '野菜ラーメン', a: 'رامن الخضار', ing: ['men', 'corn', 'nori'], p: 750, c: '#5f8a3c' },
];
const ING = { men: ['麺', 'نودلز', '🍜'], miso: ['味噌', 'ميسو', '🟫'], corn: ['コーン', 'ذرة', '🌽'], nori: ['のり', 'أعشاب بحرية', '🟩'], chashu: ['チャーシュー', 'شرائح لحم', '🥩'], naruto: ['ナルト', 'كعكة سمك', '🍥'] };
const RIGHT = 1, NEED = ['men', 'miso', 'corn', 'nori'];
const menuHTML = () => `<div class="menu-board"><div class="mb-h"><span lang="ja">お品書き</span> القائمة</div>${DISHES.map(d => `<div class="mb-row"><div class="mb-k" lang="ja">${d.k}</div><div class="mb-a">${d.a}<small>${d.ing.map(i => `<span lang="ja">${ING[i][0]}</span> ${ING[i][1]}`).join(' · ')}</small></div><div class="mb-p">¥${d.p.toLocaleString('en')}</div></div>`).join('')}</div>`;

J.buildRamen = () => {
  const S = J.mkStage(0, { bounds: [-5.8, 5.8, -2.15, 4.75], spawn: [1.2, 3.6, 0.15, -0.04], sky: 0x0b0806, fog: [0x140c08, 9, 26], exposure: 1.05, bloom: [.38, .92], warm: 0.06 });
  const g = S.group, c = C();
  g.add(new T.HemisphereLight(0xffd9b0, 0x2a160c, 0.55));
  J.light(S, 0xffa860, 13, 16, 0, 3.0, 0.6); J.light(S, 0xff8a50, 12, 12, -4, 2.8, 2.5); J.light(S, 0xffc080, 10, 12, 4, 2.8, 1.5);
  const fire = J.light(S, 0xff6a20, 6, 6, -1.4, 1.3, -4.3);
  // floor, walls, ceiling
  J.floor(S, 12, 10, J.woodTex('#6b4a2f'), [3, 3], 0, 0, { r: .55 });
  const wallT = J.tex(512, 512, (q, w, h) => { q.fillStyle = '#9a7a56'; q.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { q.fillStyle = `rgba(60,36,18,${Math.random() * .08})`; q.fillRect(Math.random() * w, Math.random() * h, 2, 2); } q.fillStyle = '#3a2416'; q.fillRect(0, h * .62, w, 10); for (let x = 0; x < w; x += 64) q.fillRect(x, h * .64, 4, h); });
  wallT.wrapS = wallT.wrapT = T.RepeatWrapping; wallT.repeat.set(3, 1);
  const wm = J.mat(0xffffff, { map: wallT, r: .9 });
  [[0, -5, 0, 12], [-6, 0, Math.PI / 2, 10], [6, 0, -Math.PI / 2, 10]].forEach(([x, z, r, len]) => { const p = J.mesh(new T.PlaneGeometry(len, 3.6), wm, x, 1.8, z, g); p.rotation.y = r; });
  const cl = J.mesh(new T.PlaneGeometry(12, 10), J.mat(0x2a1a10, { r: .9 }), 0, 3.6, 0, g); cl.rotation.x = Math.PI / 2;
  for (let x = -5; x <= 5; x += 2.5) J.box(0.18, 0.18, 10, 0x2a170c, x, 3.5, 0, g);
  // front wall with window + door (rain outside)
  const fw = J.mat(0x5a3a22, { r: .8 });
  [[-5.25, 1.8, 1.5, 3.6], [-3, .55, 3, 1.1], [-3, 3.1, 3, 1], [-0.25, 1.8, 2.5, 3.6], [2, 3, 2, 1.2], [4.5, 1.8, 3, 3.6]].forEach(([x, y, w, h]) => J.box(w, h, .16, 0, x, y, 5.05, g, { mat: fw }));
  J.box(3, .08, .5, 0x3a2416, -3, 1.1, 4.85, g);
  J.mesh(new T.PlaneGeometry(3, 1.5), J.mat(0x88aacc, { transparent: true, opacity: .14, r: .05, m: .2, env: 1 }), -3, 1.85, 5.0, g).rotation.y = Math.PI;
  for (let x = -4.4; x <= -1.6; x += .7) J.box(.04, 1.5, .04, 0x2a170c, x, 1.85, 5.0, g);
  // outside: wet street, glowing vending machine, rain
  const st = J.mesh(new T.PlaneGeometry(30, 10), J.mat(0x1a1a20, { r: .2, m: .3, env: .9 }), 0, -.01, 10, g); st.rotation.x = -Math.PI / 2;
  J.box(30, 6, .3, 0x231c22, 0, 3, 13, g);
  J.box(1, 1.9, .7, 0xd03030, -6.5, .95, 7.5, g); J.plane(.8, 1.2, J.tex(128, 192, (q, w, h) => { q.fillStyle = '#ffe9c0'; q.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) { q.fillStyle = ['#2f6fb3', '#c8341c', '#3f9b5a', '#e8b923'][i % 4]; q.fillRect(10 + (i % 4) * 28, 14 + ((i / 4) | 0) * 50, 20, 38); } }), -6.5, 1.2, 7.14, Math.PI, g, { glow: true });
  J.plane(4, 1.1, J.neonTex('居酒屋', '#ff6a8a'), 3, 3.3, 12.8, Math.PI, g, { glow: true });
  J.light(S, 0xff6a8a, 8, 10, 3, 3, 11);
  const rain = J.rain(S, [-12, 12, 6, 5.4, 12.5], 700);
  // noren (waving)
  const norT = J.tex(512, 200, (q, w, h) => { q.fillStyle = '#23305a'; q.fillRect(0, 0, w, h); q.fillStyle = '#f6efe2'; q.font = J.jp(100); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('らーめん', w / 2, h / 2 + 4); q.fillStyle = '#16120f'; for (let i = 1; i < 4; i++) q.fillRect(i * w / 4 - 2, 80, 5, h); });
  const noren = J.cloth(S, 2, .95, norT, 2, 1.95, 4.92, Math.PI);
  // counter & kitchen
  const woodC = J.mat(0xffffff, { map: J.woodTex('#5a3a22'), r: .55 });
  J.box(9, 1.05, .9, 0, 0, .52, -2.65, g, { mat: woodC, collide: true });
  J.box(9.3, .08, 1.1, 0, 0, 1.08, -2.65, g, { mat: J.mat(0x2c1a10, { r: .35, env: .8 }) });
  J.box(12, 1, .7, 0x4a3020, 0, .5, -4.6, g);
  J.box(12, .05, .75, 0x9a9a9a, 0, 1.02, -4.6, g, { m: .8, r: .35 });
  const pots = [-3.2, -1.4, 2.6].map(x => { J.cyl(.34, .3, .42, 0x8a8a8a, x, 1.25, -4.55, g, { m: .85, r: .3 }); J.cyl(.3, .3, .02, 0xd9a050, x, 1.45, -4.55, g); return x; });
  const flames = pots.map(x => { const f = J.mesh(new T.ConeGeometry(.16, .3, 10), J.mat(0xff7a20, { basic: true, transparent: true, opacity: .85, add: true }), x, 1.05, -4.55, g); return f; });
  const steams = pots.map(x => J.steam(S, x, 1.5, -4.5, 8, { h: 1.3, w: .5, op: .16 }));
  // shelves with bowls & bottles
  J.box(4, .06, .35, 0x3a2416, -2, 2.3, -4.85, g); J.box(4, .06, .35, 0x3a2416, 2.6, 2.3, -4.85, g);
  for (let i = 0; i < 10; i++) J.cyl(.12, .08, .1, [0xc8341c, 0xf6efe2, 0x23305a][i % 3], -3.6 + i * .36, 2.38, -4.85, g);
  for (let i = 0; i < 8; i++) J.cyl(.05, .05, .3, [0x5a2a10, 0x2a4a1a, 0xc8a050][i % 3], 1.2 + i * .35, 2.48, -4.85, g, { r: .2, m: .1 });
  // stools & tables
  [-3.4, -1.7, 0, 1.7, 3.4].forEach(x => { J.cyl(.24, .24, .08, 0xb3302a, x, .75, -1.75, g, { r: .5 }); J.cyl(.05, .05, .72, 0x222222, x, .36, -1.75, g, { m: .7 }); });
  const tbl = (x, z) => { J.box(1.4, .06, .9, 0, x, .74, z, g, { mat: woodC, collide: true }); [[-.6, -.35], [.6, .35], [-.6, .35], [.6, -.35]].forEach(([a, b]) => J.box(.08, .72, .08, 0x2a170c, x + a, .36, z + b, g)); };
  tbl(-3.4, 1.8); tbl(3.0, 2.1);
  // lanterns
  [-4, -1.3, 1.3, 4].forEach((x, i) => J.lantern(S, x, 2.9, -1.2, 0xd8412c, ['麺', '酒', '茶', '湯'][i]));
  // maneki-neko
  const cat = new T.Group(); cat.position.set(-3.9, 1.12, -2.5); g.add(cat);
  J.sphere(.15, 0xfaf6ee, 0, .15, 0, cat).scale.set(1, 1.1, .9); J.sphere(.12, 0xfaf6ee, 0, .38, 0, cat);
  [-.07, .07].forEach(x => J.mesh(new T.ConeGeometry(.04, .08, 4), J.mat(0xfaf6ee), x, .5, 0, cat));
  J.cyl(.08, .08, .03, 0xc8341c, 0, .28, .05, cat); J.sphere(.03, 0xe8b923, 0, .26, .11, cat, { m: .8, r: .3 });
  const paw = J.sphere(.045, 0xfaf6ee, .13, .38, .03, cat);
  // menu board
  const menuTex = J.tex(1280, 512, (q, w, h) => {
    q.fillStyle = '#1d1712'; q.fillRect(0, 0, w, h); q.strokeStyle = '#d9a441'; q.lineWidth = 8; q.strokeRect(8, 8, w - 16, h - 16);
    q.fillStyle = '#f6efe2'; q.textBaseline = 'middle'; q.font = J.jp(48); q.textAlign = 'center'; q.fillText('お品書き', w / 2, 52);
    DISHES.forEach((d, i) => { const y = 128 + i * 78;
      q.textAlign = 'right'; q.direction = 'ltr'; q.font = J.jp(42); q.fillStyle = '#f6efe2'; q.fillText(d.k, w - 40, y - 12);
      q.font = J.font(26, 700); q.fillStyle = '#e8c98a'; q.direction = 'rtl'; q.fillText(d.a, w - 40, y + 24);
      q.direction = 'ltr'; q.textAlign = 'center'; q.font = J.emoji(30); q.fillText(d.ing.map(x => ING[x][2]).join('  '), w / 2 - 80, y);
      q.textAlign = 'left'; q.font = J.font(38, 800); q.fillStyle = '#ff8a6a'; q.fillText('¥' + d.p.toLocaleString('en'), 40, y); });
  });
  const menu = J.plane(5.2, 2.08, menuTex, 0, 2.55, -4.95, 0, g, { std: true, r: .7 });
  J.act(menu, 'اقرأ قائمة الطعام', () => c.modal('قائمة الطعام — お品書き', menuHTML() + `<p class="hint">رموز المكوّنات: ${Object.values(ING).map(v => `${v[2]} ${v[1]}`).join(' · ')}</p>`), 3.6, { fov: .9, when: () => met() && !allIng() });
  // chef + cook
  const chef = J.person({ top: 0xd8d2c6, bottom: 0x333333, hat: 'chef', apron: 0x23305a }); chef.traverse(n => { if (n.material && n.material.color && n.material.color.getHex() === 0xffffff) n.material.color.setHex(0xe6e0d4); });
  chef.position.set(.8, 0, -3.65); g.add(chef); S.chef = chef;
  const knife = J.box(.03, .02, .28, 0xdddddd, 0, -.34, .12, chef.userData.R.el, { m: .9, r: .2 });
  J.box(.7, .05, .4, 0x8a6a40, .65, 1.07, -3.2, g);
  J.act(chef, 'تحدّث إلى الطباخ تايشو', () => chefTalk(), 2.6);
  const cook = J.person({ top: 0xf6f3ee, bottom: 0x333333, hat: 'band', apron: 0x8a2a1a, hair: 0x2a1a10 });
  cook.position.set(-2.3, 0, -4.05); cook.rotation.y = Math.PI * .15; g.add(cook);
  S.ringChef = J.ring(S, .8, -1.95);
  // ticket machine
  const tm = new T.Group(); tm.position.set(5.45, 0, 3.4); tm.rotation.y = -Math.PI / 2; g.add(tm);
  J.box(1.0, 1.9, .7, 0xd8d4cc, 0, .95, 0, tm, { r: .4, m: .3 });
  const tmTex = J.tex(256, 384, (q, w, h) => { q.fillStyle = '#e9e5dc'; q.fillRect(0, 0, w, h); q.fillStyle = '#c8341c'; q.fillRect(0, 0, w, 54); q.fillStyle = '#fff'; q.font = J.jp(32); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('食券', w / 2, 28); for (let i = 0; i < 6; i++) { const x = 20 + (i % 2) * 112, y = 74 + ((i / 2) | 0) * 70; q.fillStyle = ['#c47a2c', '#8a4b2a', '#7c8a8f', '#b9a88a', '#5f8a3c', '#3a7ab0'][i]; q.fillRect(x, y, 104, 56); } q.fillStyle = '#333'; q.fillRect(80, 300, 96, 40); });
  J.plane(.95, 1.42, tmTex, 0, 1.15, .36, 0, tm, { glow: true });
  J.collider(5.45, 3.4, .9, 1.1);
  J.act(tm, 'استخدم آلة التذاكر 食券機', () => ticketMachine(), 2.4, { when: () => met() && !has('s0.ticket') });
  S.ringTm = J.ring(S, 4.4, 3.4);
  // ingredients
  const items = {}, glows = [];
  const has = id => !!(S.E && S.E[id]), allIng = () => NEED.every(k => has('s0.ing.' + k)), met = () => S.talked || has('s0.ticket');
  const mkItem = (key, build, x, y, z) => { const o = new T.Group(); o.position.set(x, y, z); build(o); g.add(o); items[key] = o; J.act(o, `خذ: ${ING[key][1]} (${ING[key][0]})`, () => takeIng(key), 2.2, { when: () => has('s0.ticket') }); o.userData.glow = true; const glow = new T.Sprite(new T.SpriteMaterial({ map: J.softTex(), color: 0xffd27a, transparent: true, opacity: .35, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); glow.scale.set(.7, .7, 1); o.add(glow); glows.push(glow); };
  mkItem('men', o => { J.cyl(.28, .2, .22, 0x8a6a3a, 0, 0, 0, o); J.cyl(.24, .24, .06, 0xf2d27a, 0, .12, 0, o); }, -5.55, 1.42, -.6);
  J.box(.5, .06, 2.6, 0x3a2416, -5.72, 1.3, -.4, g); J.box(.5, .06, 2.6, 0x3a2416, -5.72, 2.1, -.4, g);
  mkItem('miso', o => { J.cyl(.18, .18, .24, 0xb07a3a, 0, 0, 0, o); J.cyl(.19, .19, .04, 0xc8341c, 0, .13, 0, o); }, -5.1, .5, 3.9);
  J.box(.9, .36, .7, 0x4c8fb0, -5.1, .18, 3.9, g, { collide: true, r: .4 });
  mkItem('corn', o => { const cc = J.cyl(.06, .05, .28, 0xf2c230, 0, 0, 0, o, { r: .5 }); cc.rotation.z = Math.PI / 2; }, 3.2, .12, 2.15);
  mkItem('nori', o => { J.box(.3, .02, .22, 0x13301e, 0, 0, 0, o); }, 1.7, .8, -1.75);
  mkItem('chashu', o => { J.box(.5, .05, .35, 0xc8a070, 0, 0, 0, o); J.cyl(.13, .13, .05, 0xa0583a, 0, .05, 0, o); }, 3.8, 1.14, -2.75);
  mkItem('naruto', o => { J.cyl(.2, .14, .12, 0xf6efe2, 0, 0, 0, o); J.cyl(.08, .08, .04, 0xff9ab0, 0, .07, 0, o); }, -1.65, 1.2, 4.75);
  // inventor clues
  const boxTex = J.signTex([['チキンラーメン', 34, '#fff', .3, 1], ['1958', 48, '#ffe08a', .62], ['安藤百福', 26, '#fff', .86, 1]], { bg: '#c8341c', w: 256, h: 256 });
  const nb = J.box(.34, .34, .12, 0xc8341c, 5.62, 2.3, -.9, g); J.plane(.33, .33, boxTex, 5.555, 2.3, -.9, -Math.PI / 2, g);
  J.box(.5, .06, 2.6, 0x3a2416, 5.72, 2.1, -.4, g);
  J.act(nb, 'افحص العلبة القديمة', () => c.modal('علبة نودلز قديمة', `<div class="clue-box"><div class="cb-pack"><span lang="ja">チキンラーメン</span><b>1958</b><span lang="ja">発明者 · 安藤百福</span></div><p>علبة «تشيكن رامن» الأصلية. على ظهرها: <span lang="ja">発明者</span> (المخترع) <span lang="ja">安藤百福</span>.</p></div>`), 2.4, { when: () => allIng() && !has('s0.inv') });
  const clipTex = J.signTex([['新聞 1958', 30, '#1d1714', .14, 1], ['النودلز الفورية', 34, '#1d1714', .4], ['安藤 = أندو', 40, '#c8341c', .7], ['…', 30, '#1d1714', .9]], { bg: '#efe6d2', w: 256, h: 320, border: '#3a2416' });
  const clip = J.plane(.75, .95, clipTex, -5.95, 1.9, 2.2, Math.PI / 2, g, { std: true });
  J.act(clip, 'اقرأ قصاصة الصحيفة', () => c.modal('قصاصة صحيفة — 1958', `<article class="clip"><h4>رجل أعمال من أوساكا يطرح «نودلز في دقيقتين»</h4><p>بعد عام كامل من التجارب في كوخ صغير خلف منزله في مدينة إيكيدا، طرح السيد <b lang="ja">安藤</b> (أندو) أول نودلز سريعة التحضير في العالم: تُسكب عليها المياه الساخنة وتصبح جاهزة.</p><p class="small">بخط الطباخ: «لهذا علّقناها هنا — لولاه ما ازدحمت آلة التذاكر».</p></article>`), 2.4, { when: () => allIng() && !has('s0.inv') });
  // finale bowl
  const bowl = new T.Group(); bowl.position.set(.8, 1.13, -2.45); bowl.visible = false; g.add(bowl);
  J.cyl(.32, .18, .22, 0xc8341c, 0, .1, 0, bowl, { seg: 24, r: .3 }); J.cyl(.3, .3, .02, 0xd9a050, 0, .2, 0, bowl, { seg: 24, r: .2 });
  J.cyl(.08, .08, .03, 0xf6efe2, .1, .22, .05, bowl); J.box(.12, .01, .16, 0x13301e, -.12, .22, 0, bowl); J.cyl(.06, .06, .03, 0xf0c419, .02, .22, -.12, bowl);
  const bowlSteam = J.steam(S, .8, 1.35, -2.45, 12, { h: 1, w: .45, op: .4 });
  S.update = (dt, t) => {
    rain(dt); noren(t); steams.forEach(f => f(dt, t)); bowlSteam(dt, t, bowl.visible); J.updPuffs(S, dt);
    flames.forEach((f, i) => f.scale.set(1, .8 + Math.sin(t * 23 + i * 2) * .12 + Math.random() * .1, 1)); fire.intensity = 5 + Math.random() * 2;
    paw.position.y = .38 + Math.sin(t * 3) * .05;
    const ch = chef.userData, s = Math.sin(t * (S.cooking ? 12 : 5.8));
    if (!S.talking) { ch.R.a.rotation.x = -.55 - s * .22; ch.R.el.rotation.x = -1.05 - s * .35; ch.L.a.rotation.x = -.5; ch.L.el.rotation.x = -1.1; if (s > .97 && !S.lastChop) J.audio.sfx('chop'); S.lastChop = s > .97; }
    else { ch.R.a.rotation.x = -.3; ch.R.el.rotation.x = -.4; ch.R.a.rotation.z = Math.sin(t * 4) * .2; }
    const ck = cook.userData; ck.R.a.rotation.x = -.9; ck.R.el.rotation.x = -.6; ck.R.a.rotation.z = Math.sin(t * 2.2) * .25; ck.L.a.rotation.x = -.3;
    S.rings.forEach((r, i) => { const k = 1 + Math.sin(t * 3 + i) * .07; r.scale.set(k, k, 1); });
  };

  function ticketMachine() {
    if (c.has('s0.ticket')) { c.toast('اشتُريت التذكرة الصحيحة بالفعل: 味噌野菜ラーメン'); return; }
    const btns = [...DISHES.map((d, i) => ({ k: d.k, i, col: d.c })), { k: 'ラムネ', i: 9, col: '#3a7ab0' }].sort((a, b) => a.k.length - b.k.length);
    const body = c.modal('آلة التذاكر — 食券機', `<p class="lead">الآلة تعرض الأسماء اليابانية فقط. اختر الطبق المطلوب.</p><div class="ticket-grid">${btns.map(b => `<button class="tk" data-i="${b.i}" style="--tk:${b.col}" lang="ja">${b.k}</button>`).join('')}</div>`);
    body.querySelectorAll('.tk').forEach(b => b.onclick = () => {
      J.audio.sfx('tap');
      if (+b.dataset.i === RIGHT) { c.close(); c.solve('s0.ticket', 'اشترى تذكرة 味噌野菜ラーメン (رامن الميسو بالخضار)'); J.sub('الطباخ تايشو', 'それだ！材料を集めてくれ！', 'هذي هي! الحين جيبوا مكوّنات هالطبق — القائمة تقول لكم وش فيه.', 4200); }
      else { b.classList.add('wrong'); c.pen('تذكرة خاطئة'); }
    });
  }
  function takeIng(key) {
    if (!c.has('s0.ticket')) { c.toast('اختاروا الطلب الصحيح من آلة التذاكر أولًا.'); return; }
    if (c.has('s0.ing.' + key)) return;
    if (NEED.includes(key)) { J.audio.sfx('pick'); c.solve('s0.ing.' + key, `وجد ${ING[key][1]} (${ING[key][0]})`); }
    else c.pen(`${ING[key][1]} ليس من مكوّنات الطبق`);
  }
  async function chefTalk() {
    const n = NEED.filter(k => c.has('s0.ing.' + k)).length;
    S.talking = true; setTimeout(() => S.talking = false, 3500);
    if (c.has('s0.inv')) return J.sub('الطباخ تايشو', 'ありがとう！', 'شكرًا لكم! استمتعوا بالرحلة.', 3000);
    if (!c.has('s0.ticket')) { S.talked = true; S.sync(S.E || {}); } 
    if (!c.has('s0.ticket')) return J.sub('الطباخ تايشو', 'いらっしゃいませ！特別な一杯を作るよ！', 'يا هلا! عندي زبون مميّز طلب طبقًا بلا لحم ولا سمك، وهو الأغلى بين الأطباق اللي تحقق هذا. شوفوا القائمة ورايّ، واشتروا التذكرة من الآلة عند الباب.', 7500);
    if (n < 4) return J.sub('الطباخ تايشو', '材料はまだかな？', `الطلب: رامن الميسو بالخضار (味噌野菜ラーメン). أحتاج مكوّناته الأربعة كما في القائمة ورايّ — معكم ${n} من 4، وانتبهوا من المكوّنات الزايدة.`, 7000);
    const opts = [['موموفوكو أندو', 1], ['أكيو موريتا', 0], ['ماساهيرو هارا', 0], ['شيغيتاكا كوريتا', 0]];
    J.sub('الطباخ تايشو', '最後の質問だ！', 'المكوّنات كاملة! قبل أن أطبخ: سؤال أخير.', 3000);
    c.ask('سؤال الطباخ', 'هذا المطعم يدين لرجل اخترع النودلز سريعة التحضير عام 1958. من هو؟ (ابحثوا في المطعم إن لم تعرفوا)', opts.map(([t, ok]) => ({ t, fn: () => { if (ok) { c.solve('s0.inv', 'عرف المخترع: موموفوكو أندو'); return true; } c.pen('إجابة خاطئة'); return false; } })));
  }
  S.sync = (E) => { S.E = E;
    Object.keys(items).forEach(k => { items[k].visible = !E['s0.ing.' + k]; });
    glows.forEach(gw => gw.visible = !!E['s0.ticket']);
    const m = S.talked || E['s0.ticket'], all = NEED.every(k => E['s0.ing.' + k]);
    S.ringTm.visible = m && !E['s0.ticket']; S.ringChef.visible = !E['s0.inv'] && (!m || all);
  };
  S.objective = (E) => !(S.talked || E['s0.ticket']) ? 'امشوا إلى الطباخ عند الكاونتر وكلّموه.' : !E['s0.ticket'] ? 'اقرؤوا القائمة خلف الطباخ، ثم اشتروا التذكرة الصحيحة من الآلة عند الباب.' : NEED.filter(k => E['s0.ing.' + k]).length < 4 ? `اجمعوا مكوّنات الطبق (${NEED.filter(k => E['s0.ing.' + k]).length}/4) — احذروا المكوّنات الزائدة.` : 'ارجعوا إلى الطباخ وجاوبوا سؤاله.';
  S.finale = async () => {
    J.player.lock = 1; S.cooking = true; c.closeAll(); J.releaseInput();
    await J.lookAtPoint(.8, 1.3, -2.6, 1);
    J.sub('الطباخ تايشو', 'はい、お待ち！', 'تفضّلوا… رامن خاص لكم!', 3000);
    for (let i = 0; i < 6; i++) { J.audio.sfx('chop'); await wait(150); }
    J.puff(S, .8, 1.3, -2.45, 18); bowl.visible = true; S.cooking = false; J.audio.sfx('ok');
    await wait(1800); J.player.lock = 0;
  };
  S.fact = 'في 1958 طرح موموفوكو أندو «تشيكن رامن»، أول نودلز سريعة التحضير، بعد عام من التجارب في كوخ خلف منزله.';
  return S;
};

/* =========================================================
   STAGE 2 — Shinkansen: platform routing case, then the train & Kitsune's case
   ========================================================= */
const MAP = {
  nodes: { S: [60, 200, 'المستودع'], A: [210, 90], B: [210, 200], C: [210, 315], D: [420, 70], E: [420, 185], F: [420, 300], 1: [640, 40], 2: [640, 110], 3: [640, 190], 4: [640, 270], 5: [640, 345] },
  edges: [['S', 'A'], ['S', 'B'], ['S', 'C'], ['A', 'D'], ['A', 'E'], ['B', 'E'], ['B', 'F'], ['C', 'F'], ['D', '1'], ['D', '2'], ['E', '2'], ['E', '3'], ['F', '3'], ['F', '4'], ['F', '5']],
};
J.REPORTS = [
  '🔧 تقرير 1: المخرج A مغلق للصيانة الليلية.',
  '⚡ تقرير 2: المحوّل المتصل بالمخرجَين A و B معطّل.',
  '🚧 تقرير 3: الأرصفة ذات الأرقام الفردية مخصّصة لقطارات الوصول فقط.',
  '📡 تقرير 4: حسّاس المخرج الذي لا يقود إلا إلى محوّل واحد يرسل إشارات خاطئة — لا تستخدموه.',
];
J.reportsText = () => `📢 مركز التحكم — محطة شين أوساكا\nخلل في نظام توجيه قطار الشينكانسن\n\n${J.REPORTS.join('\n')}\n\nناقشوا التقارير معًا، ثم حدّد كل فريق المسار الآمن على لوحة التوجيه في الرصيف (مخرج ← محوّل ← رصيف).\n⚠️ شاركوا طريقة التفكير، لا الإجابة الكاملة.`;
const linked = (a, b) => MAP.edges.some(e => (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a));
const OX = 40; // the car interior is built beside the platform

J.buildTrain = () => {
  const S = J.mkStage(1, { bounds: [-4, 4.2, -15, 15], spawn: [0, 11, 0, 0], sky: 0x0e1424, fog: [0x0e1424, 22, 70], exposure: .95, bloom: [.32, .93], warm: .02 });
  const g = S.group, c = C();
  const has = id => !!(S.E && S.E[id]);
  g.add(new T.HemisphereLight(0xdfe8ff, 0x2a2a35, .8));
  [-9, 0, 9].forEach(z => J.light(S, 0xfff4e0, 10, 14, 0, 4, z));
  /* ---------------- platform ---------------- */
  J.floor(S, 9, 32, J.tex(256, 256, (q, w, h) => { q.fillStyle = '#c9c4ba'; q.fillRect(0, 0, w, h); q.strokeStyle = '#aaa398'; q.lineWidth = 3; for (let i = 0; i <= 4; i++) { q.beginPath(); q.moveTo(i * 64, 0); q.lineTo(i * 64, h); q.stroke(); q.beginPath(); q.moveTo(0, i * 64); q.lineTo(w, i * 64); q.stroke(); } }), [2, 7], 0, 0, { r: .5 });
  J.box(.5, .02, 32, 0xf0c419, 3.75, .011, 0, g, { r: .5 });
  J.box(9, 1.2, 32, 0x55524c, 0, -.62, 0, g);
  const tr = J.mesh(new T.PlaneGeometry(5, 70), J.mat(0x3a3630), 6.3, -1.1, 0, g); tr.rotation.x = -Math.PI / 2;
  [5.6, 7].forEach(x => J.box(.1, .12, 70, 0x9a9a9a, x, -1, 0, g, { m: .8 }));
  J.box(12, .25, 34, 0x2a2e38, 2, 4.6, 0, g);
  for (let z = -13; z <= 13; z += 6.5) { J.box(.35, 4.6, .35, 0x8c94a3, -1.8, 2.3, z, g, { collide: true, m: .5 }); J.box(4, .08, .3, 0xfff6e0, 1, 4.45, z, g, { basic: true }); }
  J.box(.3, 4.6, 32, 0x2f3646, -4.15, 2.3, 0, g);
  J.plane(3.6, 1.8, J.signTex([['新幹線', 90, '#fff', .38, 1], ['SHINKANSEN · 1964', 34, '#9fd0ff', .76]], { bg: '#1a3a6a', w: 512, h: 256 }), -3.98, 2.3, -5, Math.PI / 2, g, { glow: true });
  J.plane(2.4, 1.2, J.signTex([['新大阪', 70, '#1d1714', .4, 1], ['شين أوساكا', 40, '#c8341c', .78]], { bg: '#f6efe2', w: 512, h: 256 }), -3.98, 2.4, 6, Math.PI / 2, g, { std: true });
  [-9, 6].forEach(z => { J.box(.6, .1, 2, 0x7a5534, -3.2, .45, z, g, { collide: true }); J.box(.1, .5, 2, 0x7a5534, -3.5, .75, z, g); });
  // train exterior — Shinkansen N700 style: rounded white body, blue stripe, small windows, long duck-bill nose, one plug door at z = 0
  const tx = new T.Group(); tx.position.set(6.3, -.95, 0); g.add(tx);
  const white = J.mat(0xf6f7f8, { r: .22, m: .15, env: 1 });
  const prof = new T.Shape(); prof.moveTo(-1.6, .35); prof.lineTo(1.6, .35); prof.lineTo(1.6, 2.4); prof.quadraticCurveTo(1.6, 3.45, .5, 3.5); prof.lineTo(-.5, 3.5); prof.quadraticCurveTo(-1.6, 3.45, -1.6, 2.4); prof.closePath();
  const LEN = 30, body = J.mesh(new T.ExtrudeGeometry(prof, { depth: LEN, bevelEnabled: false, curveSegments: 10 }), white, 0, 0, LEN / 2 - 3, tx); body.rotation.y = Math.PI;
  J.box(3.0, .38, LEN, 0x2a2e36, 0, .2, -3, tx, { r: .8 }); // under-skirt
  const side = J.tex(2048, 256, (q, w, h) => {
    q.clearRect(0, 0, w, h); const px = w / LEN, dz = (zz) => (zz + LEN / 2 - 3) * px; // plane spans z -18..12
    q.fillStyle = '#1b4fa8'; q.fillRect(0, h * .74, w, h * .1); q.fillRect(0, h * .9, w, h * .03);
    for (let zz = -16.5; zz <= 11; zz += 1.05) { if (Math.abs(zz) < 1.1) continue; const x = dz(zz); q.fillStyle = '#1a2330'; J.roundRect(q, x - 18, h * .3, 36, h * .3, 8); q.fill(); q.fillStyle = 'rgba(160,190,220,.35)'; q.fillRect(x - 14, h * .32, 10, h * .25); }
    q.fillStyle = '#1b4fa8'; q.font = '900 34px Arial'; q.textAlign = 'center'; q.fillText('JR', dz(-6), h * .2); q.fillStyle = '#c8cdd4'; q.font = '700 26px Arial'; q.fillText('N700', dz(5), h * .2);
    q.strokeStyle = '#9aa1ab'; q.lineWidth = 3; q.strokeRect(dz(-.55), h * .02, .95 * px, h * .96);
  });
  J.plane(LEN, 2.2, side, -1.605, 1.45, -3, -Math.PI / 2, tx, { transparent: true, std: true, r: .3 });
  J.plane(LEN, 2.2, side, 1.605, 1.45, -3, Math.PI / 2, tx, { transparent: true, std: true, r: .3 });
  const nose = J.mesh(new T.SphereGeometry(1, 40, 24), white, 0, 1.35, -18, tx); nose.scale.set(1.6, 1.55, 8.5);
  const cab = J.mesh(new T.SphereGeometry(1, 24, 12), J.mat(0x111722, { r: .1, m: .6, env: 1.4 }), 0, 2.35, -21.2, tx); cab.scale.set(.75, .32, 2.2);
  J.mesh(new T.SphereGeometry(1, 24, 12), J.mat(0x1b4fa8, { r: .3 }), 0, .95, -18.2, tx).scale.set(1.62, .14, 8.4);
  const doorT = J.tex(128, 256, q => { q.fillStyle = '#e9ecef'; q.fillRect(0, 0, 128, 256); q.fillStyle = '#1a2330'; J.roundRect(q, 34, 30, 60, 70, 10); q.fill(); q.strokeStyle = '#9aa1ab'; q.lineWidth = 4; q.strokeRect(2, 2, 124, 252); q.fillStyle = '#1b4fa8'; q.fillRect(0, 168, 128, 22); });
  const doors = [J.plane(.95, 1.95, doorT, -1.63, 1.4, 0, -Math.PI / 2, tx, { std: true, r: .3 })];
  J.box(.02, 1.95, .95, 0x0c1018, -1.615, 1.4, 0, tx, { basic: true }); // dark doorway behind
  // departure board
  const brd = J.tex(1024, 256, (q, w, h, open) => {
    q.fillStyle = '#0b0d12'; q.fillRect(0, 0, w, h); q.textBaseline = 'middle';
    q.fillStyle = '#ffb000'; q.font = J.jp(64); q.textAlign = 'left'; q.fillText('のぞみ 7', 30, 70); q.fillStyle = '#fff'; q.fillText('7:42', 330, 70);
    q.textAlign = 'right'; q.fillStyle = open ? '#5dffa0' : '#ff5a4a'; q.font = J.jp(60); q.fillText(open ? '4 番線 · 乗車できます' : '経路エラー', w - 30, 70);
    q.font = J.font(40, 800); q.direction = 'rtl'; q.fillStyle = open ? '#5dffa0' : '#ffb000';
    q.fillText(open ? 'المسار الآمن معتمد — تفضّلوا بالركوب' : 'خلل في نظام التوجيه — الرحلة متأخرة', w - 30, 180);
  });
  J.plane(5, 1.25, brd, .5, 3.6, -2, 0, g, { glow: true }); J.box(5.1, 1.35, .1, 0x111111, .5, 3.6, -2.06, g);
  // station staff
  const staff = J.person({ top: 0x23305a, bottom: 0x1d2440, cap: 0x23305a, hair: 0x1a1410 });
  staff.position.set(-2.6, 0, 3.6); staff.rotation.y = .6; g.add(staff);
  J.act(staff, 'تحدّث إلى موظف المحطة 駅員', () => staffTalk(), 2.4, { when: () => !S.inCar });
  // control panel (配線盤)
  const kiosk = new T.Group(); kiosk.position.set(-3.1, 0, -.8); kiosk.rotation.y = Math.PI / 2; g.add(kiosk);
  J.box(1.6, 1.0, .6, 0x3a4256, 0, .5, 0, kiosk, { m: .4, r: .4 });
  const kp = J.plane(1.4, .85, J.signTex([['配線盤', 46, '#9fd0ff', .35, 1], ['لوحة التوجيه', 34, '#fff', .72]], { bg: '#0c1a30', w: 256, h: 160 }), 0, 1.37, -.05, 0, kiosk, { glow: true }); kp.rotation.x = -.3;
  J.collider(-3.1, -.8, .7, 1.7);
  J.act(kiosk, 'افتح لوحة التوجيه 配線盤', () => openMap(), 2.4, { when: () => S.talked && !has('s1.route') });
  const doorAct = J.box(.3, 2, 1.8, 0, 4.3, 1, 0, g, { basic: true, transparent: true, opacity: 0 });
  J.act(doorAct, 'اركبوا القطار 🚄', () => board(), 2.2, { when: () => has('s1.route') && !S.inCar });
  S.ringStaff = J.ring(S, -1.9, 4.2); S.ringK = J.ring(S, -2.2, -.8); S.ringDoor = J.ring(S, 3.4, 0);

  /* ---------------- car interior (x = OX) ---------------- */
  const car = new T.Group(); car.position.x = OX; g.add(car);
  const carLights = [-9, 0, 9].map(z => J.light(S, 0xfff4e6, 5, 12, OX, 2.0, z));
  const carpet = J.tex(256, 256, (q, w, h) => { q.fillStyle = '#3c4a5e'; q.fillRect(0, 0, w, h); for (let i = 0; i < 1400; i++) { q.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '0,0,0'},${Math.random() * .06})`; q.fillRect(Math.random() * w, Math.random() * h, 2, 2); } q.strokeStyle = 'rgba(200,170,90,.25)'; q.lineWidth = 2; for (let x = 16; x < w; x += 32) { q.beginPath(); q.moveTo(x, 0); q.lineTo(x, h); q.stroke(); } });
  carpet.wrapS = carpet.wrapT = T.RepeatWrapping; carpet.repeat.set(2, 16);
  J.mesh(new T.PlaneGeometry(3.4, 29), J.mat(0xffffff, { map: carpet, r: .95 }), 0, .001, 0, car).rotation.x = -Math.PI / 2;
  const ceil = J.mesh(new T.CylinderGeometry(1.75, 1.75, 29, 32, 1, true, -Math.PI * .42, Math.PI * .84), J.mat(0xeceef0, { r: .6, side: T.BackSide }), 0, 1.55, 0, car); ceil.rotation.x = Math.PI / 2; ceil.rotation.y = Math.PI;
  const strips = [-.62, .62].map(x => J.box(.08, .03, 27, 0xfff1dc, x, 3.05, 0, car, { basic: true, toneMapped: true }));
  [-1.32, 1.32].forEach(x => { J.box(.42, .025, 26, 0xc9d2dc, x, 2.1, -1, car, { m: .3, r: .1, transparent: true, opacity: .55, env: 1.2 }); J.box(.03, .14, 26, 0x9aa3ad, x + (x < 0 ? .2 : -.2), 2.04, -1, car, { m: .8, r: .3 }); });
  const pano = J.tex(2048, 256, (q, w, h) => {
    const gr = q.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f2a882'); gr.addColorStop(.55, '#f6d2b0'); gr.addColorStop(1, '#8fa874'); q.fillStyle = gr; q.fillRect(0, 0, w, h);
    q.fillStyle = '#8a92b8'; q.beginPath(); q.moveTo(900, 150); q.lineTo(1120, 40); q.lineTo(1340, 150); q.fill(); q.fillStyle = '#f6efe2'; q.beginPath(); q.moveTo(1060, 70); q.lineTo(1120, 40); q.lineTo(1180, 70); q.lineTo(1150, 80); q.lineTo(1120, 72); q.lineTo(1090, 82); q.fill();
    q.fillStyle = '#6a8a5a'; for (let x = 0; x < w; x += 140) { q.beginPath(); q.ellipse(x, 175, 120, 40, 0, 0, 7); q.fill(); }
    for (let i = 0; i < 40; i++) { const x = (i * 211) % w; q.fillStyle = ['#e8e0d0', '#c8b8a0', '#a85a3a'][i % 3]; q.fillRect(x, 160, 34, 30); q.fillStyle = '#5a3a2a'; q.beginPath(); q.moveTo(x - 4, 160); q.lineTo(x + 17, 146); q.lineTo(x + 38, 160); q.fill(); }
    q.fillStyle = '#3a3a3a'; for (let x = 30; x < w; x += 256) q.fillRect(x, 60, 5, 196);
  });
  pano.wrapS = T.RepeatWrapping; pano.repeat.set(3, 1);
  [[-1.69, Math.PI / 2], [1.69, -Math.PI / 2]].forEach(([x, r]) => {
    J.mesh(new T.PlaneGeometry(26, .85), new T.MeshBasicMaterial({ map: pano, color: 0xcccccc }), x, 1.45, -1, car).rotation.y = r;
    J.box(.06, 1.02, 26, 0xe6dccb, x * 1.005, .48, -1, car, { r: .7 }); J.box(.06, .6, 26, 0xeef0f2, x * 1.005, 2.15, -1, car, { r: .6 });
    for (let z = -13; z <= 12; z += 1.65) { J.box(.08, .92, .16, 0xd5d9de, x * .985, 1.45, z, car, { r: .4 }); J.box(.03, .3, 1.45, 0xe8dcc0, x * .99, 1.74, z + .82, car, { r: .9 }); }
    J.box(.14, .05, 26, 0xcfd5db, x * .96, .98, -1, car, { r: .5 });
  });
  const seatM = J.mat(0x2c58a0, { r: .9 }), seatHead = J.mat(0xf3efe6, { r: .9 }), arm = J.mat(0x8a929c, { r: .5, m: .3 }), legM = J.mat(0x5a6068, { m: .7, r: .3 });
  for (let z = -10.5; z <= 8.5; z += 1.15) [[-1.15, 2], [1.0, 3]].forEach(([cx, n]) => {
    const sw = .46, w = n * sw, row = new T.Group(); row.position.set(cx, 0, z); car.add(row);
    for (let k = 0; k < n; k++) { const x = -w / 2 + sw / 2 + k * sw;
      const cush = J.mesh(new T.CapsuleGeometry(.2, .1, 4, 10), seatM, x, .48, -.02, row); cush.rotation.x = Math.PI / 2; cush.scale.set(1.05, 1.15, .45);
      const back = J.box(sw - .04, .72, .12, 0, x, .92, .24, row, { mat: seatM }); back.rotation.x = -.12;
      J.box(sw - .1, .2, .03, 0, x, 1.2, .2, row, { mat: seatHead }).rotation.x = -.12; }
    [-w / 2, w / 2].forEach(x => J.box(.05, .08, .42, 0, x, .66, .02, row, { mat: arm }));
    J.box(w - .1, .32, .04, 0, 0, .18, .05, row, { mat: legM });
  });
  [[-14.3, 0], [14.3, Math.PI]].forEach(([z]) => { const sgn = z < 0 ? 1 : -1; J.box(3.4, 3.2, .1, 0xdfe3e8, 0, 1.6, z, car, { r: .5 }); J.box(1.0, 2.15, .04, 0x8fa8c0, 0, 1.07, z + sgn * .06, car, { transparent: true, opacity: .4, m: .3, r: .05, env: 1.2 }); J.box(1.1, .05, .06, 0x8a929c, 0, 2.17, z + sgn * .07, car, { m: .7 }); });
  const led = J.tex(1024, 64, (q, w, h, solved) => { q.fillStyle = '#060606'; q.fillRect(0, 0, w, h); q.font = J.font(40, 800); q.textBaseline = 'middle'; q.fillStyle = solved ? '#5dff8a' : '#ffb000'; q.fillText(solved ? 'つぎは 渋谷  ✦  المحطة القادمة: شيبويا  ✦  ご乗車ありがとうございます' : 'のぞみ 7号 · 新大阪 → 東京  ✦  نوزومي 7 · من أوساكا إلى طوكيو  ✦  車内販売 · 駅弁', 20, h / 2 + 2, w); });
  led.wrapS = T.RepeatWrapping; J.plane(2.6, .16, led, 0, 2.18, -14.22, 0, car, { glow: true });
  const carCols = [[OX - 1.65, OX - .65, -11.3, 9.3], [OX + .32, OX + 1.7, -11.3, 9.3]];
  // passengers (sitting): salaryman, grandma, student
  const sit = (p, x, z) => { p.position.set(OX + x, -.32, z - .05); p.rotation.y = Math.PI; p.userData.legs.forEach(l => l.rotation.x = -1.45); car.parent && g.add(p); return p; };
  const salary = sit(J.person({ top: 0x2a2e38, bottom: 0x22252c, hair: 0x1a1410 }), -1.15, 5.95);
  J.box(.3, .06, .02, 0x111111, OX - 1.15, 1.42, 5.75, g); // eye mask
  const granny = sit(J.person({ top: 0x8a5a7a, bottom: 0x4a3a40, hair: 0xb8b8b8 }), 1.2, -.95);
  const student = sit(J.person({ top: 0x1d2440, bottom: 0x1d2440, hair: 0x1a1410 }), -1.15, -7.85);
  J.box(.25, .02, .32, 0xf6efe2, OX - .95, .72, -7.6, g); // student's notebook
  const PAX = [
    [salary, 'الموظف تاناكا', 'ずっと寝てたよ…', 'كنت نايم من طوكيو… ما شفت أي شيء. قناع النوم على عيوني من أول الرحلة.'],
    [granny, 'الجدة ساتو', '私のお弁当は京都で買ったのよ。', 'معي بنتو خاص فيني، اشتريته من محطة كيوتو. ما أخذت شيء من أحد يا ولدي.'],
    [student, 'الطالب كين', '何も食べてないよ！', 'أنا؟ ما أكلت أي شيء! كنت أذاكر طول الرحلة.'],
  ];
  PAX.forEach(([p, name, ja, ar]) => { J.act(p, `تحدّث إلى ${name}`, () => { J.sub(name, ja, ar, 6000); }, 2.4, { when: () => S.met }); });
  // clues
  const lidT = J.tex(128, 128, q => { q.fillStyle = '#7a2a1a'; q.fillRect(0, 0, 128, 128); q.fillStyle = '#f6efe2'; q.font = J.jp(54); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('京都', 64, 64); });
  const lid = J.plane(.3, .3, lidT, OX + 1.05, .7, -.75, 0, g, { std: true }); lid.rotation.x = -Math.PI / 2;
  J.act(lid, 'افحص علبة البنتو عند الجدة', () => { clue('k'); c.modal('غطاء بنتو الجدة', `<div class="clue-box"><div class="cb-pack" style="background:#7a2a1a"><b lang="ja">京都</b><span>كيوتو · بنتو المحطة</span></div><p>الغطاء مكتوب عليه <span lang="ja">京都</span> (كيوتو)، والبنتو فيه بقايا أكلها. كلام الجدة صحيح.</p></div>`); }, 2.2, { when: () => S.met });
  const wrT = J.tex(128, 96, q => { q.fillStyle = '#f6efe2'; q.fillRect(0, 0, 128, 96); q.fillStyle = '#c8341c'; q.fillRect(0, 0, 128, 26); q.fillStyle = '#1d1714'; q.font = J.jp(40); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('大阪', 64, 60); });
  const wrap = J.plane(.26, .2, wrT, OX - .78, .03, -7.35, 0, g, { std: true }); wrap.rotation.x = -Math.PI / 2; wrap.rotation.z = .5;
  J.act(wrap, 'افحص الورقة تحت المقعد', () => { clue('w'); c.modal('ورقة تحت مقعد الطالب', `<div class="clue-box"><div class="cb-pack"><b lang="ja">大阪</b><span>ملصق بنتو محطة أوساكا · وحبّات رز</span></div><p>غلاف بنتو عليه ملصق <span lang="ja">大阪</span> (أوساكا) ومعه حبّات رز… تحت مقعد الطالب كين.</p></div>`); }, 2.2, { when: () => S.met, fov: .9 });
  function clue(k) { if (!has('s1.clue.' + k)) { J.audio.sfx('pick'); c.solve('s1.clue.' + k, k === 'w' ? 'وجد غلاف بنتو أوساكا تحت مقعد الطالب' : 'فحص بنتو الجدة: من كيوتو'); } }
  // detective Kitsune — appears suddenly inside the car
  const det = J.person({ top: 0x1c1c20, bottom: 0x111114, coat: 0x141418, hat: 'fedora', hair: 0x15110e }); det.traverse(n => { if (n.material && n.material.color && n.material.color.getHex() === 0x2a2a30) n.material.color.setHex(0x0e0e10); });
  det.position.set(OX, 0, -2.6); det.visible = false; g.add(det);
  const lens = J.sphere(.06, 0xffffff, .3, 1.1, .25, det, { basic: true });
  J.act(det, 'تحدّث إلى المحقق كيتسونه', () => kitTalk(), 2.4, { when: () => S.met && !J.player.lock });

  S.speed = 0; S.t0 = performance.now();
  S.update = (dt, t) => {
    pano.offset.x += dt * S.speed; led.offset.x = (t * .08) % 1; J.updPuffs(S, dt);
    if (S.inCar && S.speed < .12 && !S.finaleRun) S.speed = Math.min(.12, S.speed + dt * .03);
    doors.forEach(d => { const open = has('s1.route'), tz = open ? 1.02 : 0, tx2 = open ? -1.7 : -1.63; d.position.z += (tz - d.position.z) * Math.min(1, dt * 2.5); d.position.x += (tx2 - d.position.x) * Math.min(1, dt * 4); });
    if (det.visible) { const u = det.userData; det.rotation.y = Math.sin(t * .7) * .2; lens.visible = S.flash > 0; }
    if (S.flash > 0) S.flash -= dt;
    if (S.flicker > 0) { S.flicker -= dt; const on = Math.random() > .45; carLights.forEach(l => l.intensity = on ? 7 : .3); strips.forEach(s => s.visible = on); if (S.flicker <= 0) { carLights.forEach(l => l.intensity = 7); strips.forEach(s => s.visible = true); } }
    if (!S.inCar && has('s1.route') && J.player.x > 3.5 && Math.abs(J.player.z) < 1.3 && !J.player.lock) board();
    if (S.inCar && !S.met && !S.appearing && J.player.z < 6.5 && !J.player.lock) kitsune();
    S.rings.forEach((r, i) => { const k = 1 + Math.sin(t * 3 + i) * .07; r.scale.set(k, k, 1); });
  };
  const subs = async (lines) => { for (const [n, ja, ar, ms] of lines) { J.sub(n, ja, ar, ms + 400); await wait(ms); } };
  function staffTalk() {
    S.talked = true; S.sync(S.E || {});
    const late = performance.now() - S.t0 > 240000;
    if (has('s1.route')) return J.sub('موظف المحطة', 'ご乗車ください！', 'المسار آمن! تفضّلوا اركبوا القطار من الباب المفتوح.', 4000);
    c.ask('موظف المحطة 駅員', 'عطل في نظام توجيه القطارات! مركز التحكم نشر تقارير الأعطال في قروب النادي العام على واتساب 📱. ناقشوها مع الفرق الأخرى، ثم حدّدوا المسار الآمن على لوحة التوجيه هنا على الرصيف — وبعدها نفتح الأبواب.', [{ t: 'حسنًا' }, ...(late ? [{ t: 'لم تصلنا التقارير — اعرضها', fn: () => { setTimeout(() => c.modal('تقارير الأعطال', `<ol class="reports">${J.REPORTS.map(r => `<li>${r}</li>`).join('')}</ol><p class="hint">نسخة احتياطية لمن لم تصله رسالة القروب.</p>`), 50); return true; } }] : [])]);
    J.audio.speak('緊急事態です！', '', 'موظف المحطة');
  }
  async function board() {
    if (S.inCar || S.boarding) return; S.boarding = true; J.player.lock = 1; J.releaseInput();
    J.ui.fade(); await wait(420);
    S.inCar = true; S.bounds = [OX - 1.65, OX + 1.65, -14.2, 14]; S.colliders = carCols;
    Object.assign(J.player, { x: OX, z: 12.4, yaw: 0, pitch: 0 }); S.sync(S.E || {});
    J.player.lock = 0; S.boarding = false;
    J.sub('إعلان القطار', 'まもなく発車します。', 'القطار ينطلق… خذوا راحتكم في العربة.', 3200);
  }
  async function kitsune() {
    S.appearing = true; J.player.lock = 1; J.releaseInput();
    S.flicker = 1.4; J.audio.sfx('sting'); J.audio.music('kitsune');
    await wait(1300);
    const dz = Math.max(-10, J.player.z - 3.2); det.position.set(OX, 0, dz); S.detZ = dz;
    await J.lookAtPoint(OX, 1.6, dz, .4);
    det.visible = true; J.puff(S, OX, 1, dz, 30); S.flash = 1.2; J.shake(.6);
    J.ui.flash(); J.ui.speedLines(true);
    J.sub('المحقق كيتسونه', '証拠は、嘘をつかない！', 'الدليل… ما يكذب أبدًا!', 2400);
    await wait(2200); J.ui.speedLines(false);
    S.met = true; S.sync(S.E || {}); J.player.lock = 0;
    await subs([
      ['المحقق كيتسونه', '私は探偵キツネ。', 'أنا المحقق كيتسونه… ووصلتوا في الوقت المناسب.', 3200],
      ['المحقق كيتسونه', '駅弁が消えた！', 'اشتريت إيكيبين من محطة أوساكا — عليه ملصق 大阪 — ونزلته هنا… والحين اختفى!', 5200],
      ['المحقق كيتسونه', '犯人はこの中にいる。', 'واحد من الركاب الثلاثة أخذه. اسمعوا أقوالهم وافحصوا العربة، ثم تعالوا قولوا لي مين.', 6000],
    ]);
  }
  function kitTalk() {
    if (has('s1.case')) return J.sub('المحقق كيتسونه', 'ありがとう！', 'القضية انحلّت! شكرًا يا محققين.', 3000);
    const n = ['w', 'k'].filter(k => has('s1.clue.' + k)).length;
    if (n < 2) return J.sub('المحقق كيتسونه', 'もっと証拠を！', `نحتاج أدلة أكثر — معكم ${n} من 2. افحصوا المقاعد والطاولات، واسمعوا الركاب.`, 4500);
    c.ask('المحقق كيتسونه 🦊', 'جمعتوا الأدلة. مين أخذ الإيكيبين حقي؟', [['الموظف تاناكا', 0], ['الجدة ساتو', 0], ['الطالب كين', 1]].map(([t, ok]) => ({ t, fn: () => { if (ok) { c.solve('s1.case', 'كشف من أخذ البنتو: الطالب كين'); return true; } c.pen('اتهام خاطئ'); return false; } })));
  }
  function openMap() {
    if (has('s1.route')) { c.toast('المسار معتمد: B ← F ← 4'); return; }
    const W = 700, H = 390, sel = [];
    const body = c.modal('لوحة التوجيه — 配線盤', `<p class="lead">اضغط مخرجًا ثم محوّلًا ثم رصيفًا. التقارير في قروب واتساب.</p><div class="map-wrap"><svg viewBox="0 0 ${W} ${H}" class="rmap" role="img" aria-label="خريطة خطوط القطار"></svg></div><div class="route-bar"><div class="route-sel"></div><button class="btn ghost" data-r>مسح</button><button class="btn" data-go disabled>اعتماد المسار</button></div>`, { wide: true });
    const svg = body.querySelector('svg'), selEl = body.querySelector('.route-sel'), go = body.querySelector('[data-go]');
    const kind = k => k === 'S' ? 'depot' : /[ABC]/.test(k) ? 'exit' : /[DEF]/.test(k) ? 'jn' : 'pf';
    const draw = (anim) => {
      const route = ['S', ...sel];
      const onRoute = (a, b) => route.some((k, i) => i && ((route[i - 1] === a && k === b) || (route[i - 1] === b && k === a)));
      let s = `<rect x="0" y="0" width="${W}" height="${H}" rx="14" fill="#122236"/>`;
      for (let x = 20; x < W; x += 40) s += `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="#172b44"/>`;
      MAP.edges.forEach(([a, b]) => { const [x1, y1] = MAP.nodes[a], [x2, y2] = MAP.nodes[b]; const mx = (x1 + x2) / 2; s += `<path d="M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}" fill="none" stroke="${onRoute(a, b) ? '#ffd23f' : '#5a7a9c'}" stroke-width="${onRoute(a, b) ? 7 : 4}" stroke-linecap="round"/>`; });
      Object.entries(MAP.nodes).forEach(([k, [x, y, lbl]]) => {
        const kd = kind(k), on = route.includes(k);
        if (kd === 'depot') s += `<rect x="${x - 46}" y="${y - 30}" width="92" height="60" rx="10" fill="#23305a" stroke="#cda75c" stroke-width="2"/><text x="${x}" y="${y - 4}" class="t" fill="#fff">車庫</text><text x="${x}" y="${y + 18}" class="ts" fill="#e9c78a">${lbl}</text>`;
        else if (kd === 'pf') s += `<g data-k="${k}" class="hit"><rect x="${x - 4}" y="${y - 20}" width="56" height="40" rx="8" fill="${on ? '#ffd23f' : '#1d3554'}" stroke="#cda75c" stroke-width="2"/><text x="${x + 24}" y="${y + 1}" class="t" fill="${on ? '#16120f' : '#fff'}">${k}</text></g>`;
        else s += `<g data-k="${k}" class="hit"><circle cx="${x}" cy="${y}" r="24" fill="${on ? '#ffd23f' : kd === 'jn' ? '#c8341c' : '#2f6fb3'}" stroke="#fff" stroke-width="3"/><text x="${x}" y="${y + 1}" class="t" fill="${on ? '#16120f' : '#fff'}">${k}</text></g>`;
      });
      s += `<text x="210" y="${H - 14}" class="ts" fill="#9fd0ff">المخارج</text><text x="420" y="${H - 14}" class="ts" fill="#ff9a8a">المحوّلات</text><text x="664" y="${H - 14}" class="ts" fill="#e9c78a">الأرصفة</text>`;
      if (anim) s += `<circle r="10" fill="#fff" stroke="#c8341c" stroke-width="4"><animateMotion dur="1.6s" fill="freeze" path="${route.map((k, i) => (i ? 'L' : 'M') + MAP.nodes[k][0] + ' ' + MAP.nodes[k][1]).join(' ')}"/></circle>`;
      svg.innerHTML = s; selEl.textContent = sel.length ? 'المسار: ' + sel.join(' ← ') : 'لم تختر بعد'; go.disabled = sel.length !== 3;
      svg.querySelectorAll('.hit').forEach(n => n.onclick = () => pickN(n.dataset.k));
    };
    const pickN = (k) => {
      J.audio.sfx('tap'); const need = ['exit', 'jn', 'pf'][sel.length]; if (!need) return;
      if (kind(k) !== need) { c.toast(['اختر مخرجًا أولًا (A أو B أو C).', 'اختر محوّلًا (D أو E أو F).', 'اختر رصيفًا (1–5).'][sel.length]); return; }
      const prev = sel.length ? sel[sel.length - 1] : 'S';
      if (!linked(prev, k)) { c.toast(`${k} غير متصل بـ ${prev === 'S' ? 'المستودع' : prev} على الخريطة.`); return; }
      sel.push(k); draw();
    };
    body.querySelector('[data-r]').onclick = () => { sel.length = 0; draw(); };
    go.onclick = () => { go.disabled = true; draw(true); setTimeout(() => { if (sel.join('') === 'BF4') { c.close(); c.solve('s1.route', 'حدّد المسار الآمن: B ← F ← 4'); J.audio.sfx('chime'); J.sub('إعلان المحطة', '4番線に、のぞみ7号が到着します。', 'المسار آمن! أبواب القطار انفتحت — تفضّلوا بالركوب.', 4200); } else { c.pen('مسار غير آمن'); svg.classList.add('fail'); setTimeout(() => { svg.classList.remove('fail'); sel.length = 0; draw(); }, 900); } }, 1700); };
    draw();
  }
  S.sync = (E) => {
    S.E = E; J.redraw(brd, !!E['s1.route']); J.redraw(led, !!E['s1.case']);
    S.ringStaff.visible = !S.talked && !S.inCar; S.ringK.visible = !!S.talked && !E['s1.route'] && !S.inCar; S.ringDoor.visible = !!E['s1.route'] && !S.inCar;
  };
  S.objective = (E) => {
    if (!S.inCar) return !S.talked && !E['s1.route'] ? 'تحدّثوا إلى موظف المحطة على الرصيف.' : !E['s1.route'] ? 'ناقشوا تقارير قروب واتساب مع الفرق، ثم حدّدوا المسار الآمن على لوحة التوجيه.' : 'الأبواب انفتحت! اركبوا القطار.';
    if (!S.met) return 'تمشّوا في العربة…';
    const n = ['w', 'k'].filter(k => E['s1.clue.' + k]).length;
    return n < 2 ? `اسمعوا أقوال الركاب الثلاثة وافحصوا العربة (${n}/2 أدلة).` : 'تعالوا للمحقق كيتسونه وقولوا له مين أخذ البنتو.';
  };
  S.finale = async () => {
    c.closeAll(); S.finaleRun = true; J.player.lock = 1; J.releaseInput();
    if (!S.inCar) { await board(); J.player.lock = 1; }
    J.audio.music('train');
    if (det.visible) await J.lookAtPoint(OX, 1.6, det.position.z, .6);
    await subs([['المحقق كيتسونه', '証拠は、嘘をつかない！', 'الدليل ما يكذب! غلاف أوساكا كان تحت مقعدك يا كين.', 3000], ['الطالب كين', 'ごめんなさい…', 'آسف… كنت جوعان وريحته كانت حلوة!', 2600]]);
    S.speed = .6; J.shake(.3); J.sub('إعلان القطار', '次は、渋谷です。', 'المحطة القادمة: شيبويا.', 2800); await wait(2400);
    J.player.lock = 0;
  };
  S.fact = 'انطلق الشينكانسن عام 1964 كأول قطار فائق السرعة في العالم، ويُعرف بدقة مواعيده التي تُقاس بالثواني. و«الإيكيبين» بنتو خاص تشتهر به كل محطة في اليابان.';
  return S;
};

/* =========================================================
   STAGE 3 — Shibuya crossing (rainy neon night)
   ========================================================= */
J.buildShibuya = () => {
  const S = J.mkStage(2, { bounds: [-15, 15, -14.5, 14.5], spawn: [0, 12.8, .3, .02], sky: 0x0d0a1a, fog: [0x1a1030, 18, 60], exposure: .95, bloom: [.45, .9], warm: -0.02 });
  const g = S.group, c = C();
  g.add(new T.HemisphereLight(0x8a90ff, 0x1a1020, .7));
  J.light(S, 0xff4aa0, 40, 30, -10, 6, -8); J.light(S, 0x4ad0ff, 40, 30, 10, 6, -6); J.light(S, 0xffd08a, 26, 26, 0, 6, 10); J.light(S, 0xffffff, 30, 30, 0, 9, -13);
  const asphalt = J.tex(512, 512, (q, w, h) => { q.fillStyle = '#26262c'; q.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { q.fillStyle = `rgba(255,255,255,${Math.random() * .05})`; q.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
  J.floor(S, 70, 70, asphalt, [10, 10], 0, 0, { r: .18, m: .35, env: 1 });
  const zeb = (cx, cz, ang, len) => { for (let i = -len / 2; i <= len / 2; i += .9) J.box(.45, .02, 2.6, 0xe8e8e8, cx + Math.cos(ang) * i, .012, cz - Math.sin(ang) * i, g, { ry: ang, r: .3 }); };
  zeb(0, -7, 0, 12); zeb(0, 7, 0, 12); zeb(-7, 0, Math.PI / 2, 12); zeb(7, 0, Math.PI / 2, 12); zeb(0, 0, Math.PI / 4, 14); zeb(0, 0, -Math.PI / 4, 14);
  [[-12, -11.5], [12, -11.5], [-12, 12], [12, 12]].forEach(([x, z]) => J.box(8, .15, 6, 0x4a4652, x, .07, z, g));
  const bld = (x, z, w, d, h, col) => { const b = J.box(w, h, d, col, x, h / 2, z, g, { r: .8 }); const wt = J.tex(128, 256, (q, W, H) => { q.fillStyle = '#1a1622'; q.fillRect(0, 0, W, H); for (let yy = 8; yy < H; yy += 20) for (let xx = 6; xx < W; xx += 18) { q.fillStyle = Math.random() < .28 ? `rgba(255,${200 + Math.random() * 50 | 0},150,.9)` : '#2a2434'; q.fillRect(xx, yy, 10, 12); } }); wt.wrapS = wt.wrapT = T.RepeatWrapping; wt.repeat.set(w / 3, h / 6); b.material = J.mat(0xffffff, { map: wt, e: 0xffffff, ei: .28, r: .8 }); b.material.emissiveMap = wt; return b; };
  bld(-21, -14, 10, 10, 16, 0); bld(21, -14, 10, 10, 18, 0); bld(-22, 14, 10, 10, 13, 0); bld(22, 14, 10, 10, 14, 0);
  bld(0, -21, 14, 10, 20, 0);
  const scr = J.tex(640, 360, () => {}); S.scr = scr;
  J.plane(10, 5.6, scr, 0, 8, -15.95, 0, g, { glow: true });
  J.plane(4, 1, J.neonTex('QFRONT', '#ffffff', { jp: false, w: 512, h: 128 }), 0, 12, -15.95, 0, g, { glow: true });
  const ad1 = J.tex(256, 384, () => {}), ad2 = J.tex(384, 256, () => {});
  J.plane(4, 6, ad1, -16, 9, -9.02, 0, g, { glow: true }); J.plane(6, 4, ad2, 16, 10, -9.02, 0, g, { glow: true });
  const b109 = J.cyl(4, 4, 18, 0xb8b4bc, -19, 9, -3.5, g, { seg: 28, r: .5, m: .3 });
  J.plane(3, 2, J.neonTex('109', '#ff6ab0', { jp: false, w: 256, h: 160 }), -14.96, 9, -3.5, Math.PI / 2, g, { glow: true });
  bld(21, 3, 12, 14, 10, 0);
  J.plane(5, 1.4, J.neonTex('渋谷駅', '#9fe0ff', { w: 512, h: 144 }), 14.96, 6, 3, -Math.PI / 2, g, { glow: true });
  J.box(3.4, 3, 3.4, 0x8a8f96, -11, 1.5, 11, g, { collide: true, r: .6 }); J.box(3.6, .3, 3.6, 0x2a2e38, -11, 3.1, 11, g);
  J.plane(2, .6, J.signTex([['交番', 54, '#fff', .5, 1]], { bg: '#23305a', w: 256, h: 80 }), -9.29, 2.4, 11, Math.PI / 2, g, { glow: true });
  J.sphere(.14, 0xff3030, -9.4, 3.4, 11, g, { basic: true });
  const hac = new T.Group(); hac.position.set(10, 0, 9); g.add(hac);
  J.box(1.6, .9, 1.1, 0x6a6a70, 0, .45, 0, hac, { r: .6 }); J.collider(10, 9, 1.6, 1.1);
  const bz = J.mat(0x7a6a48, { m: .7, r: .35 });
  J.box(.9, .45, .4, 0, 0, 1.2, 0, hac, { mat: bz }); J.box(.35, .4, .35, 0, -.45, 1.55, 0, hac, { mat: bz }); J.box(.25, .15, .15, 0, -.68, 1.5, 0, hac, { mat: bz });
  [-.3, .3].forEach(x => [-.12, .12].forEach(z => J.box(.1, .35, .1, 0, x, .95, z, hac, { mat: bz })));
  J.box(.1, .14, .04, 0, -.38, 1.82, .1, hac, { mat: bz }); J.box(.1, .14, .04, 0, -.38, 1.82, -.1, hac, { mat: bz });
  J.plane(4, 2, J.neonTex('ラーメン', '#ffb040'), -16, 6, -9.0, 0, g, { glow: true });
  J.plane(4, 2, J.neonTex('カラオケ', '#5affc0'), 16, 5, -9.0, 0, g, { glow: true });
  J.plane(4, 2, J.neonTex('ゲーム', '#c08aff'), -17, 5, 9.02, Math.PI, g, { glow: true });
  J.plane(4, 2, J.neonTex('寿司', '#ff5a5a'), 17, 5, 9.02, Math.PI, g, { glow: true });
  // pedestrian signals (synced for every teammate by the wall clock): 14 s red, 13 s green
  const sigs = [[-8.7, -8.7], [8.7, -8.7], [-8.7, 8.7], [8.7, 8.7]].map(([x, z]) => {
    J.cyl(.08, .08, 3.4, 0x333338, x, 1.7, z, g, { m: .7 });
    const box = new T.Group(); box.position.set(x, 3.0, z); box.lookAt(0, 3.0, 0); g.add(box);
    J.box(.42, .8, .22, 0x1a1a1a, 0, 0, 0, box);
    const red = J.box(.3, .3, .05, 0xff3030, 0, .18, .12, box, { basic: true }), grn = J.box(.3, .3, .05, 0x30ff80, 0, -.18, .12, box, { basic: true });
    return { red, grn };
  });
  const CYC = 27, GREEN = 13, phase = () => ((Date.now() / 1000) % CYC); // 0..14 red, 14..27 green
  const isGreen = () => phase() >= CYC - GREEN;
  // i-mode kiosk — clearly in view from the start, on the near sidewalk, screen facing the player
  const ph = new T.Group(); ph.position.set(-3.2, 0, 9.4); g.add(ph);
  J.box(1.1, 2.0, .6, 0xc8ccd6, 0, 1.0, 0, ph, { m: .5, r: .3 });
  J.box(.9, .8, .05, 0x9fd8a0, 0, 1.4, .31, ph, { basic: true, toneMapped: true });
  for (let i = 0; i < 9; i++) J.box(.18, .12, .05, 0x333333, -.25 + (i % 3) * .25, .75 - ((i / 3) | 0) * .17, .31, ph);
  J.plane(1.4, .4, J.neonTex('i-mode 1999', '#ff8a3a', { jp: false, w: 512, h: 128 }), 0, 2.25, .32, 0, ph, { glow: true });
  J.collider(-3.2, 9.4, 1.1, .6);
  J.act(ph, 'أدخل الكود في هاتف i-mode', () => keypad(), 2.4, { when: () => !!S.allStk });
  S.ringPh = J.ring(S, -3.2, 10.45);
  // landmark icons + their sticker emoji
  const LMK = { m109: ['🛍️', '☀️', 'مبنى 109'], koban: ['👮', '☁️', 'مركز الشرطة'], station: ['🚉', '☂️', 'المحطة'], hachi: ['🐕', '❤️', 'هاتشيكو'] };
  const order = ['m109', 'koban', 'station', 'hachi'], SEQ = order.map(k => LMK[k][1]), PAD = ['❤️', '⚡', '☂️', '📱', '☀️', '⛄', '☁️', '🎵'];
  // stickers dropped in the middle of the crossing — only there while the light is green
  const SPOT = { m109: [-2.3, -1.6], koban: [2.4, -2.2], station: [-1.7, 2.6], hachi: [2.6, 2.1] };
  const stk = {};
  order.forEach(k => {
    const [ic, em] = LMK[k];
    const t = J.tex(160, 160, q => { q.fillStyle = '#fff8e8'; q.beginPath(); q.arc(80, 80, 74, 0, 7); q.fill(); q.strokeStyle = '#c8341c'; q.lineWidth = 7; q.stroke(); q.font = J.emoji(78); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(em, 80, 84); });
    const grp = new T.Group(); grp.position.set(SPOT[k][0], .06, SPOT[k][1]); g.add(grp);
    const m = J.plane(.7, .7, t, 0, 0, 0, 0, grp, { transparent: true, glow: true }); m.rotation.x = -Math.PI / 2;
    const glow = new T.Sprite(new T.SpriteMaterial({ map: J.softTex(), color: 0xffd27a, transparent: true, opacity: .4, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); glow.scale.set(1.4, 1.4, 1); glow.position.y = .3; grp.add(glow);
    stk[k] = grp; J.act(grp, `التقط الملصق ${em}`, () => takeSticker(k), 2.2, { when: () => isGreen() });
  });
  // cars run while the light is red
  const cars = [0, 1, 2].map(i => { const cg = new T.Group(); g.add(cg); const col = [0xc8341c, 0xf6efe2, 0x2f6fb3][i]; J.box(1.8, .6, 3.6, col, 0, .55, 0, cg, { m: .4, r: .3 }); J.box(1.5, .5, 1.8, 0x1a1e26, 0, 1.05, -.2, cg, { m: .3, r: .2, env: 1 }); [-1.2, 1.2].forEach(z => J.box(.25, .12, .05, 0xffffd0, .6, .6, z * 1.5, cg, { basic: true })); cg.userData = { lane: i, off: i * .37 }; return cg; });
  // pedestrians (cross only on green)
  const peds = [];
  for (let i = 0; i < 12; i++) {
    const p = J.person({ top: [0x2a2a3a, 0x8a2a2a, 0x3a5a8a, 0xd8d0c0, 0x4a3a2a, 0x2a4a3a][i % 6], bottom: 0x1a1a1a, hair: i % 3 ? 0x1a1410 : 0x6a4a2a });
    if (i % 2 === 0) { const u = new T.Group(); u.position.set(.3, 1.9, 0); p.add(u); J.cyl(.015, .015, .7, 0x222222, 0, -.3, 0, u); J.mesh(new T.ConeGeometry(.6, .3, 12, 1, true), J.mat([0xc8341c, 0x23305a, 0xffd23f, 0xf6efe2, 0x2a2a2a][i % 5], { side: T.DoubleSide }), 0, .1, 0, u); }
    const path = [[-9, -9, 9, 9], [9, -9, -9, 9], [-9, 9, 9, -9], [9, 9, -9, -9], [-9, -7.5, 9, -7.5], [9, 7.5, -9, 7.5]][i % 6];
    p.userData.path = path; p.userData.o = (i % 3 - 1) * .8; p.userData.d = (i * .13) % .3; g.add(p); peds.push(p);
  }
  const rain = J.rain(S, [-16, 16, 12, -15, 15], 1400, 0xb0c0ff);
  const SD = { m109: [-.62, -.2], koban: [-.5, .62], station: [.62, .15], hachi: [.48, .52] };
  function drawScreen(key) {
    const q = S.scr.userData.g, W = 640, H = 360;
    q.fillStyle = '#05060c'; q.fillRect(0, 0, W, H); q.textAlign = 'center'; q.textBaseline = 'middle';
    if (key === 'title') { q.fillStyle = '#ff6ab0'; q.font = J.jp(70); q.fillText('渋谷 1999', W / 2, H / 2 - 34); q.fillStyle = '#fff'; q.font = J.jp(36); q.fillText('絵文字 · はじまりの地図', W / 2, H / 2 + 38); }
    else if (key === 'ad') { q.fillStyle = '#9fe0ff'; q.font = J.jp(60); q.fillText('ようこそ渋谷へ', W / 2, H / 2); }
    else {
      const n = +key.slice(3), cx = W / 2, cy = H / 2 + 10, R = 140;
      q.strokeStyle = '#3a3f5a'; q.lineWidth = 26; q.beginPath(); q.moveTo(cx - R * 1.3, cy); q.lineTo(cx + R * 1.3, cy); q.moveTo(cx, cy - R); q.lineTo(cx, cy + R); q.stroke();
      q.fillStyle = '#8a90b0'; q.font = J.font(18); q.fillText('N ↑', W - 40, 24);
      order.forEach((k, i) => { const [dx, dy] = SD[k], x = cx + dx * R * 1.5, y = cy + dy * R * 1.15, lit = i === n - 1;
        q.beginPath(); q.arc(x, y, lit ? 40 : 26, 0, 7); q.fillStyle = lit ? '#ff6ab0' : '#2a2f48'; q.fill();
        q.globalAlpha = lit ? 1 : .35; q.font = J.emoji(lit ? 44 : 28); q.fillText(LMK[k][1], x, y + 3); q.globalAlpha = 1; });
    }
    S.scr.needsUpdate = true;
  }
  let adK = 0, wasGreen = null, honked = 0;
  S.update = (dt, t) => {
    rain(dt); J.updPuffs(S, dt);
    const ph = phase(), green = ph >= CYC - GREEN;
    if (green !== wasGreen) { wasGreen = green; sigs.forEach(s2 => { s2.red.material.color.setHex(green ? 0x331010 : 0xff3030); s2.grn.material.color.setHex(green ? 0x30ff80 : 0x103318); }); if (S.started) { J.audio.sfx(green ? 'walk' : 'tap'); if (green && !S.allStk) J.ui.toast('🟢 الإشارة خضراء! الملصقات في وسط التقاطع — أسرعوا!', 'good'); if (!green && !S.allStk) J.ui.toast('🔴 الإشارة حمراء — انتظروا على الرصيف.'); } S.started = true; }
    if (green && !S.allStk && Math.floor(t * 2.5) % 2 === 0 && Math.floor(t * 2.5) !== S.lastBeep) { S.lastBeep = Math.floor(t * 2.5); J.audio.tone(2200, .05, 'square', .03); }
    order.forEach(k => { const o = stk[k]; o.visible = green && !(S.E && S.E['s2.stk.' + k]); if (o.visible) o.position.y = .06 + Math.sin(t * 3 + o.position.x) * .03; });
    // pedestrians walk only on green, waiting at the corners on red
    const gk = green ? (ph - (CYC - GREEN)) / GREEN : 0;
    peds.forEach(p => { const [x1, z1, x2, z2] = p.userData.path, k = Math.max(0, Math.min(1, gk * 1.15 - p.userData.d)); const dx = x2 - x1, dz = z2 - z1, l = Math.hypot(dx, dz), nx = -dz / l, nz = dx / l; p.position.set(x1 + dx * k + nx * p.userData.o, 0, z1 + dz * k + nz * p.userData.o); p.rotation.y = Math.atan2(dx, dz); const walking = green && k > 0 && k < 1, sw = walking ? Math.sin(t * 6 + p.userData.o * 3) * .4 : 0; p.userData.legs[0].rotation.x = sw; p.userData.legs[1].rotation.x = -sw; });
    cars.forEach(cg => { const u = cg.userData; if (green) { cg.visible = false; return; } cg.visible = true; const k = ((ph / (CYC - GREEN)) + u.off) % 1; if (u.lane === 1) { cg.position.set(-30 + k * 60, 0, -2.2); cg.rotation.y = Math.PI / 2; } else if (u.lane === 0) { cg.position.set(2.2, 0, -30 + k * 60); cg.rotation.y = 0; } else { cg.position.set(30 - k * 60, 0, 2.2); cg.rotation.y = -Math.PI / 2; } });
    if (!green && Math.abs(J.player.x) < 5.5 && Math.abs(J.player.z) < 5.5 && t - honked > 4) { honked = t; J.audio.tone(330, .35, 'square', .08); J.audio.tone(415, .35, 'square', .06); J.ui.toast('📯 انتبه! الإشارة حمراء.'); }
    if (!S.freeze) { const p2 = t % 10, key = p2 < 1.6 ? 'title' : p2 < 7.2 ? 'map' + Math.min(4, Math.floor((p2 - 1.6) / 1.2) + 1) : 'ad'; if (key !== S.lastKey) { S.lastKey = key; drawScreen(key); } }
    const ak = Math.floor(t * 1.5); if (ak !== adK) { adK = ak; const q1 = ad1.userData.g; q1.fillStyle = ['#ff3a8a', '#3a8aff', '#ffb000'][ak % 3]; q1.fillRect(0, 0, 256, 384); q1.fillStyle = '#fff'; q1.font = J.jp(64); q1.textAlign = 'center'; q1.textBaseline = 'middle'; ['新', '発', '売'].forEach((ch, i) => q1.fillText(ch, 128, 90 + i * 100)); ad1.needsUpdate = true; const q2 = ad2.userData.g; q2.fillStyle = '#0a0a14'; q2.fillRect(0, 0, 384, 256); q2.fillStyle = ['#5affc0', '#ff6ab0'][ak % 2]; q2.font = J.jp(70); q2.textAlign = 'center'; q2.textBaseline = 'middle'; q2.fillText(ak % 2 ? 'ポケベル' : 'カラオケ', 192, 128); ad2.needsUpdate = true; }
    S.rings.forEach((r, i) => { const k = 1 + Math.sin(t * 3 + i) * .07; r.scale.set(k, k, 1); });
  };
  function takeSticker(k) { if (c.has('s2.stk.' + k)) return; if (!isGreen()) return c.toast('الإشارة حمراء — الملصقات اختفت، انتظروا الخضراء.'); J.audio.sfx('pick'); c.solve('s2.stk.' + k, `التقط الملصق ${LMK[k][1]}`); }
  function keypad() {
    if (c.has('s2.seq')) { c.toast('الكود أُدخل بالفعل.'); return; }
    const sel = [];
    const body = c.modal('هاتف i-mode — أدخل الكود', `<p class="lead">ملصقات الفريق: ${['hachi', 'station', 'm109', 'koban'].map(k => `<b>${LMK[k][1]}</b>`).join(' · ')}</p><p class="hint">الشاشة الكبيرة تضيء الملصقات بترتيب معيّن — أدخلوها بنفس الترتيب.</p><div class="slots"></div><div class="pad">${PAD.map(e => `<button class="pk" data-e="${e}">${e}</button>`).join('')}</div><div class="route-bar"><button class="btn ghost" data-r>مسح</button><button class="btn" data-go disabled>إرسال</button></div>`);
    const slots = body.querySelector('.slots'), go = body.querySelector('[data-go]');
    const draw = () => { slots.innerHTML = [0, 1, 2, 3].map(i => `<span class="slot">${sel[i] || ''}</span>`).join(''); go.disabled = sel.length !== 4; };
    body.querySelectorAll('.pk').forEach(b => b.onclick = () => { J.audio.sfx('tap'); if (sel.length < 4) { sel.push(b.dataset.e); draw(); } });
    body.querySelector('[data-r]').onclick = () => { sel.length = 0; draw(); };
    go.onclick = () => { if (sel.join('') === SEQ.join('')) { c.close(); c.solve('s2.seq', 'أدخل الكود ☀️ ☁️ ☂️ ❤️'); } else { c.pen('كود خاطئ'); slots.classList.add('shake'); setTimeout(() => { slots.classList.remove('shake'); sel.length = 0; draw(); }, 500); } };
    draw();
  }
  S.sync = (E) => { S.E = E; S.allStk = order.every(k => E['s2.stk.' + k]); S.ringPh.visible = S.allStk && !E['s2.seq']; };
  S.objective = (E) => { const n = order.filter(k => E['s2.stk.' + k]).length; return n < 4 ? `انتظروا الإشارة الخضراء، ثم التقطوا ملصقات الإيموجي من وسط التقاطع قبل ما تصير حمراء (${n}/4).` : 'شوفوا ترتيب الإيموجي على الشاشة الكبيرة، ثم أدخلوه في هاتف i-mode.'; };
  S.finale = async () => { c.closeAll(); J.player.lock = 1; J.releaseInput(); await J.lookAtPoint(0, 8, -16, 1.1); S.freeze = true; const q = S.scr.userData.g; q.fillStyle = '#05060c'; q.fillRect(0, 0, 640, 360); q.font = J.emoji(110); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('☀️☁️☂️❤️', 320, 180); S.scr.needsUpdate = true; J.audio.sfx('stage'); J.sub('مرشد شيبويا', 'やったね！', 'الكود صحيح! الشاشة تحتفل معكم.', 2600); await wait(2400); J.player.lock = 0; };
  S.fact = 'في عام 1999، صمّم شيغيتاكا كوريتا لشركة NTT Docomo مجموعة من 176 رمز إيموجي، بحجم 12×12 بكسل، مستوحاة من رموز الطقس والمانغا. ومن هذه الرموز البسيطة بدأت لغة بصرية أصبحت جزءًا من تواصلنا اليومي.';
  return S;
};
})();
