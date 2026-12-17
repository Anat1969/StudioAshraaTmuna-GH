// בדיקת עשן: node tests/smoke.cjs [כתובת]. ברירת מחדל: http://localhost:4173
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://localhost:4173';
let fail = 0;
const ok = (c, m) => { console.log((c ? 'עבר  ' : 'נכשל ') + m); if (!c) fail++; };
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 1440, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] });
  const p = await c.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(base + '/#/'); await p.waitForTimeout(1500);
  ok(await p.locator('app-cover').count() === 1, 'כריכה: הרכיב המשותף app-cover');
  ok(await p.locator('ai-menu').count() === 1, 'סרגל: כפתור לוגו אחד');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'אין גלילה לרוחב');
  await p.goto(base + '/#/studio'); await p.waitForTimeout(800);
  ok(await p.locator('.matrix .cell').count() === 120, 'מפת המתחים: 120 צירופים');
  await p.locator('.matrix .cell').nth(0).click();
  ok((await p.locator('.score b').innerText()) === '49', 'ברוטליזם × ג\'פנדי: מתח 49');
  await p.locator('.pair .btn.primary').click(); await p.waitForTimeout(600);
  ok(/#\/p\//.test(p.url()), 'פרויקט חדש נפתח מהצירוף');
  const made = p.url().split('/p/')[1];
  ok(await p.locator('.card').count() === 9, 'תשעה כרטיסי פרומפט');
  const before = await p.locator('.card .ptext').nth(3).innerText();
  ok(/Tadao Ando/.test(await p.locator('.card .ptext').nth(3).evaluate((e) => e.textContent)), 'סינתזה שנכתבה ביד נכנסת לפרומפט');
  await p.locator('.chip', { hasText: 'בטון' }).click();
  const after = await p.locator('.card .ptext').nth(3).evaluate((e) => e.textContent);
  ok(after !== before && /בטון גולמי בתבנית קרשים/.test(after), 'תגית משנה את הפרומפט מיד, בלי לחיצה');
  ok(/[\u0590-\u05ff]/.test(after) && !/interior|Shot on/.test(after), 'ברירת המחדל: פרומפט בעברית');
  await p.locator('.card .copy').nth(3).click();
  ok((await p.evaluate(() => navigator.clipboard.readText())) === after, 'העתקה מעתיקה את הפרומפט המלא');
  await p.locator('.lang .chip', { hasText: 'English' }).click();
  ok(/living room interior.*board-formed concrete, visible formwork/.test(await p.locator('.card .ptext').nth(3).evaluate((e) => e.textContent)), 'מתג השפה מחליף לאנגלית');
  await p.locator('.lang .chip', { hasText: 'עברית' }).click();
  ok(await p.locator('.namebox .voice').count() === 1, 'שדה השם: כפתור הקלטה');
  await p.locator('.card .ptext').nth(0).click();
  ok(await p.locator('.sheet textarea').count() === 1 && await p.locator('.sheet .voice').count() === 1, 'עריכת פרומפט: שדה וכפתור הקלטה');
  for (const r of ['open', 'magazine', 'sources']) { await p.goto(base + '/#/' + r); await p.waitForTimeout(400); if (r === 'sources') await p.goto(base + '/#/studio'); ok(await p.locator('h1').count() >= 1, 'הדף נטען: ' + r); }
  ok(await p.locator('.matrix .sq').first().evaluate((e) => e.getAttribute('fill')) !== await p.locator('.matrix .sq').nth(5).evaluate((e) => e.getAttribute('fill')), 'מפת המתחים: לכל צירוף גוון משלו');
  await p.goto(base + '/#/magazine'); await p.waitForTimeout(2500);
  ok(await p.locator('.issues li').count() >= 5, 'הספרייה: חמשת הפרויקטים מהאפליקציה הקודמת');
  await p.goto(base + '/#/magazine/0c026f4b-5dcc-4d9c-ad2f-bcdce06a5743'); await p.waitForTimeout(2500);
  ok(await p.locator('.origin img').count() === 1 && await p.locator('.orig').count() === 9, 'גיליון ישן: תמונת ההשראה ותשעת הפרומפטים המקוריים');
  // הבדיקה מנקה אחריה: מחיקה רכה של הפרויקט שנוצר
  await p.waitForTimeout(800);
  await p.evaluate(async (id) => { const K = 'sb_publishable_IkreG7naPa1h-d4kGp1gpA_sLU4tg5q'; await fetch('https://ktqmwpbzcnzkhjskqisy.supabase.co/rest/v1/rpc/aps_delete', { method: 'POST', headers: { apikey: K, Authorization: 'Bearer ' + K, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_id: id }) }); }, made);
  ok(errs.length === 0, 'אין שגיאות בדפדפן ' + errs.join(' | '));
  await b.close();
  process.exit(fail ? 1 : 0);
})();
