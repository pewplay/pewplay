// Finto SDK Firebase (app + auth + database) per provare il multiplayer tra due pagine senza rete.
const bc = new BroadcastChannel('fakefb');
const DB = {};
const listeners = [];
const uid = 'u' + Math.random().toString(36).slice(2, 8);
const clone = v => (v === undefined ? null : JSON.parse(JSON.stringify(v)));
const split = p => p.split('/').filter(Boolean);
function getP(path) { let o = DB; for (const k of split(path)) { if (o == null || typeof o !== 'object') return null; o = o[k]; } return o === undefined ? null : o; }
function setP(path, val) {
  const ks = split(path); let o = DB;
  for (let i = 0; i < ks.length - 1; i++) { if (typeof o[ks[i]] !== 'object' || o[ks[i]] === null) o[ks[i]] = {}; o = o[ks[i]]; }
  const last = ks[ks.length - 1];
  if (val === null || val === undefined) delete o[last]; else o[last] = val;
}
function ts(v) { if (v && typeof v === 'object') { if (v['.sv'] === 'timestamp') return Date.now(); const o = Array.isArray(v) ? [] : {}; for (const k in v) o[k] = ts(v[k]); return o; } return v; }
let pending = false;
function schedule() { if (!pending) { pending = true; setTimeout(() => { pending = false; fire(); }, 0); } }
function snap(path, v, key) { return { key: key || split(path).pop(), val: () => clone(v), exists: () => v != null, forEach(fn) { if (v && typeof v === 'object') for (const k of Object.keys(v)) fn(snap(path + '/' + k, v[k], k)); } }; }
function fire() {
  for (const l of listeners.slice()) {
    if (l.off) continue;
    if (l.type === 'value') { const v = l.path === '.info/serverTimeOffset' ? 0 : getP(l.path); const s = JSON.stringify(v); if (s !== l.last) { l.last = s; l.cb(snap(l.path, v)); } }
    else { const o = getP(l.path) || {}; for (const k of Object.keys(o)) if (!l.seen.has(k)) { l.seen.add(k); l.cb(snap(l.path + '/' + k, o[k], k)); } }
  }
}
function apply(path, val, send) { const v = ts(clone(val)); setP(path, v); if (send) bc.postMessage({ path, v }); schedule(); }
bc.onmessage = m => {
  const d = m.data;
  if (d.req) { bc.postMessage({ full: DB }); return; }
  if (d.full) { for (const k of Object.keys(d.full)) if (!(k in DB)) DB[k] = d.full[k]; else Object.assign(DB[k], d.full[k]); schedule(); return; }
  setP(d.path, d.v); schedule();
};
bc.postMessage({ req: 1 });
function listen(type, ref, cb) { const l = { type, path: ref.path, cb, seen: new Set() }; listeners.push(l); schedule(); return () => { l.off = true; }; }
export const initializeApp = (c, name) => ({ name });
export const getApps = () => [];
export const getAuth = () => ({ currentUser: null });
export const signInAnonymously = async () => { await new Promise(r => setTimeout(r, 60)); return { user: { uid } }; };
export const getDatabase = () => ({});
export const ref = (db, path) => ({ path });
export const onValue = (r, cb) => listen('value', r, cb);
export const onChildAdded = (r, cb) => listen('child', r, cb);
export const set = async (r, v) => apply(r.path, v, true);
export const update = async (r, o) => { for (const k of Object.keys(o)) apply(r.path + '/' + k, o[k], true); };
export const remove = async r => apply(r.path, null, true);
export const get = async r => snap(r.path, clone(getP(r.path)));
export const push = async (r, v) => { const k = 'e' + Date.now() + Math.random().toString(36).slice(2, 6); apply(r.path + '/' + k, v, true); return { key: k }; };
export const runTransaction = async (r, fn) => { const nv = fn(clone(getP(r.path))); if (nv === undefined) return { committed: false }; apply(r.path, nv, true); return { committed: true }; };
export const onDisconnect = () => ({ remove: async () => {}, cancel: async () => {}, set: async () => {} });
export const serverTimestamp = () => ({ '.sv': 'timestamp' });
export const query = r => r;
export const orderByChild = () => 0;
export const limitToFirst = () => 0;
