// Essai : relève comment SOFIA-Briefing produit un PIB (pages, scripts, opérations AJAX). Aucune donnée personnelle.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = 'sondage/resultat', B = 'https://sofia-briefing.aviation-civile.gouv.fr';
fs.mkdirSync(OUT + '/js', { recursive: true });
const log = []; const L = (...a) => { const s = a.join(' '); console.log(s); log.push(s); };
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ locale: 'fr-FR', timezoneId: 'Europe/Paris', viewport: { width: 1366, height: 900 },
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36' });
  const reqs = [];
  ctx.on('request', r => { if (r.resourceType() === 'xhr' || r.resourceType() === 'fetch' || r.method() === 'POST') reqs.push(r.method() + ' ' + r.url() + ' ' + (r.postData() || '').slice(0, 500)); });
  const scripts = new Set(), links = new Set();
  const page = await ctx.newPage();
  for (const p of ['/sofia/pages/homepage.html', '/sofia/pages/prepavol.html']) {
    try {
      await page.goto(B + p, { waitUntil: 'networkidle', timeout: 60000 });
      await page.waitForTimeout(3000);
      const nom = path.basename(p, '.html');
      fs.writeFileSync(`${OUT}/${nom}.html`, await page.content());
      fs.writeFileSync(`${OUT}/${nom}.txt`, await page.evaluate(() => document.body.innerText));
      await page.screenshot({ path: `${OUT}/${nom}.png`, fullPage: true });
      (await page.evaluate(() => [...document.scripts].map(s => s.src).filter(Boolean))).forEach(s => scripts.add(s));
      (await page.evaluate(() => [...document.querySelectorAll('a[href]')].map(a => a.href + ' | ' + (a.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 60)))).forEach(s => links.add(s));
      L('page', p, 'OK');
    } catch (e) { L('page', p, 'ERREUR', e.message); }
  }
  try {
    const champs = await page.evaluate(() => [...document.querySelectorAll('input,select,button,textarea')].map(e => [e.tagName, e.type || '', e.id || '', e.name || '', (e.value || '').slice(0, 40), (e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 60), e.offsetParent ? 'visible' : 'cache'].join(' | ')));
    fs.writeFileSync(`${OUT}/prepavol-champs.txt`, champs.join('\n'));
  } catch (e) { L('champs ERREUR', e.message); }
  const ops = new Set();
  for (const s of scripts) {
    if (!s.startsWith(B)) continue;
    try {
      const r = await ctx.request.get(s, { timeout: 30000 }); const t = await r.text();
      const f = s.replace(B, '').replace(/[^A-Za-z0-9._-]+/g, '_').slice(-120);
      fs.writeFileSync(`${OUT}/js/${f}`, t);
      for (const m of t.matchAll(/["']:operation["']\s*[:,]\s*["']([A-Za-z0-9_]+)["']/g)) ops.add(m[1]);
      for (const m of t.matchAll(/operation["']?\s*[:=]\s*["']([A-Za-z0-9_]+)["']/g)) ops.add(m[1]);
    } catch (e) { L('script', s, 'ERREUR', e.message); }
  }
  for (const g of ['/content/sofia/datas/admin/medias/FAQ/Type PIB FRA/Réaliser un PIB FIR.pdf',
                   '/content/sofia/datas/admin/medias/FAQ/Comment réaliser un dossier de vol/Comment réaliser un dossier de vol FRA/Comment réaliser un dossier de vol.pdf',
                   '/content/sofia/datas/admin/medias/FAQ/Type PIB FRA/Comment créer et utiliser un modèle de vol.pdf']) {
    try { const r = await ctx.request.get(B + encodeURI(g), { timeout: 60000 }); L('guide', path.basename(g), r.status());
      if (r.ok()) fs.writeFileSync(`${OUT}/${path.basename(g).replace(/\s+/g, '_')}`, await r.body()); } catch (e) { L('guide ERREUR', e.message); }
  }
  fs.writeFileSync(`${OUT}/operations.txt`, [...ops].sort().join('\n'));
  fs.writeFileSync(`${OUT}/requetes.txt`, reqs.join('\n'));
  fs.writeFileSync(`${OUT}/liens.txt`, [...links].join('\n'));
  fs.writeFileSync(`${OUT}/journal.txt`, log.join('\n'));
  await browser.close();
})();
