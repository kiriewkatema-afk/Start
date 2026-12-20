// Тестова заміна Firebase Auth. Режим задає globalThis.__AUTH: "staff" | "guest" | "none"
const A = globalThis.__FBA || (globalThis.__FBA = { currentUser: null, cb: [] });
const fire = () => A.cb.forEach(f => f(A.currentUser));
export const getAuth = () => A;
export const initializeAuth = () => ({ currentUser: null });
export const inMemoryPersistence = {};
export const onAuthStateChanged = (a, cb) => {
  A.cb.push(cb);
  setTimeout(() => {
    const m = globalThis.__AUTH || "staff";
    if (!A.currentUser && m == "staff") A.currentUser = { email: "test@shelfy.local", uid: "u-test" };
    if (!A.currentUser && m == "guest") A.currentUser = { uid: "guest-test", isAnonymous: true };
    cb(A.currentUser);
  });
  return () => {};
};
export const signInWithEmailAndPassword = async (a, e) => { A.currentUser = { email: e, uid: "u-test" }; fire(); return { user: A.currentUser } };
export const signInAnonymously = async () => { A.currentUser = { uid: "guest-test", isAnonymous: true }; fire(); return { user: A.currentUser } };
export const signOut = async () => { A.currentUser = null; fire() };
export const createUserWithEmailAndPassword = async (a, e) => ({ user: { uid: "u" + Math.random().toString(36).slice(2, 8), email: e } });
export const sendPasswordResetEmail = async () => {};
