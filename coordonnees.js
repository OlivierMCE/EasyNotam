/* Coordonnées écrites dans n'importe quel format → positions. Sert à la recherche de la page Navigation et à la fiche d'un point.
   COORD.lire(texte) rend [{ p: [lat, lon], f: 'format reconnu', r: rayon en NM (champ Q d'un NOTAM) }], ou [] si ce ne sont pas des coordonnées.
   Un texte de NOTAM collé en entier donne toutes ses positions. Contrôle : node verifier_coordonnees.cjs */
(function (racine) {
  const rad = Math.PI / 180;
  /* degrés, minutes, secondes → degrés ; null si impossible (62 minutes, 95° de latitude…). 60 est accepté : des NOTAM écrivent 0022460E */
  function angle(n, max, moins) {
    if (!n.length || n.length > 3 || n.some((x, i) => !isFinite(x) || (i && (x < 0 || x > 60)) || (i < n.length - 1 && x % 1))) return null;
    const v = Math.abs(n[0]) + (n[1] || 0) / 60 + (n[2] || 0) / 3600;
    return v > max ? null : moins ? -v : v;
  }
  /* chiffres collés : 454403.5 → 45° 44' 03.5", 4544.05 → 45° 44.05' ; w : chiffres des degrés (2 ou 3) */
  function colle(s, w) {
    const e = s.split('.')[0].length, k = +s.slice(0, w), m = s.slice(w);
    return e === w + 4 ? [k, +m.slice(0, 2), +m.slice(2)] : e === w + 2 ? [k, +m] : null;
  }

  /* ---------- NOTAM, SUP AIP : 454403N 0005126W, 452841.71N / 0040241.76E, 4843N00209E005 (champ Q), N4544 W00051 ---------- */
  function notam(t) {
    const out = [], lat = '(\\d{4}|\\d{6})((?:\\.\\d+)?)', lon = '(\\d{3,7})((?:\\.\\d+)?)', sep = '[\\s,;/–—-]*';
    const lire = (la, laD, ns, lo, loD, ew, r) => {
      const w = la.length === 4 ? 5 : 7;                    // zéros oubliés devant la longitude : 484232N 044137E, 60858.3E
      if (lo.length > w) return;
      const a = colle(la + laD, 2), b = colle(lo.padStart(w, '0') + loD, 3);
      const p = [angle(a, 90, ns === 'S'), angle(b, 180, ew !== 'E')];
      if (p[0] == null || p[1] == null || out.some(o => o.p[0] === p[0] && o.p[1] === p[1])) return;
      out.push(Object.assign({ p, f: 'Format NOTAM' }, r ? { r: +r } : {}));
    };
    for (const m of t.matchAll(new RegExp('(?<![\\d.])' + lat + '\\s*([NS])' + sep + lon + '\\s*([EWO])(?:(\\d{3})(?!\\d))?', 'g'))) lire(m[1], m[2], m[3], m[4], m[5], m[6], m[7]);
    if (!out.length) for (const m of t.matchAll(new RegExp('(?<![A-Z])([NS])\\s*' + lat + sep + '([EWO])\\s*' + lon + '(?!\\d)', 'g'))) lire(m[2], m[3], m[1], m[5], m[6], m[4]);
    return out;
  }

  /* ---------- UTM et MGRS (WGS 84) ---------- */
  function deUtm(zone, nord, E, N) {
    const a = 6378137, f = 1 / 298.257223563, e2 = f * (2 - f), ep = e2 / (1 - e2), k0 = .9996, x = E - 500000, y = nord ? N : N - 1e7;
    const mu = y / k0 / (a * (1 - e2 / 4 - 3 * e2 ** 2 / 64 - 5 * e2 ** 3 / 256)), e1 = (1 - Math.sqrt(1 - e2)) / (1 + Math.sqrt(1 - e2));
    const h = mu + (3 * e1 / 2 - 27 * e1 ** 3 / 32) * Math.sin(2 * mu) + (21 * e1 ** 2 / 16 - 55 * e1 ** 4 / 32) * Math.sin(4 * mu) + 151 * e1 ** 3 / 96 * Math.sin(6 * mu) + 1097 * e1 ** 4 / 512 * Math.sin(8 * mu);
    const s = Math.sin(h), c = Math.cos(h), T = Math.tan(h) ** 2, C = ep * c * c, n = a / Math.sqrt(1 - e2 * s * s), R = a * (1 - e2) / (1 - e2 * s * s) ** 1.5, D = x / (n * k0);
    const la = h - n * Math.tan(h) / R * (D ** 2 / 2 - (5 + 3 * T + 10 * C - 4 * C * C - 9 * ep) * D ** 4 / 24 + (61 + 90 * T + 298 * C + 45 * T * T - 252 * ep - 3 * C * C) * D ** 6 / 720);
    const lo = (D - (1 + 2 * T + C) * D ** 3 / 6 + (5 - 2 * C + 28 * T - 3 * C * C + 8 * ep + 24 * T * T) * D ** 5 / 120) / c;
    return [la / rad, zone * 6 - 183 + lo / rad];
  }
  const BANDES = 'CDEFGHJKLMNPQRSTUVWX';
  function grilles(t) {
    let m = /^(?:MGRS|UTM)?\s*(\d{1,2})\s*([C-HJ-NP-X])\s*([A-HJ-NP-Z])([A-HJ-NP-V])\s*(\d+)\s*(\d*)$/.exec(t);
    if (m) {
      const z = +m[1], ch = m[5] + m[6], n = ch.length / 2, nord = m[2] >= 'N';
      if (z < 1 || z > 60 || n % 1 || n > 5 || (m[6] && m[5].length !== m[6].length)) return [];
      const col = ['ABCDEFGH', 'JKLMNPQR', 'STUVWXYZ'][(z - 1) % 3].indexOf(m[3]), lig = ('ABCDEFGHJKLMNPQRSTUV'.indexOf(m[4]) + (z % 2 ? 0 : 15)) % 20;
      if (col < 0) return [];
      const u = 10 ** (5 - n), E = (col + 1) * 1e5 + ch.slice(0, n) * u, N = lig * 1e5 + ch.slice(n) * u, bas = BANDES.indexOf(m[2]) * 8 - 80;
      for (let k = 0; k < 5; k++) { const p = deUtm(z, nord, E, N + k * 2e6); if (Math.abs(p[1] - z * 6 + 183) < 12 && p[0] > bas - 1 && p[0] < bas + (m[2] === 'X' ? 13 : 9)) return [{ p, f: 'MGRS' }]; }
      return [];
    }
    m = /^(?:UTM)?\s*(\d{1,2})\s*([C-HJ-NP-X])[\s,;]+(\d{6}(?:\.\d+)?)\s*(?:M?\s*E)?[\s,;]+(\d{6,7}(?:\.\d+)?)\s*(?:M?\s*N)?$/.exec(t);
    return m && +m[1] >= 1 && +m[1] <= 60 ? [{ p: deUtm(+m[1], m[2] >= 'N', +m[3], +m[4]), f: 'UTM' }] : [];
  }
  /* Lambert 93, en mètres : 652381 6862047 (cartes et Géoportail de l'IGN) */
  function lambert(t) {
    const m = /^(?:LAMBERT\s*-?\s*93|L93)?\s*(?:X\s*[:=]?\s*)?(\d{5,7}(?:\.\d+)?)[\s,;/]+(?:Y\s*[:=]?\s*)?(\d{7}(?:\.\d+)?)$/.exec(t);
    if (!m || +m[1] > 1.3e6 || +m[2] < 6e6 || +m[2] > 7.2e6) return [];
    const n = .725607765053267, C = 11754255.426096, e = .0818191910428158, x = m[1] - 700000, y = m[2] - 12655612.049876;
    const L = -Math.log(Math.hypot(x, y) / C) / n; let h = 2 * Math.atan(Math.exp(L)) - Math.PI / 2;
    for (let i = 0; i < 8; i++) { const s = e * Math.sin(h); h = 2 * Math.atan(((1 + s) / (1 - s)) ** (e / 2) * Math.exp(L)) - Math.PI / 2; }
    return [{ p: [h / rad, 3 + Math.atan(-x / y) / n / rad], f: 'Lambert 93' }];
  }

  /* ---------- Degrés décimaux, degrés et minutes, degrés minutes secondes ; avec ou sans lettres et symboles ---------- */
  const FORMATS = [, 'Degrés décimaux', 'Degrés et minutes', 'Degrés, minutes, secondes'];
  function libre(t) {
    t = t.replace(/\b(LATITUDE|LONGITUDE|LATI|LONGI|LAT|LONG|LON|LNG|PSN|POSITION|COORDONNEES|COORD|GPS|GEO|WGS\s*-?\s*84|DEGRES|DEGREES|DEG|MINUTES|MIN|SECONDES|SECONDS|SEC|ET)\b/g, ' ')
      .replace(/\b(NORD|NORTH)\b/g, 'N').replace(/\b(SUD|SOUTH)\b/g, 'S').replace(/\b(EST|EAST)\b/g, 'E').replace(/\b(OUEST|WEST|O)\b/g, 'W').replace(/O(?=\s*\d)|(?<=[\d°'"]\s*)O/g, 'W');
    if (/[^\dNSEW.,;:°º˚'"/=()+\s–—-]/.test(t) || !/\d/.test(t)) return [];
    /* virgule : décimale (45,73), sauf s'il y a déjà des points ou si un espace, un signe ou une lettre la suit */
    t = t.replace(/[º˚]/g, '°'); if (!/\d\.\d/.test(t)) t = t.replace(/(\d),(?=\d)/g, '$1.');
    if (/\d\.\d+\.\d/.test(t)) return [];
    /* tiret : un signe s'il précède un nombre sans suivre un chiffre (45.73 -0.63), sinon un séparateur (45-44-03N) */
    const lettres = /[NSEW]/.test(t);
    if (!lettres) t = t.replace(/^(\D*\d+\.\d+)[–—-](\d+\.\d+)$/, '$1 -$2');
    const tok = t.match(/(?<![\d°'"NSEW.])[–—-]\d+(?:\.\d+)?|\d+(?:\.\d+)?|[NSEW°]/g) || [];
    const suite = []; let h = [];
    for (const k of tok) {
      if (k === '°') { if (suite.length) suite[suite.length - 1].d = true; }
      else if (/[NSEW]/.test(k)) h.push({ l: k, i: suite.length });
      else suite.push({ v: +k.replace(/[–—]/, '-'), s: /^\D/.test(k) });
    }
    if (suite.length < 2 || suite.length > 6) return [];
    let coupe, A = '', B = '', trois = suite.map(x => x.v);
    if (h.length) {
      if (h.length !== 2) return [];
      const avant = h[0].i === 0; coupe = avant ? h[1].i : h[0].i;
      if (!avant && h[1].i !== suite.length) return [];
      [A, B] = [h[0].l, h[1].l];
      if (/[NS]/.test(A) === /[NS]/.test(B)) return [];
    } else {
      const deg = suite.map((x, i) => x.d ? i : -1).filter(i => i >= 0), signe = suite.findIndex((x, i) => i && x.s);
      coupe = deg.length === 2 && deg[0] === 0 ? deg[1] : signe > 0 ? signe : suite.length % 2 ? 0 : suite.length / 2;
      if (suite.length === 2 && !suite.some(x => x.v % 1 || x.d || x.s) && !/\d\.\d/.test(t)) {   // deux entiers : seulement des chiffres collés, 454403 0005126
        const m = /^\s*(\d{4}|\d{6})[\s,;/]+(\d{5}|\d{7})\s*$/.exec(t); if (!m || m[2].length !== m[1].length + 1) return [];
        return deuxCotes(angle(colle(m[1], 2), 90), angle(colle(m[2], 3), 180), 'Format NOTAM');
      }
    }
    const g = [trois.slice(0, coupe), trois.slice(coupe)], neg = i => suite[i ? coupe : 0] && suite[i ? coupe : 0].s;
    if (!g[0].length || !g[1].length) return [];
    if (suite.some((x, i) => x.s && i !== 0 && i !== coupe)) return [];
    const iLat = /[EW]/.test(A) ? 1 : 0, H = [A, B];         // « E001… N43… » : la longitude d'abord
    const la = angle(g[iLat], 90, neg(iLat) || H[iLat] === 'S'), lo = angle(g[1 - iLat], 180, neg(1 - iLat) || H[1 - iLat] === 'W');
    const f = FORMATS[Math.max(g[0].length, g[1].length)];
    if (la == null || lo == null) return [];
    return h.length || g[0].length === 1 || suite.some(x => x.s) ? [{ p: [la, lo], f }] : deuxCotes(la, lo, f);
  }
  /* ni lettre ni signe : est ou ouest, les deux sont proposés */
  const deuxCotes = (la, lo, f) => la == null || lo == null ? [] : lo ? [{ p: [la, lo], f: f + ', vers l’est' }, { p: [la, -lo], f: f + ', vers l’ouest' }] : [{ p: [la, lo], f }];

  function lire(texte) {
    let t = String(texte || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u2212/g, '-').replace(/[′’‘´`ʹ]/g, "'").replace(/[″”“]|''/g, '"').trim();
    if (!/\d/.test(t)) return [];
    const lien = /(?:^geo:|[@=/]|%2C)?(-?\d{1,2}\.\d+)(?:,|%2C)\+?(-?\d{1,3}\.\d+)/i.exec(t);   // lien Google Maps, Plans, geo:
    if (lien && /^(https?|geo):/i.test(t)) { const la = +lien[1], lo = +lien[2]; return Math.abs(la) <= 90 && Math.abs(lo) <= 180 ? [{ p: [la, lo], f: 'Lien de carte' }] : []; }
    t = t.toUpperCase();
    const n = notam(t.replace(/(\d),(?=\d+\s*[NSEWO])(?!\d+\s*[NSEWO]\s*[,/ -]*\d+\s*[NS])/g, '$1.')); if (n.length) return n;
    for (const f of [grilles, lambert, libre]) { const l = f(t); if (l.length) return l; }
    return [];
  }
  const api = { lire };
  if (typeof module === 'object' && module.exports) module.exports = api; else racine.COORD = api;
})(typeof self !== 'undefined' ? self : this);
