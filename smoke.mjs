// Автотести Shelfy: відкривають справжній index.html у Chromium, підміняючи Firebase тестовою базою в пам'яті.
// Запуск: npm test   (потрібно один раз: npx playwright install chromium)
import { chromium } from "playwright";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SEED } from "./seed.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const STUB = path.join(ROOT, "tests", "stub");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".wasm": "application/wasm", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".webmanifest": "application/manifest+json" };
const srv = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (p.endsWith("/")) p += "index.html";
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return }
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});
await new Promise(r => srv.listen(0, r));
const URL0 = `http://127.0.0.1:${srv.address().port}/`;

let fails = 0, passes = 0;
const ok = (c, m) => { if (c) { passes++; console.log("  ✓ " + m) } else { fails++; console.log("  ✗ " + m) } };
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});

async function open(mode, mobile) {
  const ctx = await browser.newContext(mobile ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: "uk-UA" } : { viewport: { width: 1440, height: 900 }, locale: "uk-UA" });
  await ctx.route("https://www.gstatic.com/firebasejs/**", r => {
    const f = path.join(STUB, path.basename(new URL(r.request().url()).pathname));
    return fs.existsSync(f) ? r.fulfill({ status: 200, contentType: "text/javascript", body: fs.readFileSync(f) }) : r.abort();
  });
  await ctx.route(/fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com/, r => r.abort());
  await ctx.addInitScript(([s, m]) => { globalThis.__SEED = s; globalThis.__AUTH = m; try { localStorage.setItem("sklad-bkn", String(Date.now() + 864e5)) } catch (e) {} }, [SEED, mode]);
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto(URL0);
  await page.waitForFunction(() => document.querySelectorAll("#tb tr").length > 2, null, { timeout: 15000 });
  await page.waitForTimeout(3200);
  return { ctx, page, errors };
}
const click = (page, sel) => page.evaluate(s => { const e = document.querySelector(s); if (!e) return false; e.click(); return true }, sel);
const tmpClick = (page, attr) => page.evaluate(a => { document.body.insertAdjacentHTML("beforeend", `<button id="__t" ${a}>x</button>`); const b = document.querySelector("#__t"); b.click(); b.remove() }, attr);

