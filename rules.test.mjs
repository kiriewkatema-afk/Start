// Перевірка правил Firestore в емуляторі: npm run test:rules  (потрібна Java)
import { initializeTestEnvironment, assertSucceeds, assertFails } from "@firebase/rules-unit-testing";
import { doc, setDoc, getDoc, deleteDoc, increment } from "firebase/firestore";
import fs from "node:fs";

const env = await initializeTestEnvironment({ projectId: "shelfy-test", firestore: { rules: fs.readFileSync("firestore.rules", "utf8") } });
await env.withSecurityRulesDisabled(async c => {
  const db = c.firestore();
  await setDoc(doc(db, "users/adm"), { role: "admin" });
  await setDoc(doc(db, "users/ed"), { role: "editor" });
  await setDoc(doc(db, "users/vw"), { role: "viewer" });
  await setDoc(doc(db, "rows/s1"), { name: "Тест", qty: 5 });
  await setDoc(doc(db, "meta/app"), { guest: { max: 2 } });
});
const adm = env.authenticatedContext("adm", { email: "a@x.ua" }).firestore();
const ed = env.authenticatedContext("ed", { email: "e@x.ua" }).firestore();
const vw = env.authenticatedContext("vw", { email: "v@x.ua" }).firestore();
const gst = env.authenticatedContext("g1", { firebase: { sign_in_provider: "anonymous" } }).firestore();
let n = 0, bad = 0;
const t = async (name, p) => { n++; try { await p; console.log("  ✓ " + name) } catch (e) { bad++; console.log("  ✗ " + name + ": " + e.message.split("\n")[0]) } };
const act = (o = {}) => ({ uid: "g1", rid: "s1", name: "Тест", unit: "Л", room: "r1", shelf: "1", sec: "", delta: -1, who: "Гість", note: "", status: "pending", ts: Date.now(), q0: 5, kind: "take", ...o });

console.log("Документи й фото");
const file = { rid: "s1", name: "coa.pdf", type: "application/pdf", size: 10, data: "data:application/pdf;base64,AA", k: "CoA", t: Date.now(), u: "e@x.ua" };
await t("редактор додає файл", assertSucceeds(setDoc(doc(ed, "files/f1"), file)));
await t("гість читає файл", assertSucceeds(getDoc(doc(gst, "files/f1"))));
await t("гість не може додати файл", assertFails(setDoc(doc(gst, "files/f2"), file)));
await t("«Лише перегляд» не може додати файл", assertFails(setDoc(doc(vw, "files/f2"), file)));
await t("не можна додати файл невідомого типу", assertFails(setDoc(doc(ed, "files/f3"), { ...file, type: "text/html" })));
await t("не можна додати файл понад 1 МБ", assertFails(setDoc(doc(ed, "files/f4"), { ...file, data: "x".repeat(1000001) })));
await t("редактор видаляє файл", assertSucceeds(deleteDoc(doc(ed, "files/f1"))));

console.log("Журнал помилок");
const er = { m: "TypeError", st: "", src: "app.js:1", u: "g1", ua: "test", scr: "390×844", t: Date.now(), n: increment(1), v: "2.0" };
await t("гість записує помилку", assertSucceeds(setDoc(doc(gst, "errors/e1"), er, { merge: true })));
await t("повторна помилка збільшує лічильник", assertSucceeds(setDoc(doc(gst, "errors/e1"), er, { merge: true })));
await t("не можна записати зайві поля", assertFails(setDoc(doc(gst, "errors/e2"), { ...er, x: 1 })));
await t("гість не читає журнал помилок", assertFails(getDoc(doc(gst, "errors/e1"))));
await t("редактор не читає журнал помилок", assertFails(getDoc(doc(ed, "errors/e1"))));
await t("адмін читає журнал помилок", assertSucceeds(getDoc(doc(adm, "errors/e1"))));
await t("адмін очищує журнал помилок", assertSucceeds(deleteDoc(doc(adm, "errors/e1"))));

console.log("Заявки гостей");
await t("звичайна заявка проходить", assertSucceeds(setDoc(doc(gst, "actions/a1"), act())));
await t("бронь проходить", assertSucceeds(setDoc(doc(gst, "actions/a2"), act({ kind: "reserve", until: "2027-01-10" }))));
await t("більше за ліміт гостя — відхилено", assertFails(setDoc(doc(gst, "actions/a3"), act({ delta: -3 }))));
await t("додатна кількість — відхилено", assertFails(setDoc(doc(gst, "actions/a4"), act({ delta: 1 }))));
await t("неіснуюча позиція — відхилено", assertFails(setDoc(doc(gst, "actions/a5"), act({ rid: "nope" }))));
await t("підроблена дата — відхилено", assertFails(setDoc(doc(gst, "actions/a6"), act({ ts: Date.now() - 864e5 }))));
await t("зайве поле — відхилено", assertFails(setDoc(doc(gst, "actions/a7"), act({ hack: 1 }))));
await t("занадто довгий коментар — відхилено", assertFails(setDoc(doc(gst, "actions/a8"), act({ note: "x".repeat(201) }))));
await t("заявка від чужого імені — відхилено", assertFails(setDoc(doc(gst, "actions/a9"), act({ uid: "other" }))));

console.log("Склад (без змін)");
await t("гість читає позиції", assertSucceeds(getDoc(doc(gst, "rows/s1"))));
await t("гість не змінює позиції", assertFails(setDoc(doc(gst, "rows/s1"), { qty: 0 }, { merge: true })));
await t("редактор змінює мінімум і GHS", assertSucceeds(setDoc(doc(ed, "rows/s1"), { minq: 2, ghs: ["02"], natt: increment(1) }, { merge: true })));

await env.cleanup();
console.log(`\nПравила: ${n - bad} з ${n} перевірок пройдено`);
process.exit(bad ? 1 : 0);
