// Тестові дані для автотестів
const n = Date.now(), d = 864e5;
const rows = {
  s1: { ord: 1, room: "r1", shelf: "1", sec: "A", type: "Сорбент", name: "Capto Butyl", pack: "Тара від виробника", status: "Новий", qty: 2, unit: "Л", exp: "2027-12-31", natt: 1 },
  s2: { ord: 2, room: "r1", shelf: "2", sec: "B", type: "Сорбент", name: "Capto Butyl", pack: "Тара від виробника", status: "Новий", qty: 1, unit: "Л", exp: "2024-05-31" },
  s3: { ord: 3, room: "r1", shelf: "1", type: "Робочий Розчин", name: "Ацетонітрил 31%", pack: "Бутиль 2 Л", status: "Новий", qty: 1.5, unit: "Л", ghs: ["02", "07"], minq: 2 },
  s4: { ord: 4, room: "r1", shelf: "1", type: "Концентрат", name: "Пероксид водню 30%", pack: "Бутиль 1 Л", status: "Новий", qty: 0.6, unit: "Л", ghs: ["03"] },
  s5: { ord: 5, room: "r1", shelf: "2", type: "Сорбент", name: "Daisogel", pack: "Бутиль 1 Л", status: "Цикл 3", qty: 0.9, unit: "Л", cycmax: 10 },
  s6: { ord: 6, room: "r2", shelf: "1", type: "Матеріали", name: "Віали 2 мл", pack: "Тара від виробника", status: "Новий", qty: 500, unit: "шт" }
};
const log = {};
let k = 0, q = 1.5;
for (let i = 1; i <= 20; i++) { const amt = 0.1; log["l" + k++] = { t: n - i * 3 * d, u: "test@shelfy.local", a: "qty", id: "s3", n: "Ацетонітрил 31%", rm: "r1", sh: "1", f: "qty", fr: Math.round((q + amt) * 100) / 100, to: q, un: "Л" }; q = Math.round((q + amt) * 100) / 100 }
export const SEED = {
  rooms: { r1: { name: "Кімната 1", ord: 1, shelves: ["1", "2"] }, r2: { name: "Холодильна кімната", ord: 2, shelves: ["1"] } },
  meta: { lists: { shelves: ["1", "2"], types: ["Сорбент", "Робочий Розчин", "Концентрат", "Матеріали"], packs: ["Тара від виробника", "Бутиль 1 Л", "Бутиль 2 Л"], statuses: ["Новий", "Цикл 3"], units: ["Л", "шт"], secs: ["A", "B"] }, backup: { t: n } },
  rows, log,
  files: { f1: { rid: "s1", name: "CoA.pdf", type: "application/pdf", size: 10, data: "data:application/pdf;base64,JVBERi0xLjQK", k: "Сертифікат (CoA)", t: n - d, u: "test@shelfy.local" } }
};
