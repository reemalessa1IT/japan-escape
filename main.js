/* Japan Escape v2 — flow: lobby over live 3D, team room, HUD, prompts, stage progression, Fuji finish, organizer */
{
const J = window.JE, N = J.net;
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const wait = ms => new Promise(r => setTimeout(r, ms));
const fmt = ms => { ms = Math.max(0, ms); const s = Math.floor(ms / 1000); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (_) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} } };

const STAGES = [
  { key: 'ramen', name: 'مطعم الرامن', jp: 'ラーメン屋 · 大阪', k: '麺', ic: '🍜', mins: 3, letter: 'ر', rain: 'in', build: () => J.buildRamen(), final: 's0.inv', hello: ['المرشدة سورا', 'ようこそ日本へ！', 'أهلًا بكم في رحلة اليابان! وصلنا مطعم الرامن… كلّموا الطباخ عند الكاونتر، عنده لكم طلب خاص.'], intro: 'يستقبلكم الطباخ تايشو بطلب خاص. اقرؤوا القائمة، اشتروا التذكرة الصحيحة، واجمعوا المكوّنات الأربعة.' },
  { key: 'train', name: 'قطار الشينكانسن', jp: '新幹線 · 新大阪駅', k: '駅', ic: '🚄', mins: 5, letter: 'و', build: () => J.buildTrain(), final: 's1.case', hello: ['إعلان المحطة', 'ご案内いたします。', 'تنبيه: تأخير رحلة نوزومي 7 بسبب خلل في نظام التوجيه.'], intro: 'خلل في نظام توجيه القطارات! تقارير الأعطال في قروب النادي على واتساب — ناقشوها مع الفرق الأخرى، وحدّدوا المسار الآمن قبل ركوب القطار.' },
  { key: 'shibuya', name: 'تقاطع شيبويا', jp: '渋谷スクランブル', k: '渋', ic: '🌃', mins: 3, letter: 'غ', rain: 'out', build: () => J.buildShibuya(), final: 's2.seq', hello: ['مرشد شيبويا', '渋谷へようこそ！', 'أهلًا في شيبويا! لما تصير الإشارة خضراء، الزحمة تعبر وتطيح ملصقات في وسط التقاطع… أسرعوا!'], intro: 'لما تصير إشارة المشاة خضراء، تظهر أربعة ملصقات إيموجي في وسط التقاطع — التقطوها قبل ما تصير حمراء. والشاشة الكبيرة تضيء نفس الإيموجي بالترتيب — أدخلوه في هاتف i-mode.' },
  { key: 'light', name: 'غرفة الضوء', jp: '光の部屋', k: '光', ic: '💡', mins: 3, letter: 'ك', build: () => J.buildLight(), final: 's3.qr', hello: ['حارس الضوء', '暗いな…光を探せ。', 'الظلام هنا شديد… وجّهوا المصباح وابحثوا عن قطع الرمز.'], intro: 'غرفة مظلمة ورمز QR مبعثر. نظرك هو المصباح: ابحث عن القطع، ثم ركّبها على لوحتك الخاصة.' },
  { key: 'cassette', name: 'متجر الكاسيت 1979', jp: 'レコード店 · 東京', k: '音', ic: '📼', mins: 3, letter: 'ي', build: () => J.buildCassette(), final: 's4.mem', hello: ['صاحب المتجر', 'いらっしゃい！', 'أهلًا في متجري! ضاعت مني أربعة أشرطة… ساعدوني ألقاها.'], intro: 'متجر قديم في طوكيو. ابحثوا عن الأشرطة الأربعة وقائمة التشغيل، ثم شغّلوها في جهاز Walkman.' },
  { key: 'fuji', name: 'جبل فوجي', jp: '富士山 · 御来光', k: '富', ic: '🗻', mins: 5, letter: '', build: () => J.buildFuji(), final: null, hello: ['راوي فوجي', '富士山へようこそ。', 'وصلت إلى جبل فوجي… التحدي هنا لك وحدك. انتظر أول ضوء.'], intro: 'التحدي الأخير فردي تمامًا. اقرأ نقش القمة، حرّك الزمن من الليل إلى الشروق، ورتّب الحروف السبعة.' },
];
J.STAGES = STAGES;
const LETTERS7 = [['ر', '🍜', 0, '麺'], ['و', '🚄', 1, '駅'], ['غ', '🌃', 2, '渋'], ['ك', '💡', 3, '光'], ['ي', '📼', 4, '音'], ['ا', '🌆', 'a', '暮'], ['و', '🌅', 'w', '陽']];

let E = {}, cur = -1, loaded = null, busy = false, teamName = '', teamsCache = {}, revealed = {}, seen = new Set(), firstSnap = true, inGame = false;

