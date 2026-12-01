/* Japan Escape — shared state: db (durable team log), room (live presence), user (ids/names). Falls back to a local solo mode. */
(() => {
const J = window.JE = window.JE || {};
const N = J.net = { mode: 'local', uid: 'me', db: null, room: null, user: null, team: null, troom: null, canWrite: true, owner: false, editor: false };
const timeout = (ms, v) => new Promise(r => setTimeout(() => r(v), ms));
/* Firebase: Firestore = teams / players / board, Realtime Database = live positions. */
N.init = async () => {
  const cfg = window.FIREBASE_CONFIG;
  if (!window.firebase || !cfg || !cfg.apiKey || /PASTE/.test(cfg.apiKey)) { N.uid = 'me'; return N.mode; }
  try {
    firebase.initializeApp(cfg);
    const cred = await Promise.race([firebase.auth().signInAnonymously(), timeout(12000, null)]);
    const u = (cred && cred.user) || firebase.auth().currentUser;
    if (!u) throw new Error('auth');
    N.uid = u.uid; N.db = firebase.firestore(); N.rtdb = cfg.databaseURL ? firebase.database() : null;
    N.mode = 'db';
    try { const a = await N.db.doc('admins/' + N.uid).get(); N.owner = a.exists; } catch (_) {}
  } catch (e) { N.uid = N.uid || 'me'; N.mode = 'local'; N.fbError = true; }
  return N.mode;
};
/* organizer login: the password is checked by the security rules against secret/admin (never in the code) */
N.adminLogin = async (pw) => {
  if (!N.ready()) return false;
  try { await N.db.doc('admins/' + N.uid).set({ pw: String(pw), at: Date.now() }); N.owner = true; return true; } catch (_) { return false; }
};
N.ready = () => N.mode === 'db';
N.short = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };

/* names: only ids are stored; resolved from players/{id} */
const nameCache = {};
N.name = (id) => {
  if (!id) return 'لاعب';
  if (id === N.uid) return nameCache[id] || 'أنت';
  return nameCache[id] || 'زميل';
};
N.resolve = async (ids) => {
  ids = [...new Set(ids.filter(i => i && !(i in nameCache)))];
  if (!ids.length || !N.ready()) return false;
  let ch = false;
  await Promise.all(ids.slice(0, 40).map(async i => { try { const d = await N.db.doc('players/' + i).get(); const n = d.exists && d.data().name; if (n) { nameCache[i] = String(n).split(' ')[0]; ch = true; } else nameCache[i] = nameCache[i] || ''; } catch (_) {} }));
  return ch;
};

/* ---------- teams ---------- */
const local = { teams: {}, logs: {}, board: {}, subs: [] };
const lfire = () => local.subs.forEach(f => f());
N.listTeams = (cb) => {
  if (!N.ready()) { const f = () => cb(Object.entries(local.teams).map(([id, d]) => ({ id, ...d }))); local.subs.push(f); f(); return () => {}; }
  return N.db.collection('teams').orderBy('at', 'desc').limit(80).onSnapshot(s => cb(s.docs.map(d => ({ id: d.id, ...d.data() }))), () => cb([]));
};
N.createTeam = async (name) => {
  const code = Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[(Math.random() * 32) | 0]).join('');
  const doc = { name: String(name).slice(0, 28), at: Date.now(), by: N.uid, stage: 0 };
  if (N.ready()) await N.db.doc('teams/' + code).set(doc); else { local.teams[code] = doc; lfire(); }
  return code;
};
N.getTeam = async (code) => {
  if (!/^[A-Z0-9]{4}$/.test(code)) return null;
  if (!N.ready()) return local.teams[code] || null;
  try { const s = await N.db.doc('teams/' + code).get(); return s.exists ? s.data() : null; } catch (_) { return null; }
};
N.setTeamStage = async (n) => {
  if (!N.team) return;
  if (!N.ready()) { if (local.teams[N.team]) local.teams[N.team].stage = Math.max(local.teams[N.team].stage || 0, n); return; }
  try { await N.db.doc('teams/' + N.team).update({ stage: n }); } catch (_) {}
};


/* ---------- players (registered in the lobby, assigned to teams by the organizer) ---------- */
N.setNames = (o) => { Object.entries(o || {}).forEach(([id, n]) => { if (id && n) nameCache[id] = String(n).slice(0, 24); }); };
N.register = async (name) => {
  name = String(name || '').trim().slice(0, 24); if (!name) return false;
  nameCache[N.uid] = name;
  if (!N.ready()) return true;
  const ref = N.db.doc('players/' + N.uid);
  try { const s = await ref.get(); if (s.exists) await ref.update({ name }); else await ref.set({ name, at: Date.now(), team: null }); return true; } catch (_) { return false; }
};
N.onMe = (cb) => N.ready() ? N.db.doc('players/' + N.uid).onSnapshot(d => cb(d.exists ? d.data() : null), () => cb(null)) : (cb(null), () => {});
N.onPlayers = (cb) => N.ready() ? N.db.collection('players').orderBy('at', 'asc').limit(400).onSnapshot(s => { const l = s.docs.map(d => ({ id: d.id, ...d.data() })); N.setNames(Object.fromEntries(l.map(p => [p.id, p.name]))); cb(l); }, () => cb([])) : (cb([]), () => {});
N.assign = async (uid, team) => { try { await N.db.doc('players/' + uid).update({ team: team || null }); return true; } catch (_) { return false; } };
N.removePlayer = async (uid) => { try { await N.db.doc('players/' + uid).delete(); return true; } catch (_) { return false; } };
N.newCode = () => Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[(Math.random() * 32) | 0]).join('');
N.putTeam = async (code, doc) => { try { await N.db.doc('teams/' + code).set(doc); return true; } catch (_) { return false; } };
N.patchTeam = async (code, patch) => { try { await N.db.doc('teams/' + code).update(patch); return true; } catch (_) { return false; } };
N.deleteTeam = async (code) => { try { await N.db.doc('teams/' + code).delete(); return true; } catch (_) { return false; } };
N.onTeam = (code, cb) => N.ready() ? N.db.doc('teams/' + code).onSnapshot(d => cb(d.exists ? d.data() : null), () => {}) : (cb(local.teams[code] || null), () => {});
N.onTeamLog = (code, cb) => N.db.collection('teams/' + code + '/log').onSnapshot(s => { const o = {}; s.docs.forEach(d => o[d.id] = d.data()); cb(o); }, () => {});
N.startTeam = async (code) => { const at = Date.now(); try { await N.db.doc('teams/' + code + '/log/start').set({ t: 'start', by: N.uid, at }); await N.db.doc('teams/' + code).update({ startedAt: at }); return true; } catch (_) { return false; } };

