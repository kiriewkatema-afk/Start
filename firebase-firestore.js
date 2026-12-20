// Тестова заміна Firestore: дані в пам'яті сторінки, початкові — з globalThis.__SEED = {колекція: {id: документ}}
const F = globalThis.__FBF || (globalThis.__FBF = { db: {}, subs: [], writes: [] });
if (!F.init) { F.init = 1; const s = globalThis.__SEED || {}; for (const c in s) F.db[c] = new Map(Object.entries(s[c])) }
const AU = Symbol("au"), AR = Symbol("ar"), INC = Symbol("inc");
const st = c => F.db[c] || (F.db[c] = new Map());
export const arrayUnion = (...v) => ({ [AU]: v });
export const arrayRemove = (...v) => ({ [AR]: v });
export const increment = n => ({ [INC]: n });
const plain = v => v && typeof v == "object" && !Array.isArray(v) && v[AU] === undefined && v[AR] === undefined && v[INC] === undefined;
const mg = (cur, d, deep) => { for (const k in d) { const v = d[k]; cur[k] = v && v[INC] != null ? Math.round(((+cur[k] || 0) + v[INC]) * 1e9) / 1e9 : v && v[AU] ? [...new Set([...(cur[k] || []), ...v[AU]])] : v && v[AR] ? (cur[k] || []).filter(x => !v[AR].includes(x)) : Array.isArray(v) ? [...v] : deep && plain(v) && plain(cur[k]) ? mg({ ...cur[k] }, v, 1) : plain(v) ? mg({}, v, 0) : v } return cur };
const apply = (ref, d, o) => { const m = st(ref.c), old = m.get(ref.id) || {}; F.writes.push({ c: ref.c, id: ref.id, d }); m.set(ref.id, mg(o && o.merge ? { ...old } : {}, d, !!(o && o.merge))) };
const emit = () => setTimeout(() => F.subs.forEach(f => f()));
export const initializeFirestore = () => ({});
export const getFirestore = () => ({});
export const persistentLocalCache = () => ({});
export const persistentMultipleTabManager = () => ({});
export const collection = (db, ...p) => ({ c: p.join("/"), col: 1 });
export const doc = (db, ...p) => ({ c: p.slice(0, -1).join("/"), id: p[p.length - 1] });
export const orderBy = (f, d) => ({ ob: f, d });
export const limit = n => ({ lim: n });
export const where = (f, op, v) => ({ wf: f, op, v });
export const query = (r, ...m) => ({ ...r, mods: m });
const ops = { ">=": (a, b) => a >= b, "<=": (a, b) => a <= b, "==": (a, b) => a == b, "<": (a, b) => a < b, ">": (a, b) => a > b };
const run = ref => { let ds = [...st(ref.c)].map(([id, d]) => ({ id, data: () => ({ ...d }) })); for (const o of ref.mods || []) { if (o.wf) ds = ds.filter(d => ops[o.op](d.data()[o.wf], o.v)); if (o.ob) ds.sort((a, b) => (a.data()[o.ob] - b.data()[o.ob]) * (o.d == "desc" ? -1 : 1)); if (o.lim) ds = ds.slice(0, o.lim) } return ds };
export const getDocs = async ref => { const docs = run(ref).map(d => ({ ...d, ref: { c: ref.c, id: d.id } })); return { docs, empty: !docs.length, size: docs.length } };
export const getDoc = async r => { const m = st(r.c); return { id: r.id, exists: () => m.has(r.id), data: () => m.has(r.id) ? { ...m.get(r.id) } : undefined } };
export const getCountFromServer = async ref => ({ data: () => ({ count: run(ref).length }) });
export const setDoc = async (r, d, o) => { apply(r, d, o); emit() };
export const updateDoc = async (r, d) => { apply(r, d, { merge: true }); emit() };
export const deleteDoc = async r => { st(r.c).delete(r.id); emit() };
export const writeBatch = () => { const q = []; return { set: (r, d, o) => q.push(() => apply(r, d, o)), update: (r, d) => q.push(() => apply(r, d, { merge: true })), delete: r => q.push(() => st(r.c).delete(r.id)), commit: async () => { q.forEach(f => f()); emit() } } };
export const onSnapshot = (ref, a, b) => {
  const cb = typeof a == "function" ? a : b, md = { fromCache: false, hasPendingWrites: false };
  const f = () => { const m = st(ref.c); if (ref.col) { const docs = run(ref); cb({ docs, empty: !docs.length, size: docs.length, metadata: md, docChanges: () => [] }) } else cb({ id: ref.id, exists: () => m.has(ref.id), data: () => m.has(ref.id) ? { ...m.get(ref.id) } : undefined, metadata: md }) };
  F.subs.push(f); setTimeout(f);
  return () => { const i = F.subs.indexOf(f); if (i >= 0) F.subs.splice(i, 1) };
};