/* ---------- UI primitives ---------- */
const ui = J.ui = {};
ui.toast = (msg, kind = '') => { const d = document.createElement('div'); d.className = 'toast ' + kind; d.textContent = msg; $('#toasts').appendChild(d); setTimeout(() => d.remove(), 3200); while ($('#toasts').children.length > 3) $('#toasts').firstChild.remove(); };
ui.modal = (title, html, o = {}) => {
  J.releaseInput(); $('#m-title').textContent = title; const b = $('#m-body'); b.innerHTML = html;
  $('#mc').classList.toggle('wide', !!o.wide); $('#modal').hidden = false; J.hideSub(); return b;
};
ui.close = () => { $('#modal').hidden = true; $('#gl').focus({ preventScroll: true }); };
ui.ask = (title, text, btns) => {
  const b = ui.modal(title, `<p class="lead"></p><div class="opts"></div>`);
  b.querySelector('.lead').textContent = text;
  const o = b.querySelector('.opts');
  btns.forEach(x => { const e = document.createElement('button'); e.className = 'opt'; e.textContent = x.t; e.onclick = () => { const r = x.fn ? x.fn() : true; if (r !== false) ui.close(); else { e.classList.add('no'); e.disabled = true; } }; o.appendChild(e); });
};
$('#mx').onclick = ui.close;
$('#modal').addEventListener('pointerdown', e => { if (e.target.id === 'modal') ui.close(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modal').hidden) { e.preventDefault(); ui.close(); } });
ui.flashPenalty = () => { const p = $('#hPen'); p.classList.remove('shake'); void p.offsetWidth; p.classList.add('shake'); };
ui.flash = () => { const f = $('#flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); };
ui.speedLines = on => $('#lines').classList.toggle('on', on);
ui.fade = () => { const f = $('#fade'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); };
let tcT; ui.titleCard = i => { const s = STAGES[i]; $('#tK').textContent = s.k; $('#tA').textContent = s.name; $('#tJ').textContent = s.jp; $('#tS').textContent = `الغرفة ${i + 1} من 6`; $('#title').classList.add('show'); clearTimeout(tcT); tcT = setTimeout(() => $('#title').classList.remove('show'), 2300); };
J.uiBlocking = () => !$('#modal').hidden || !$('#intro').classList.contains('hidden') || !$('#reveal').classList.contains('hidden') || !$('#final').classList.contains('hidden') || !inGame;
J.onPrompt = label => { if (!label || !inGame) { $('#prompt').hidden = true; return; } $('#prompt').hidden = false; $('#ptext').innerHTML = (J.coarse ? '' : '<kbd>E</kbd> · ') + esc(label); };
$('#pbtn').onclick = () => J.interact();
J.onLock = locked => { $('#cross').hidden = !locked; $('#help').textContent = locked ? 'Esc لإظهار الماوس' : 'انقر على الشاشة للتحكم بالماوس · أو اسحب للالتفات'; };
J.onFar = () => {};
J.onKeyMove = () => { if (!J.keyboardUser && !J.coarse) { J.keyboardUser = true; $('#joy').hidden = true; } };
J.onTouch = () => { J.keyboardUser = false; if (inGame && $('#final').classList.contains('hidden')) $('#joy').hidden = false; };

/* ---------- puzzle context ---------- */
J.ctx = {
  has: id => !!E[id],
  solve: async (id, lbl) => { const st = cur; const ok = await N.ev(id, { t: 'step', st, lbl }); if (ok) { J.audio.sfx('ok'); if (STAGES[st] && STAGES[st].final === id) N.setTeamStage(st + 1); } },
  pen: why => { N.penalty(cur); J.audio.sfx('bad'); ui.toast((why || 'إجابة خاطئة') + ' (+5 ث)', 'bad'); ui.flashPenalty(); },
  toast: ui.toast, modal: ui.modal, close: ui.close, ask: ui.ask,
  closeAll: () => { ui.close(); J.hideSub(true); },
};

const pens = (ev = E) => Object.values(ev).filter(e => e && e.t === 'pen').length;
const stageOf = (ev = E) => { for (let i = 0; i < 5; i++) if (!ev[STAGES[i].final]) return i; return 5; };

/* ---------- Fuji state: private, follows the player's account ---------- */
const fkey = () => 'je.fuji.' + N.team + '.' + N.short(N.uid);
let fuji = null, fujiW = Promise.resolve();
const fdoc = () => N.db.doc('data/users/' + N.uid + '/fuji-' + N.team);
J.fujiState = () => (fuji = fuji || store.get(fkey()) || { a: false, w: false, pens: 0, done: false, ms: 0 });
J.saveFuji = () => { store.set(fkey(), fuji); if (N.mode !== 'db') return; const snap = { ...fuji }; fujiW = fujiW.then(() => fdoc().set(snap)).catch(() => {}); };
async function pullFuji() {
  if (N.mode !== 'db') return;
  try { const s = await fdoc().get(); const f = J.fujiState(); if (!s.exists) { if (f.a || f.w) J.saveFuji(); return; } const d = s.data(); f.a = f.a || !!d.a; f.w = f.w || !!d.w; f.pens = Math.max(f.pens || 0, +d.pens || 0); f.photo = f.photo || !!d.photo; f.pause = Math.max(f.pause || 0, +d.pause || 0); if (d.done && !f.done) { f.done = true; f.ms = +d.ms || 0; } store.set(fkey(), f); } catch (_) {}
}
J.myLetters = () => LETTERS7.map(([ch, ic, k]) => (typeof k === 'number' ? !!E[STAGES[k].final] : !!J.fujiState()[k]) ? { ch, ic } : null);
ui.renderLetters = () => {
  const L = J.myLetters(), n = loaded && loaded.idx === 5 ? 7 : 5;
  $('#bag').innerHTML = L.slice(0, n).map((l, i) => `<li class="slot ${l ? 'got' : ''}" title="${LETTERS7[i][1]}"><span class="hk">${LETTERS7[i][3]}</span><b>${l ? l.ch : '؟'}</b></li>`).join('');
};

/* ---------- lobby (over a live, drifting 3D ramen shop) ---------- */
function menuScene() {
  const S = J.buildRamen(); J._building = null; J.setStage(S); S.sync({});
  J.menuCam = (t, cam) => { const a = Math.sin(t * .12); cam.position.set(2.6 + a * .4, 1.75, 3.6); cam.lookAt(-1.2 + a * .8, 1.3, -3.2); };
  J.audio.music('ramen', 'in');
}
const TEAM_NAMES = [['Sakura', '桜', '🌸'], ['Samurai', '侍', '⚔️'], ['Ninja', '忍者', '🥷'], ['Koi', '鯉', '🎏'], ['Ryu', '龍', '🐉'], ['Tora', '虎', '🐯'], ['Tsuki', '月', '🌙'], ['Yuki', '雪', '❄️'], ['Kaze', '風', '🍃'], ['Hana', '花', '🌺'], ['Taiyo', '太陽', '☀️'], ['Kame', '亀', '🐢'], ['Tanuki', '狸', '🦝'], ['Neko', '猫', '🐱'], ['Daruma', '達磨', '🎎'], ['Kumo', '雲', '☁️'], ['Hoshi', '星', '⭐'], ['Umi', '海', '🌊'], ['Matsu', '松', '🌲']];
const tLabel = t => t ? `${t.ic || ''} ${t.name || ''}`.trim() : '';
let unMe = null, myTeam = null;
// organizer = the artifact owner; an Editor becomes organizer only when opening the link with #admin
const isOrg = () => !!N.owner;
function lobby() {
  const card = $('#lobby-card');
  if (N.mode !== 'db') {
    let h = '<h2 class="t">⛩️ تجربة منفردة</h2>';
    h += `<div class="notice">${N.fbError ? 'تعذّر الاتصال بالسيرفر — تأكد من الإنترنت وحدّث الصفحة.' : 'المزامنة بين اللاعبين غير متاحة في هذا العرض — يمكنك التجربة منفردًا.'}</div>`;
    h += `<div class="row"><input type="text" id="l-name" placeholder="اسم الفريق" maxlength="24" value="فريق تجريبي" autocomplete="off"><button class="btn" id="l-create">ابدأ</button></div>`;
    card.innerHTML = h;
    $('#l-create').onclick = async () => { J.audio.unlock(); const name = $('#l-name').value.trim() || 'فريق تجريبي'; $('#l-create').disabled = true; enterTeam(await N.createTeam(name), true); };
    return;
  }
  if (isOrg() && !J.asPlayer) return admin();
  if (location.hash === '#admin' && !J.asPlayer) {
    card.innerHTML = `<h2 class="t">🔐 دخول المنظّم</h2><div class="row"><input type="text" id="a-pw" placeholder="كلمة السر" autocomplete="off" style="-webkit-text-security:disc"><button class="btn" id="a-in">دخول</button></div><p class="small"><a href="#" id="a-back">أنا لاعب</a></p>`;
    const go = async () => { $('#a-in').disabled = true; if (await N.adminLogin($('#a-pw').value.trim())) { ui.toast('أهلًا بالمنظّم!', 'good'); admin(); } else { $('#a-in').disabled = false; ui.toast('كلمة السر غلط.', 'bad'); } };
    $('#a-in').onclick = go; $('#a-pw').onkeydown = e => { if (e.key === 'Enter') go(); };
    $('#a-back').onclick = e => { e.preventDefault(); history.replaceState(null, '', location.pathname); lobby(); };
    return;
  }
  // ---- participant: register a name, then wait for the organizer to assign a team
  const draw = (me) => {
    if (me && me.team) { if (myTeam !== me.team) enterTeam(me.team); return; }
    if (myTeam) { myTeam = null; location.reload(); return; }
    if (!me) {
      card.innerHTML = `<h2 class="t">⛩️ سجّل اسمك</h2><p class="small" style="margin-top:0">اكتب اسمك، وانتظر في الساحة حتى يوزّعكم المنظّم على الفرق.</p><div class="row"><input type="text" id="l-pname" placeholder="اسمك" maxlength="24" autocomplete="off"><button class="btn" id="l-reg">دخول</button></div>`;
      const inp = $('#l-pname'); N.resolve([N.uid]).then(() => { const n = N.name(N.uid); if (n && n !== 'أنت' && !inp.value) inp.value = n; });
      const go = async () => { J.audio.unlock(); const v = inp.value.trim(); if (!v) { inp.focus(); return ui.toast('اكتب اسمك.'); } $('#l-reg').disabled = true; if (!(await N.register(v))) { $('#l-reg').disabled = false; ui.toast('تعذّر التسجيل — تحقق من الاتصال.', 'bad'); } };
      $('#l-reg').onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go(); };
    } else {
      N.setNames({ [N.uid]: me.name });
      card.innerHTML = `<h2 class="t">✅ أهلًا ${esc(me.name)}!</h2><div class="waitdots"><i></i><i></i><i></i></div><p style="text-align:center;margin:6px 0">بانتظار المنظّم يوزّع الفرق…</p><p class="small" style="text-align:center">بيظهر لك فريقك هنا تلقائيًا.</p><div class="row" style="justify-content:center"><button class="btn ghost" id="l-rename">تعديل الاسم</button></div>`;
      $('#l-rename').onclick = () => { card.innerHTML = `<h2 class="t">✏️ تعديل الاسم</h2><div class="row"><input type="text" id="l-pname" maxlength="24" value="${esc(me.name)}"><button class="btn" id="l-reg">حفظ</button></div>`; $('#l-reg').onclick = async () => { const v = $('#l-pname').value.trim(); if (v) await N.register(v); draw(me && { ...me, name: v || me.name }); }; };
    }
  };
  card.innerHTML = '<h2 class="t">⛩️ الساحة</h2><p class="small">جارٍ التحميل…</p>';
  if (unMe) unMe();
  unMe = N.onMe(draw);
}

/* ---------- team / waiting ---------- */
let unTeam = null;
function enterTeam(code, solo) {
  myTeam = code; store.set('je.team', code);
  teamName = (teamsCache[code] && tLabel(teamsCache[code])) || code;
  $('#lobby').hidden = true; $('#wait').classList.remove('hidden');
  $('#w-name').textContent = teamName;
  $('#w-start').hidden = !solo; $('#w-hint').textContent = solo ? 'اضغط «ابدأ» لتبدأ التجربة.' : 'بانتظار المنظّم يبدأ اللعبة… استعدوا! 🎌';
  $('#w-start').onclick = () => { J.audio.unlock(); N.ev('start', { t: 'start' }); };
  $('#w-leave').hidden = !solo; $('#w-leave').onclick = () => location.reload();
  if (unTeam) unTeam();
  unTeam = N.onTeam(code, t => {
    if (!t) return; teamsCache[code] = t; teamName = tLabel(t) || t.name || code;
    $('#w-name').textContent = teamName; $('#w-jp').textContent = t.jp || 'チーム'; $('#hTeam').textContent = teamName;
    const mem = t.members || []; N.setNames(Object.fromEntries(mem.map(m => [m.id, m.name])));
    if (mem.length) $('#w-members').innerHTML = mem.map(m => `<span class="chip"><i></i>${esc(m.name)}${m.id === N.uid ? ' (أنت)' : ''}</span>`).join('');
  });
  N.openTeam(code, onEvents); N.joinRoom(code, onPeers); renderMembers([]);
}
let peerList = [];
function renderMembers(peers) {
  const uniq = [...new Set([N.uid, ...peers.filter(p => !p.isMe && p.kind === 'viewer').map(p => p.by || (p.presence && p.presence.id)).filter(Boolean)])];
  N.resolve(uniq).then(ch => ch && renderMembers(peerList));
  if (!(teamsCache[N.team] && (teamsCache[N.team].members || []).length)) $('#w-members').innerHTML = uniq.map(id => `<span class="chip"><i></i>${esc(N.name(id))}${id === N.uid ? ' (أنت)' : ''}</span>`).join('');
  $('#peers').innerHTML = '👥 ' + uniq.slice(0, 6).map(id => `<span>🟢 ${esc(N.name(id))}</span>`).join(' ');
}
const COLORS = [0x2f6fb0, 0x2e8b57, 0xd9a441, 0x7a4fa0, 0xd2607a, 0x2aa5a5];
function onPeers(peers) {
  peerList = peers; renderMembers(peers);
  const live = new Set();
  peers.forEach(p => { if (p.isMe || p.kind !== 'viewer' || !p.presence) return; live.add(p.peer); const id = p.by || p.presence.id; J.updatePeer(p.peer, p.presence, N.name(id), COLORS[parseInt(N.short(id || p.peer), 36) % COLORS.length]); });
  [...J.peers3d.keys()].forEach(k => { if (!live.has(k)) J.updatePeer(k, null); });
}

/* ---------- events → progression ---------- */
function onEvents(ev) {
  E = ev;
  N.resolve(Object.values(E).map(e => e && e.by).filter(Boolean)).then(ch => ch && renderFeed());
  if (!E.start) return;
  $('#wait').classList.add('hidden'); $('#lobby').hidden = true;
  renderFeed(); progress();
}
async function progress() {
  if (busy) return;
  if (!inGame) { firstSnap = false; await loadStage(stageOf(), true); return; }
  const idx = loaded.idx;
  loaded.sync(E); hud();
  if (idx < 5 && E[STAGES[idx].final] && !revealed[idx]) {
    revealed[idx] = true; busy = true;
    try { if (loaded.finale) await loaded.finale(); } catch (_) {}
    await reveal(idx);
    busy = false;
    await loadStage(stageOf(), false);
  }
}
async function loadStage(i, resume) {
  busy = true; cur = i;
  if (i === 5) { await pullFuji(); if (J.fujiState().done) { busy = false; inGame = true; return showFinal(); } }
  J.ctx.closeAll(); J.menuCam = null;
  ui.fade(); await wait(250);
  const S = STAGES[i].build(); J._building = null;
  J.setStage(S); loaded = S; S.sync(E);
  inGame = true; J.allowLock = true;
  $('#hud').classList.remove('hidden'); $('#snd').hidden = false; $('#help').classList.toggle('hidden', J.coarse);
  $('#joy').hidden = !!J.keyboardUser; $('#timebar').classList.toggle('hidden', i !== 5); document.body.classList.toggle('fuji', i === 5);
  $('#hTeam').textContent = teamName; $('#hStage').textContent = STAGES[i].ic + ' الغرفة'; $('#hRoom').textContent = `${i + 1}/6`;
  J.audio.music(STAGES[i].key, STAGES[i].rain);
  ui.renderLetters(); hud(); busy = false;
  if (i === 5 && !J.fujiState().photo) await arrivalPhoto();
  await intro(i, resume);
  ui.titleCard(i);
  const hl = STAGES[i].hello; if (hl) setTimeout(() => { if (inGame && loaded && loaded.idx === i) J.sub(hl[0], hl[1], hl[2], 6000); }, 1800);
  progress();
}
/* ---------- Fuji arrival photo: a keepsake to share in the club group ---------- */
async function arrivalPhoto() {
  const S = loaded, P = J.player, keep = { x: P.x, z: P.z, yaw: P.yaw, pitch: P.pitch };
  S.tm = S.target = .24; P.x = 0; P.z = 12.5; P.yaw = 0; P.pitch = .1; P.lock = 1;
  await wait(700);
  let shot = null; try { J.renderer.render(J.scene, J.camera); shot = J.renderer.domElement; } catch (_) {}
  const W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const q = cv.getContext('2d');
  q.fillStyle = '#1a1430'; q.fillRect(0, 0, W, H);
  if (shot) { const sw = shot.width, sh = shot.height, r = Math.max(W / sw, 980 / sh), dw = sw * r, dh = sh * r; q.drawImage(shot, (W - dw) / 2, (980 - dh) / 2, dw, dh); }
  const gr = q.createLinearGradient(0, 640, 0, 980); gr.addColorStop(0, 'rgba(26,20,48,0)'); gr.addColorStop(1, 'rgba(26,20,48,.85)'); q.fillStyle = gr; q.fillRect(0, 640, W, 340);
  q.fillStyle = '#f6efe2'; q.fillRect(0, 960, W, H - 960); q.fillStyle = '#c8341c'; q.fillRect(0, 960, W, 10);
  q.textAlign = 'center'; q.direction = 'rtl';
  q.fillStyle = '#fff'; q.font = "700 54px 'Shippori Mincho',serif"; q.fillText('富士山に到着', W / 2, 900);
  q.fillStyle = '#1d1714'; q.font = "700 86px 'Aref Ruqaa',serif"; q.fillText('🗻 وصلت إلى جبل فوجي!', W / 2, 1080);
  q.font = "800 44px Tajawal,sans-serif"; q.fillText(`${N.name(N.uid)} · ${teamName}`, W / 2, 1160);
  const L = J.myLetters().slice(0, 5); q.font = "800 46px Tajawal,sans-serif";
  L.forEach((l, k) => { const x = W / 2 + (2 - k) * 96; q.fillStyle = '#c8341c'; q.beginPath(); q.arc(x, 1232, 36, 0, 7); q.fill(); q.fillStyle = '#fff'; q.fillText(l ? l.ch : '؟', x, 1248); });
  q.fillStyle = '#6f6259'; q.font = "700 30px Tajawal,sans-serif"; q.fillText('رحلة الهروب من اليابان · JAPAN ESCAPE', W / 2, 1316);
  S.tm = S.target = 0; Object.assign(P, keep); P.lock = 0;
  const url = cv.toDataURL('image/jpeg', .9), o = $('#intro');
  o.innerHTML = `<div class="paper ov-card photo-card"><h2 style="margin:0 0 4px">📸 لحظة الوصول!</h2><p class="small" style="margin:0 0 10px">قبل التحدي الأخير: حمّل صورة وصولك (أو صوّر الشاشة) وأرسلها في القروب العام 📣</p><img class="arrive" alt="صورة الوصول إلى جبل فوجي" src="${url}"><div class="row" style="justify-content:center;flex-wrap:wrap;gap:8px;margin-top:12px"><button class="btn" id="ph-share">📤 مشاركة</button><button class="btn ghost" id="ph-dl">⬇️ تحميل الصورة</button></div><button class="btn dark" id="ph-go" style="margin-top:10px">متابعة إلى التحدي الأخير ←</button><p class="small" style="margin:8px 0 0">على الجوال تقدر تضغط مطوّلًا على الصورة وتحفظها.</p></div>`;
  o.classList.remove('hidden'); const t0 = Date.now();
  const blob = await (await fetch(url)).blob(), file = new File([blob], 'Fuji-Arrival.jpg', { type: 'image/jpeg' });
  const canShare = navigator.canShare && navigator.canShare({ files: [file] });
  if (!canShare) $('#ph-share').hidden = true;
  $('#ph-share').onclick = async () => { try { await navigator.share({ files: [file], title: 'وصلت إلى جبل فوجي!', text: '🗻 وصلت إلى جبل فوجي! #JapanEscape' }); } catch (_) {} };
  $('#ph-dl').onclick = () => { const a = document.createElement('a'); a.href = url; a.download = 'Fuji-Arrival.jpg'; document.body.appendChild(a); a.click(); a.remove(); ui.toast('إذا ما نزلت الصورة، صوّر الشاشة 📸'); };
  await new Promise(res => { $('#ph-go').onclick = () => { J.audio.sfx('tap'); res(); }; });
  const f = J.fujiState(); f.photo = true; f.pause = Math.min(10 * 60000, Date.now() - t0); J.saveFuji();
  o.classList.add('hidden');
}
function intro(i, resume) {
  return new Promise(res => {
    const s = STAGES[i], o = $('#intro');
    o.innerHTML = `<div class="paper ov-card"><div class="chead"><span class="hk">${s.k}</span><div style="text-align:start"><p class="small" style="margin:0">${s.jp} · الغرفة ${i + 1} من 6${resume && i > 0 ? ' · تابعتم من حيث توقّف الفريق' : ''}</p><h2>${s.name}</h2></div></div><div class="meta"><span class="chip">⏱ نحو ${s.mins} دقائق</span>${i === 5 ? '<span class="chip">👤 تحدٍّ فردي</span>' : '<span class="chip">👥 التقدّم مشترك مع الفريق</span>'}<span class="chip">❌ الخطأ = +5 ث</span></div><p class="fact">${s.intro}</p><button class="btn" id="i-go">ابدأوا ←</button><p class="small" style="margin-bottom:0">🕹️ استخدم الدائرة أسفل اليسار للمشي (أو WASD) · اسحب الشاشة للالتفات · زر «تفاعل» أو E عند الاقتراب</p></div>`;
    o.classList.remove('hidden');
    $('#i-go').onclick = () => { J.audio.unlock(); J.audio.speakUnlock(); J.audio.sfx('tap'); o.classList.add('hidden'); res(); };
  });
}
function reveal(i) {
  return new Promise(res => {
    const s = STAGES[i], fin = E[s.final] || {}, o = $('#reveal');
    J.audio.sfx('stage'); J.releaseInput();
    o.innerHTML = `<div class="paper ov-card"><p class="kick">🎌 أحسنتم! اكتمل لغز ${s.name}</p><div class="hanko">${s.letter}</div><h2>حصل الفريق على الحرف «${s.letter}»</h2><p class="small">الخطوة الأخيرة حلّها: <b id="r-by"></b> · احتفظوا بالحرف، ستحتاجونه عند جبل فوجي.</p>${loaded && loaded.extraReveal ? loaded.extraReveal() : ''}<div class="fact">${loaded ? esc(loaded.fact) : ''}</div><button class="btn" id="r-go">${i < 4 ? 'إلى الغرفة التالية ←' : 'إلى جبل فوجي 🗻'}</button></div>`;
    $('#r-by').textContent = N.name(fin.by);
    o.classList.remove('hidden');
    $('#r-go').onclick = () => { J.audio.sfx('door'); o.classList.add('hidden'); res(); };
  });
}

/* ---------- HUD & feed ---------- */
function hud() {
  if (loaded) $('#obj').textContent = loaded.objective(E);
  const p = pens() + (loaded && loaded.idx === 5 ? J.fujiState().pens : 0);
  $('#hPen').textContent = p ? `+${p * 5}ث غرامات` : '';
  ui.renderLetters();
}
function renderFeed() {
  const list = Object.entries(E).filter(([k, e]) => e && (e.t === 'step' || e.t === 'pen')).sort((a, b) => b[1].at - a[1].at);
  const f = $('#feed'); f.innerHTML = '';
  list.slice(0, 4).forEach(([k, e]) => { const d = document.createElement('div'); d.className = 'fi' + (e.t === 'pen' ? ' pen' : ''); const b = document.createElement('b'); b.textContent = N.name(e.by) + ': '; d.append(b, document.createTextNode(e.t === 'pen' ? '⏱️ خطأ (+5 ث)' : '✓ ' + (e.lbl || ''))); f.appendChild(d); });
  list.forEach(([k, e]) => { if (seen.has(k)) return; seen.add(k); if (!firstSnap && e.t === 'step' && e.by !== N.uid && Date.now() - e.at < 20000) J.sub('الفريق', '', `${N.name(e.by)}: ${e.lbl || ''} ✨`, 2600); });
  firstSnap = false;
}
J.onFrame = () => {
  if (!loaded || !inGame) return;
  const st = E.start && E.start.at;
  if (st) { const fs = loaded.idx === 5 ? J.fujiState() : null; const ms = fs && fs.done ? fs.ms : Date.now() - st + (pens() + (fs ? fs.pens : 0)) * 5000; const t = fmt(ms); if ($('#hTime').textContent !== t) $('#hTime').textContent = t; }
  N.presence({ s: loaded.idx, x: +J.player.x.toFixed(2), z: +J.player.z.toFixed(2), r: +J.player.yaw.toFixed(2) });
  if (loaded.objective) { const o = loaded.objective(E); if ($('#obj').textContent !== o) $('#obj').textContent = o; }
};
$('#snd').onclick = () => { J.audio.unlock(); J.audio.setMuted(!J.audio.muted); $('#snd').textContent = J.audio.muted ? '🔇' : '🔊'; store.set('je.mute', J.audio.muted); };
$('#tslider').oninput = e => { if (loaded && loaded.setTime) loaded.setTime(e.target.value / 100); };

/* ---------- Fuji win & final ---------- */
J.fujiWin = async () => {
  const fs = J.fujiState(); if (fs.done) return;
  fs.done = true; fs.ms = Date.now() - E.start.at - (fs.pause || 0) + (pens() + fs.pens) * 5000; J.saveFuji();
  N.postResult({ ms: fs.ms, pens: pens() + fs.pens });
  $('#timebar').classList.add('hidden'); J.releaseInput(); J.player.lock = 1;
  const S = loaded; S.final = 0; S.setTime(1); $('#tslider').value = 100;
  J.audio.music('sunrise'); J.audio.sfx('stage');
  J.sub('راوي فوجي', 'ご来光だ…', 'أول ضوء للشمس فوق القمة…', 3800);
  await J.lookAtPoint(0, 30, -160, 2.4); await wait(2800);
  showFinal();
};
let unBoard = null, unRes = null;
function showFinal() {
  const fs = J.fujiState(), o = $('#final');
  $('#hud').classList.add('hidden'); $('#feed').innerHTML = ''; $('#joy').hidden = true; $('#prompt').hidden = true; $('#timebar').classList.add('hidden'); $('#help').classList.add('hidden');
  if (!loaded || loaded.idx !== 5) { const S = J.buildFuji(); J._building = null; J.setStage(S); loaded = S; S.final = 1; S.tm = 1; S.setTime(1); J.audio.music('sunrise'); }
  J.menuCam = (t, cam) => { const a = t * .05; cam.position.set(Math.sin(a) * 2.2, 3.3, 12.5 + Math.cos(a) * 1.2); cam.lookAt(Math.sin(a) * .8, 5.5, -14); };
  const me = N.name(N.uid) || '';
  o.innerHTML = `<div class="paper ov-card end-card"><p class="jp end-k">御来光</p><h2 class="end-t">🌅 وصلت إلى أول ضوء!</h2><p class="end-p"></p><p class="end-m">غورايكو – 御来光: أول ضوء للشمس يُرى من قمم الجبال، خصوصًا جبل فوجي.
خلال رحلتك اكتشفت كيف تتحول الأفكار البسيطة إلى ابتكارات عظيمة.
ومثل شروق يوم جديد، قد تكون فكرة صغيرة بداية لابتكار عظيم.</p><p class="end-c">أحسنت! لقد أكملت رحلتك بنجاح.</p><p class="end-r">🏆 ترقّب إعلان النتائج في مجموعة المسابقة! 🌸</p><div class="end-b" hidden><h3 style="margin:14px 0 4px;text-align:center">🏆 النتائج</h3><div class="small" style="text-align:center">وقتك النهائي (مع الغرامات): <b>${fmt(fs.ms)}</b></div><div class="scroll"><table class="board"><thead><tr><th>#</th><th>اللاعب</th><th>الفريق</th><th>الوقت</th></tr></thead><tbody id="f-board"><tr><td colspan="4" class="small">جارٍ التحميل…</td></tr></tbody></table></div></div></div>`;
  const ep = o.querySelector('.end-p'); ep.textContent = me; N.resolve([N.uid]).then(() => { ep.textContent = N.name(N.uid); }).catch(() => {});
  o.classList.remove('hidden');
  if (unBoard) unBoard();
  const eb = o.querySelector('.end-b'), er = o.querySelector('.end-r');
  if (unRes) unRes();
  unRes = N.onResults(open => {
    eb.hidden = !open; er.textContent = open ? '🏆 أُعلنت النتائج!' : '🏆 ترقّب إعلان النتائج في مجموعة المسابقة! 🌸';
    if (open && !unBoard) unBoard = N.onBoard(rows => renderBoard(rows, $('#f-board')));
    if (!open && unBoard) { unBoard(); unBoard = null; }
  });
}
async function renderBoard(rows, tb) {
  if (!tb) return;
  rows = rows.filter(r => r && typeof r.ms === 'number').sort((a, b) => a.ms - b.ms);
  if (N.mode === 'db' && Object.keys(teamsCache).length === 0) { try { const s = await N.db.collection('teams').limit(200).get(); s.docs.forEach(d => teamsCache[d.id] = d.data()); } catch (_) {} }
  await N.resolve(rows.map(r => r.uid));
  tb.innerHTML = '';
  if (!rows.length) { tb.innerHTML = '<tr><td colspan="4" class="small">لا نتائج بعد.</td></tr>'; return; }
  rows.forEach((r, i) => { const tr = document.createElement('tr'); if (r.uid === N.uid && r.team === N.team) tr.className = 'me'; [String(i + 1), N.name(r.uid), (teamsCache[r.team] && teamsCache[r.team].name) || (r.team === N.team ? teamName : r.team), fmt(r.ms)].forEach((v, k) => { const td = document.createElement('td'); td.textContent = v; if (k === 3) td.className = 'n'; tr.appendChild(td); }); tb.appendChild(tr); });
}

/* ---------- organizer dashboard (owner / editors only — participants never see it) ---------- */
function admin() {
  if (!isOrg()) return;
  $('#lobby').hidden = true; const A = $('#admin'); A.classList.remove('hidden');
  A.innerHTML = `<div class="adm paper">
  <div class="adm-h"><div><p class="jp" style="margin:0">管理 · KANRI</p><h2 style="margin:0">لوحة المنظّم</h2></div><button class="btn ghost" id="a-play">🎮 جرّب كلاعب</button></div>
  <div class="adm-grid">
   <section><h3>👥 المسجّلون <span id="a-pc" class="pill">0</span></h3><p class="hint">يظهر هنا كل من سجّل اسمه في الساحة. غيّر فريق أي لاعب من القائمة.</p><ul class="plist" id="a-players"><li class="small">لا أحد بعد.</li></ul></section>
   <section><h3>🎲 توزيع الفرق</h3><div class="row"><label class="small" for="a-size">عدد الأشخاص في كل فريق</label><input type="number" id="a-size" value="4" min="1" max="20" style="width:80px;text-align:center"></div><div class="row"><button class="btn" id="a-dist">🎲 وزّع الفرق عشوائيًا</button></div><p class="hint" id="a-dist-h">قبل بدء اللعبة: يعيد توزيع الجميع. بعد البدء: يوزّع المتأخرين فقط في فرق جديدة.</p>
    <div class="row"><button class="btn dark" id="a-start">🚀 ابدأ اللعبة لكل الفرق</button></div><p class="hint">يبدأ عدّاد كل فريق لحظة الضغط.</p></section>
  </div>
  <section><h3>🗾 تقدّم الفرق</h3><div class="tgrid" id="a-teams"><p class="small">لا فرق بعد — وزّع اللاعبين أولًا.</p></div></section>
  <div class="adm-grid">
   <section><h3>🏆 النتائج</h3><div class="row"><button class="btn" id="o-res">…</button></div><p class="hint" id="o-res-h"></p><div class="scroll"><table class="board"><thead><tr><th>#</th><th>اللاعب</th><th>الفريق</th><th>الوقت</th></tr></thead><tbody id="o-board"></tbody></table></div></section>
   <section><h3>💬 رسالة قروب واتساب (القطار)</h3><p class="hint">انشروها في قروب النادي قبل البدء.</p><pre class="wa" id="o-wa"></pre><div class="row"><button class="btn ghost" id="o-copy">نسخ الرسالة</button></div><p class="hint">الحلول: القطار B ← F ← 4، ومن أخذ البنتو: الطالب كين. كلمة القمة: غورايكو.</p></section>
  </div></div>`;
  $('#a-play').onclick = () => { J.asPlayer = true; A.classList.add('hidden'); $('#lobby').hidden = false; lobby(); };
  $('#o-wa').textContent = J.reportsText();
  $('#o-copy').onclick = async () => { try { await navigator.clipboard.writeText(J.reportsText()); ui.toast('نُسخت الرسالة.', 'good'); } catch (_) { const r = document.createRange(); r.selectNodeContents($('#o-wa')); const sl = getSelection(); sl.removeAllRanges(); sl.addRange(r); ui.toast('حدّد النص وانسخه يدويًا.'); } };
  // results toggle
  let resOpen = false; const rb = $('#o-res'), rh = $('#o-res-h');
  N.onResults(open => { resOpen = open; rb.textContent = open ? '🙈 إخفاء النتائج عن اللاعبين' : '📣 إعلان النتائج للاعبين'; rb.className = open ? 'btn ghost' : 'btn'; rh.textContent = open ? 'النتائج ظاهرة الآن لكل لاعب أنهى فوجي.' : 'النتائج مخفية عن اللاعبين — تظهر لهم فقط بعد «إعلان النتائج».'; });
  rb.onclick = async () => { rb.disabled = true; const ok = await N.setResults(!resOpen); rb.disabled = false; ui.toast(ok ? 'تم.' : 'تعذّر الحفظ.', ok ? 'good' : 'bad'); };
  let board = [];
  // players + teams
  let players = [], teams = [];
  const logs = {}, unLogs = {};
  const started = () => teams.some(t => t.startedAt);
  const drawPlayers = () => {
    $('#a-pc').textContent = players.length;
    const ul = $('#a-players'); if (!players.length) { ul.innerHTML = '<li class="small">لا أحد بعد — شاركوا الرابط مع المشاركين.</li>'; return; }
    const opts = `<option value="">— بدون فريق —</option>` + teams.map(t => `<option value="${t.id}">${esc(tLabel(t))}</option>`).join('');
    ul.innerHTML = players.map(p => `<li class="${p.team ? '' : 'free'}"><b>${esc(p.name || 'لاعب')}</b><select data-p="${p.id}">${opts}</select><button class="x" data-x="${p.id}" title="حذف" aria-label="حذف ${esc(p.name || '')}">✕</button></li>`).join('');
    ul.querySelectorAll('select').forEach(sel => { const p = players.find(q => q.id === sel.dataset.p); sel.value = p.team && teams.some(t => t.id === p.team) ? p.team : ''; sel.onchange = () => movePlayer(p, sel.value); });
    ul.querySelectorAll('[data-x]').forEach(b => b.onclick = async () => { const p = players.find(q => q.id === b.dataset.x); if (b.dataset.sure) { await movePlayer(p, ''); N.removePlayer(p.id); } else { b.dataset.sure = 1; b.textContent = 'متأكد؟'; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = '✕'; } }, 2500); } });
  };
  const membersOf = code => players.filter(p => p.team === code).map(p => ({ id: p.id, name: p.name || 'لاعب' }));
  const syncMembers = codes => Promise.all([...new Set(codes)].filter(Boolean).map(c => N.patchTeam(c, { members: membersOf(c) })));
  async function movePlayer(p, code) { const old = p.team; p.team = code || null; await N.assign(p.id, code); await syncMembers([old, code]); }
  const drawTeams = () => {
    const box = $('#a-teams'); if (!box) return;
    if (!teams.length) { box.innerHTML = '<p class="small">لا فرق بعد — وزّع اللاعبين أولًا.</p>'; return; }
    box.innerHTML = teams.map(t => {
      const lg = logs[t.id] || {}, st = Math.min(6, t.stage || 0), pen = Object.values(lg).filter(e => e && e.t === 'pen').length, start = lg.start && lg.start.at;
      const fin = board.filter(r => r.team === t.id).length, mem = t.members || [];
      const steps = STAGES.map((S2, k) => `<i class="${k < st ? 'done' : k === st && start ? 'now' : ''}" title="${S2.name}">${S2.ic}</i>`).join('');
      return `<div class="tcard"><div class="th"><b>${esc(tLabel(t))}</b><span class="jp">${esc(t.jp || '')}</span></div><div class="steps">${steps}</div><div class="tmeta"><span>${start ? '⏱ <b data-start="' + start + '" data-pen="' + pen + '">' + fmt(Date.now() - start + pen * 5000) + '</b>' : '⏸ لم يبدأ'}</span><span>❌ ${pen} غرامة</span><span>🗻 ${fin}/${mem.length}</span></div><div class="tmem">${mem.map(m => `<span class="chip">${esc(m.name)}</span>`).join('') || '<span class="small">بلا أعضاء</span>'}</div>${start ? '' : `<div class="row"><button class="btn ghost" data-st="${t.id}">▶ ابدأ هذا الفريق</button><button class="btn ghost" data-del="${t.id}">حذف</button></div>`}</div>`;
    }).join('');
    box.querySelectorAll('[data-st]').forEach(b => b.onclick = () => N.startTeam(b.dataset.st));
    box.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'متأكد؟'; return; } const code = b.dataset.del; await Promise.all(players.filter(p => p.team === code).map(p => N.assign(p.id, null))); N.deleteTeam(code); });
  };
  setInterval(() => document.querySelectorAll('#a-teams [data-start]').forEach(el => { el.textContent = fmt(Date.now() - +el.dataset.start + +el.dataset.pen * 5000); }), 1000);
  N.onPlayers(l => { players = l; drawPlayers(); });
  N.onBoard(rows => { board = rows; renderBoard(rows, document.getElementById('o-board')); drawTeams(); });

  N.listTeams(l => {
    teams = l.slice().sort((a, b) => (a.at || 0) - (b.at || 0)); teamsCache = {}; l.forEach(t => teamsCache[t.id] = t);
    l.forEach(t => { if (!unLogs[t.id]) unLogs[t.id] = N.onTeamLog(t.id, o => { logs[t.id] = o; drawTeams(); }); });
    Object.keys(unLogs).forEach(k => { if (!l.some(t => t.id === k)) { unLogs[k](); delete unLogs[k]; delete logs[k]; } });
    drawTeams(); drawPlayers();
  });
  // distribute
  const db = $('#a-dist');
  db.onclick = async () => {
    const k = Math.max(1, Math.min(20, +$('#a-size').value || 4));
    const all = !started(), pool = (all ? players : players.filter(p => !p.team || !teams.some(t => t.id === p.team))).slice();
    if (!pool.length) return ui.toast(all ? 'لا يوجد لاعبون مسجّلون بعد.' : 'كل اللاعبين موزّعون.');
    if (all && teams.length && !db.dataset.sure) { db.dataset.sure = 1; db.textContent = '⚠️ اضغط مرة ثانية لإعادة توزيع الجميع'; setTimeout(() => { delete db.dataset.sure; db.textContent = '🎲 وزّع الفرق عشوائيًا'; }, 3000); return; }
    delete db.dataset.sure; db.disabled = true; db.textContent = 'جارٍ التوزيع…';
    try {
      if (all) await Promise.all(teams.map(t => N.deleteTeam(t.id)));
      for (let i = pool.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [pool[i], pool[j]] = [pool[j], pool[i]]; }
      const n = Math.max(1, Math.ceil(pool.length / k)), used = new Set(all ? [] : teams.map(t => t.name));
      const names = TEAM_NAMES.filter(t => !used.has(t[0])).sort(() => Math.random() - .5);
      const groups = Array.from({ length: n }, () => []); pool.forEach((p, i) => groups[i % n].push(p));
      const now = Date.now();
      for (let g = 0; g < n; g++) {
        const [nm, jp, ic] = names[g % names.length] || ['Team ' + (g + 1), 'チーム', '🎌'], code = N.newCode();
        const name = names.length > g ? nm : nm + ' ' + (g + 1);
        await N.putTeam(code, { name, jp, ic, at: now + g, by: N.uid, stage: 0, members: groups[g].map(p => ({ id: p.id, name: p.name || 'لاعب' })) });
        await Promise.all(groups[g].map(p => N.assign(p.id, code)));
      }
      ui.toast(`تم توزيع ${pool.length} لاعب على ${n} فرق.`, 'good');
    } catch (_) { ui.toast('تعذّر التوزيع — حاول مرة ثانية.', 'bad'); }
    db.disabled = false; db.textContent = '🎲 وزّع الفرق عشوائيًا';
  };
  const sb = $('#a-start');
  sb.onclick = async () => { const ready = teams.filter(t => !t.startedAt && (t.members || []).length); if (!ready.length) return ui.toast('لا فرق جاهزة للبدء.'); if (!sb.dataset.sure) { sb.dataset.sure = 1; sb.textContent = `⚠️ تأكيد: ابدأ ${ready.length} فرق الآن`; setTimeout(() => { delete sb.dataset.sure; sb.textContent = '🚀 ابدأ اللعبة لكل الفرق'; }, 3000); return; } delete sb.dataset.sure; sb.textContent = '🚀 ابدأ اللعبة لكل الفرق'; await Promise.all(ready.map(t => N.startTeam(t.id))); ui.toast('انطلقت اللعبة! 🎌', 'good'); };
}

/* ---------- boot ---------- */
(async () => {
  J.init($('#gl'));
  J.audio.muted = !!store.get('je.mute'); $('#snd').textContent = J.audio.muted ? '🔇' : '🔊';
  await Promise.race([Promise.all(["700 48px Tajawal", "700 48px 'Shippori Mincho'", "700 48px 'Aref Ruqaa'"].map(f => document.fonts.load(f, 'غورايكو 渋谷駅 味噌野菜ラーメン'))).catch(() => {}), wait(3500)]);
  menuScene();
  await N.init();
  lobby();
})();
}
