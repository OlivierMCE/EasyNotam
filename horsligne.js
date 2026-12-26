/* Briefing gardé sur l'appareil, pour le relire sans connexion (pages Météo et NOTAM).
   - NOTAM : le briefing complet du jour et du lendemain (5 FIR, tous les aérodromes, environ 1 Mo par jour), dans IndexedDB.
     Complet, donc les Réglages (FIR, modèle, créneau) restent modifiables hors connexion.
   - METAR et TAF : le dernier message reçu de chaque terrain, dans localStorage.
   Chaque donnée est gardée avec l'heure de sa réception, que les pages affichent. */
(function () {
  'use strict';
  const BASE = 'https://raw.githubusercontent.com/OlivierMCE/EasyNotam/notam/notam/';
  const CLE_METEO = 'eb_meteo', GARDE_METEO = 24 * 3600e3;
  const jourUTC = n => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);

  /* fetch avec une limite de temps : au bord d'un terrain, le réseau faible laisse souvent une demande sans réponse */
  function demander(url, opt, ms) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), ms || 15000);
    return fetch(url, Object.assign({ signal: c.signal }, opt)).then(async r => {
      const corps = r.ok ? await r.text() : '';                  // la limite couvre aussi la lecture de la réponse
      return { ok: r.ok, status: r.status, corps, json: () => JSON.parse(corps) };
    }).finally(() => clearTimeout(t));
  }

  /* ---------- NOTAM ---------- */
  function base(mode, fn) {
    return new Promise((ok, ko) => {
      const r = indexedDB.open('easybrief', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('notam');
      r.onerror = () => ko(r.error);
      r.onsuccess = () => {
        const db = r.result, t = db.transaction('notam', mode), q = fn(t.objectStore('notam'));
        t.oncomplete = () => { db.close(); ok(q && q.result); };
        t.onerror = t.onabort = () => { db.close(); ko(t.error); };
      };
    });
  }
  /* briefing gardé pour ce jour : { idx, ctrl, textes: { fichier PDF : texte }, vu: heure de réception }, ou null */
  const lireJour = jour => base('readonly', s => s.get(jour)).then(x => x || null).catch(() => null);

  /* Télécharge et garde le briefing complet d'un jour. Rien n'est écrit tant que tout n'est pas reçu : la copie est toujours
     celle d'une seule production, jamais un mélange de deux. */
  async function garderJour(jour) {
    const r = await demander(BASE + jour + '/index.json?t=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) return false;                                      // pas encore publié (lendemain, avant 16 h)
    const idx = r.json(), deja = await lireJour(jour);
    if (deja && deja.idx.produit === idx.produit) {               // même production : seule l'heure de vérification change
      await base('readwrite', s => s.put(Object.assign(deja, { vu: Date.now() }), jour));
      return true;
    }
    const v = '?t=' + encodeURIComponent(idx.produit || ''), textes = {};
    const lire = async nom => { const x = await demander(BASE + jour + '/' + nom + v, { cache: 'force-cache' }, 40000); if (!x.ok) throw new Error(nom); return x; };
    const ctrl = (await lire('controle.json')).json();
    await Promise.all(Object.entries(idx.texte || {}).map(async ([pdf, txt]) => { textes[pdf] = (await lire(txt)).corps; }));
    await base('readwrite', s => s.put({ idx, ctrl, textes, vu: Date.now() }, jour));
    return true;
  }
  /* appelé par les deux pages : au plus une fois toutes les 10 min */
  let cours = null, fait = 0;
  function garder() {
    if (cours || !navigator.onLine || Date.now() - fait < 6e5) return cours || Promise.resolve();
    cours = (async () => {
      try {
        const auj = jourUTC(0);
        for (const j of [auj, jourUTC(1)]) await garderJour(j);
        await base('readwrite', s => { const q = s.getAllKeys(); q.onsuccess = () => q.result.filter(k => k < auj).forEach(k => s.delete(k)); });
        fait = Date.now();
      } catch (e) { console.warn('Copie hors connexion du briefing impossible', e); }
      finally { cours = null; }
    })();
    return cours;
  }

  /* ---------- METAR et TAF ---------- */
  function lireMeteo() { try { return JSON.parse(localStorage.getItem(CLE_METEO)) || {}; } catch (e) { return {}; } }
  /* recus : { terrain : message } pour les terrains demandés ; un terrain sans message n'en a plus */
  function garderMeteo(type, demandes, recus) {
    const m = lireMeteo(), l = m[type] = m[type] || {}, t = Date.now();
    demandes.forEach(id => { if (recus[id]) l[id] = [recus[id], t]; else delete l[id]; });
    Object.keys(l).forEach(id => { if (t - l[id][1] > GARDE_METEO) delete l[id]; });
    try { localStorage.setItem(CLE_METEO, JSON.stringify(m)); } catch (e) {}
  }
  /* dernier message gardé d'un terrain : { texte, vu }, ou null au-delà de 24 h */
  function meteo(type, id) {
    const x = (lireMeteo()[type] || {})[id];
    return x && Date.now() - x[1] <= GARDE_METEO ? { texte: x[0], vu: x[1] } : null;
  }

  window.EB_HL = { BASE, demander, lireJour, garder, garderMeteo, meteo };
})();
