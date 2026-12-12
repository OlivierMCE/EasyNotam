// Essai n°2 : demande un PIB FIR (LFBB) et un PIB aérodromes (LFBH, LFBL) sur SOFIA, sans compte, et garde JSON + PDF.
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = 'sondage/resultat2', B = 'https://sofia-briefing.aviation-civile.gouv.fr';
fs.mkdirSync(OUT, { recursive: true });
const log = []; const L = (...a) => { const s = a.join(' '); console.log(s); log.push(s); };
const ids = (o, acc = []) => { if (Array.isArray(o)) o.forEach(x => ids(x, acc)); else if (o && typeof o === 'object') { if ('id' in o && 'nof' in o && 'number' in o) acc.push(o.id); Object.values(o).forEach(x => ids(x, acc)); } return acc; };
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ locale: 'fr-FR', timezoneId: 'Europe/Paris', viewport: { width: 1366, height: 900 },
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36' });
  const page = await ctx.newPage();
  await page.goto(B + '/sofia/pages/homepage.html', { waitUntil: 'networkidle', timeout: 60000 });
  await page.goto(B + '/sofia/pages/prepavol.html', { waitUntil: 'networkidle', timeout: 60000 });
  const post = (url, data) => page.evaluate(([url, data]) => new Promise(res => $.ajax({ type: 'POST', url, data, dataType: 'text',
      success: (t, s, x) => res({ status: x.status, text: t }), error: x => res({ status: x.status, text: x.responseText || '' }) })), [url, data]);
  const now = new Date(), minuit = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())).toISOString().replace('.000Z', 'Z');
  const maintenant = new Date(Math.ceil(now / 3e5) * 3e5).toISOString().replace('.000Z', 'Z');
  const cas = [
    { nom: 'fir-LFBB-minuit', op: 'postAreaPibRequest', pdf: 'AreaPibPdf', from: minuit, d: { duration: '2400', traffic: 'VI', fl_lower: '000', fl_upper: '999', fir: ['LFBB'] }, p: { fir: ['LFBB'], fl_lower: '000', fl_upper: '999', title: 'prepa_NOTAMFIR' } },
    { nom: 'fir-LFBB-maintenant', op: 'postAreaPibRequest', pdf: 'AreaPibPdf', from: maintenant, d: { duration: '2400', traffic: 'VI', fl_lower: '000', fl_upper: '999', fir: ['LFBB'] }, p: { fir: ['LFBB'], fl_lower: '000', fl_upper: '999', title: 'prepa_NOTAMFIR' } },
    { nom: 'fir-5-minuit', op: 'postAreaPibRequest', from: minuit, d: { duration: '2400', traffic: 'VI', fl_lower: '000', fl_upper: '999', fir: ['LFBB', 'LFEE', 'LFFF', 'LFMM', 'LFRR'] } },
    { nom: 'ad-minuit', op: 'postAeroPibRequest', pdf: 'AeroPibPdf', from: minuit, d: { duration: '2400', traffic: 'VI', aero: ['LFBH', 'LFBL'] }, p: { aerodromes: ['LFBH', 'LFBL'], title: 'prepa_notamaero' } },
  ];
  for (const c of cas) {
    const uuid = await page.evaluate(() => generateUUID());
    try {
      const r = await post('/sofia', Object.assign({ ':operation': c.op, valid_from: c.from, uuid, isFromSofia: 'true' }, c.d));
      fs.writeFileSync(`${OUT}/${c.nom}.json`, r.text);
      let msg = null; try { msg = JSON.parse(JSON.parse(r.text)['status.message']); } catch (e) {}
      const liste = msg ? ids(msg) : [];
      L(c.nom, 'HTTP', r.status, '·', r.text.length, 'octets ·', liste.length, 'NOTAM', msg ? '· nbNotams=' + msg.nbNotams : '· réponse : ' + r.text.slice(0, 300).replace(/\s+/g, ' '));
      if (!c.pdf || !liste.length) continue;
      const p = Object.assign({ ':operation': c.pdf, selected: liste, duration: c.d.duration, validFrom: c.from, uuid, isFromSofia: 'true' }, c.p);
      const r2 = await post('/content/sofia/' + c.pdf, p);
      L(c.nom, 'PDF préparé : HTTP', r2.status, r2.text.slice(0, 200).replace(/\s+/g, ' '));
      const g = await ctx.request.get(`${B}/content/sofia/${c.pdf}?${new URLSearchParams({ ':operation': c.pdf, uuid, isFromSofia: 'true' })}`, { timeout: 90000 });
      const buf = await g.body();
      L(c.nom, 'PDF : HTTP', g.status(), g.headers()['content-type'], buf.length, 'octets', g.headers()['content-disposition'] || '');
      fs.writeFileSync(`${OUT}/${c.nom}.pdf`, buf);
    } catch (e) { L(c.nom, 'ERREUR', e.message); }
    await page.waitForTimeout(3000);
  }
  fs.writeFileSync(`${OUT}/journal.txt`, log.join('\n'));
  await browser.close();
})();