console.log("Співробітник, комп’ютер");
{
  const { ctx, page, errors } = await open("staff", false);
  ok(await page.locator("#tb tr[data-id]").count() > 0, "список позицій відображається");
  const at = await page.locator("#uxat").innerText();
  ok(/Потребує уваги/.test(at), "є блок «Потребує уваги»");
  ok(/Нижче мінімуму/.test(at), "мінімальний залишок враховується");
  ok(/Умови зберігання/.test(at), "попередження про несумісне зберігання (окисник + легкозаймисте)");
  ok(await page.locator("#tb small.uxrx").count() > 0, "термін придатності словами");
  ok(/прострочено/.test(await page.locator("#tb").innerText()), "прострочене позначено");
  ok(await page.locator("#uxtl").isVisible(), "кнопка «Інструменти ▾»");
  await tmpClick(page, 'data-uxo="ord"'); await page.waitForTimeout(300);
  ok(/Ацетонітрил/.test(await page.locator("#uxm").innerText()), "«Що замовити» містить позицію нижче мінімуму");
  await click(page, "[data-uxx]");
  await tmpClick(page, 'data-uxo="an"'); await page.waitForTimeout(800);
  ok(await page.locator("#uxch svg .bar").count() > 0, "аналітика будує графік списань");
  await click(page, "[data-uxx]");
  await tmpClick(page, 'data-uxo="lab"'); await page.waitForTimeout(300);
  ok(await page.locator(".uxl svg").count() > 0, "етикетки з QR генеруються");
  await click(page, "[data-uxx]");
  await tmpClick(page, 'data-uxo="inv"'); await page.waitForTimeout(300);
  ok(/Не пораховано/.test(await page.locator("#uxm").innerText()), "звіт інвентаризації відкривається");
  await click(page, "[data-uxx]");
  await click(page, '#tb [data-uxc="s3"]'); await page.waitForTimeout(500);
  ok(await page.locator("#sh .uxs").count() >= 3, "картка позиції: запас, безпека, документи");
  ok(/Витрата/.test(await page.locator("#sh").innerText()), "прогноз витрати за журналом");
  await click(page, "[data-shx]");
  await click(page, '#tb [data-uxc="s1"]'); await page.waitForTimeout(600);
  ok(/CoA\.pdf/.test(await page.locator("#sh").innerText()), "документи позиції завантажуються");
  await click(page, "[data-shx]");
  await click(page, "#hlp"); await page.waitForTimeout(300);
  ok(await page.locator("#hg-new").count() == 1, "у довідці є розділ «Нове»");
  await click(page, "[data-hx]");
  const vend = await page.evaluate(async () => { const m = await import(new URL("vendor/barcode-detector/ponyfill.js", document.baseURI).href); await new Promise((ok, no) => { const s = document.createElement("script"); s.src = "vendor/html5-qrcode.min.js"; s.onload = ok; s.onerror = no; document.head.append(s) }); return !!m.BarcodeDetector && !!window.Html5Qrcode });
  ok(vend, "бібліотеки сканера завантажуються локально, без CDN");
  const wasm = await page.evaluate(async () => { const m = await import(new URL("vendor/barcode-detector/ponyfill.js", document.baseURI).href); m.setZXingModuleOverrides({ locateFile: (p, pre) => p.endsWith(".wasm") ? new URL("vendor/zxing/zxing_reader.wasm", document.baseURI).href : pre + p }); await m.prepareZXingModule({ fireImmediately: true }); const c = document.createElement("canvas"); c.width = c.height = 50; const r = await new m.BarcodeDetector({ formats: ["qr_code"] }).detect(c); return Array.isArray(r) });
  ok(wasm, "розпізнавач кодів (WebAssembly) запускається з локального файлу");
  ok(!errors.length, "без помилок JavaScript" + (errors.length ? ": " + errors.join(" | ") : ""));
  await ctx.close();
}
console.log("Співробітник, телефон");
{
  const { ctx, page, errors } = await open("staff", true);
  ok(!(await page.locator("#out").isVisible()), "«Вийти» сховано з панелі (є в меню)");
  await click(page, "#gear"); await page.waitForTimeout(400);
  const gm = await page.locator("#gmw").innerText();
  ok(/Що замовити/.test(gm) && /Вийти/.test(gm) && /Додати полицю/.test(gm), "меню шестерні містить нові пункти");
  await page.evaluate(() => document.querySelector("#gmw").click()); await page.waitForTimeout(300);
  await page.evaluate(() => [...document.querySelectorAll("#tb tr[data-id]")].find(t => t.textContent.includes("Ацетонітрил")).querySelector(".card").click()); await page.waitForTimeout(500);
  ok(await page.locator("#sh [data-uxgh]").count() == 9, "піктограми GHS у картці");
  await click(page, '#sh [data-uxgh="05"]'); await page.waitForTimeout(300);
  ok(await page.evaluate(() => (globalThis.__FBF.db.rows.get("s3").ghs || []).includes("05")), "позначка GHS зберігається в базу");
  ok(!errors.length, "без помилок JavaScript" + (errors.length ? ": " + errors.join(" | ") : ""));
  await ctx.close();
}
console.log("Гість");
{
  const { ctx, page, errors } = await open("guest", true);
  ok(!(await page.locator("#uxtl").isVisible()), "гість не бачить інструментів");
  ok(await page.locator("#uxat").isHidden(), "гість не бачить блоку «Потребує уваги»");
  ok(await page.locator("#out").isVisible(), "гість має кнопку «Вийти»");
  ok(!errors.length, "без помилок JavaScript" + (errors.length ? ": " + errors.join(" | ") : ""));
  await ctx.close();
}
await browser.close(); srv.close();
console.log(`\nПройдено: ${passes}, з помилками: ${fails}`);
process.exit(fails ? 1 : 0);