/* ---------- team log (events) ---------- */
let unsubLog = null, E = {};
N.events = () => E;
N.openTeam = (code, onEvents) => {
  N.team = code; E = {};
  if (unsubLog) unsubLog();
  if (!N.ready()) { const lg = local.logs[code] = local.logs[code] || {}; E = lg; N._lcb = () => onEvents(E); onEvents(E); unsubLog = null; return; }
  let timer = setTimeout(() => J.ui && J.ui.toast('تعذّر الوصول إلى بيانات الفريق بعد — نحاول مجددًا…', 'warn'), 10000);
  unsubLog = N.db.collection('teams/' + code + '/log').onSnapshot(s => {
    if (!s.metadata.fromCache) clearTimeout(timer);
    const o = {}; s.docs.forEach(d => { o[d.id] = d.data(); }); E = o; onEvents(E);
  }, (e) => { clearTimeout(timer); J.ui && J.ui.toast('انقطع الاتصال ببيانات الفريق. أعد فتح الصفحة.', 'warn'); });
};
const writing = new Set();
N.ev = async (id, data) => {
  if (E[id] || writing.has(id)) return false;
  const d = { ...data, by: N.uid, at: Date.now() };
  if (!N.ready()) { E[id] = d; N._lcb && N._lcb(); return true; }
  writing.add(id);
  try { await N.db.doc('teams/' + N.team + '/log/' + id).set(d); return true; }
  catch (e) { J.ui && J.ui.toast(e && (e.code === 'quota_exceeded' || e.code === 'resource-exhausted') ? 'امتلأت قاعدة البيانات — راجع المنظّم.' : 'لم يُحفظ — تحقق من الاتصال.', 'warn'); return false; }
  finally { writing.delete(id); }
};
N.penalty = (st) => N.ev('p.' + st + '.' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), { t: 'pen', st });

/* ---------- leaderboard ---------- */
N.postResult = async (r) => {
  const id = N.team + '-' + N.short(N.uid);
  const d = { ...r, team: N.team, uid: N.uid, at: Date.now() };
  if (!N.ready()) { local.board[id] = d; return; }
  try { await N.db.doc('board/' + id).set(d); } catch (_) {}
};
N.onBoard = (cb) => {
  if (!N.ready()) { cb(Object.values(local.board)); return () => {}; }
  return N.db.collection('board').orderBy('ms', 'asc').limit(200).onSnapshot(s => cb(s.docs.map(d => d.data())), () => cb([]));
};
// results visibility — only the organizer (owner/editor) can flip config/results
N.onResults = (cb) => {
  if (!N.ready()) { cb(!!local.resultsOpen); return () => {}; }
  return N.db.doc('config/results').onSnapshot(d => cb(!!(d.exists && d.data().open)), () => cb(false));
};
N.setResults = async (open) => {
  if (!N.ready()) { local.resultsOpen = open; return true; }
  try { await N.db.doc('config/results').set({ open, at: Date.now() }); return true; } catch (_) { return false; }
};
N.myResult = async () => {
  const id = N.team + '-' + N.short(N.uid);
  if (!N.ready()) return local.board[id] || null;
  try { const s = await N.db.doc('board/' + id).get(); return s.exists ? s.data() : null; } catch (_) { return null; }
};

/* ---------- live presence (Realtime Database: rooms/<team>/<uid>) ---------- */
let roomRef = null, meRef = null;
N.joinRoom = async (code, onPeers) => {
  if (!N.rtdb) return;
  try { if (roomRef) roomRef.off(); if (meRef) meRef.remove(); } catch (_) {}
  roomRef = N.rtdb.ref('rooms/' + code); meRef = roomRef.child(N.uid);
  try { meRef.onDisconnect().remove(); meRef.set({ id: N.uid, at: Date.now() }); } catch (_) {}
  N.troom = true;
  roomRef.on('value', snap => {
    const v = snap.val() || {}, now = Date.now();
    onPeers(Object.entries(v).filter(([, p]) => p && now - (p.at || 0) < 120000).map(([id, p]) => ({ peer: id, isMe: id === N.uid, kind: 'viewer', by: id, presence: p })));
  }, () => {});
};
let lastP = 0, pend = null;
const pushP = () => { if (!pend || !meRef) return; const d = { ...pend, at: Date.now() }; pend = null; lastP = performance.now(); meRef.set(d).catch(() => {}); };
N.presence = (p) => {
  if (!meRef) return;
  pend = { ...p, id: N.uid };
  if (performance.now() - lastP > 220) pushP();
};
setInterval(pushP, 300);
setInterval(() => { if (meRef && !pend) meRef.update({ at: Date.now() }).catch(() => {}); }, 30000);
})();
