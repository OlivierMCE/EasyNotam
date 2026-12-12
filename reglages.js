/* Réglages EasyBrief : FIR affichées, modèle d'aérodromes, terrains ajoutés, créneau de vol, modèle pour la météo.
   Les modèles sont gardés sur l'appareil (localStorage « eb_modeles ») et synchronisés avec le compte de la personne
   dans Firestore (document modeles/{uid}). La page NOTAM relit ces réglages dès qu'ils changent. */
(() => {
  const FIRS = { LFBB: 'Bordeaux', LFEE: 'Reims', LFFF: 'Paris', LFMM: 'Marseille', LFRR: 'Brest' };
  const $ = id => document.getElementById(id);
  const lire = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const ecrire = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const codes = t => [...new Set(String(t || '').toUpperCase().split(/[^A-Z0-9]+/).filter(c => /^[A-Z]{2}[A-Z0-9]{2}$/.test(c)))];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nouvelId = () => 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  let modeles = lire('eb_modeles', []);
  const CRENEAU = { jour: 0, debut: '', fin: '' };
  let reg = Object.assign({ firs: Object.keys(FIRS), modele: null, ajouts: [], creneau: Object.assign({}, CRENEAU), meteo: false }, lire('eb_reglages', {}));
  if (!lire('eb_reglages', {}).creneau && localStorage.getItem('deco'))     // ancienne heure de décollage de la page Météo
    reg.creneau = { jour: +(localStorage.getItem('deco_jour') || 0), debut: localStorage.getItem('deco'), fin: localStorage.getItem('deco_fin') || '' };
  reg.creneau = Object.assign({}, CRENEAU, reg.creneau);
  let edition = null;                     // modèle en cours de modification dans le panneau
  let sync = 'local';                     // local | ok | erreur

  /* ---------- Synchronisation avec le compte ---------- */
  async function charger(c) {
    if (!c) return;
    try {
      const snap = await c.F.getDoc(c.F.doc(c.db, 'modeles', c.uid));
      const dist = snap.exists() ? snap.data() : null;
      const proprio = localStorage.getItem('eb_modeles_uid');
      if (dist && Array.isArray(dist.liste)) modeles = dist.liste;
      else if (proprio && proprio !== c.uid) modeles = [];          // modèles d'un autre compte sur cet appareil : on ne les reprend pas
      else if (modeles.length) await envoyer();                       // premiers modèles de ce compte : on les envoie
      if (dist && dist.reglages) reg = Object.assign(reg, dist.reglages);
      localStorage.setItem('eb_modeles_uid', c.uid);
      if (!modeles.some(m => m.id === reg.modele)) reg.modele = null;
      ecrire('eb_modeles', modeles); ecrire('eb_reglages', reg);
      sync = 'ok';
    } catch (e) { sync = 'erreur'; console.warn('Réglages : synchronisation impossible', e); }
    if (!$('reglages').hidden) dessiner();
  }
  async function envoyer() {
    const c = window.EB_COMPTE;
    if (!c) { sync = 'local'; return; }
    try {
      await c.F.setDoc(c.F.doc(c.db, 'modeles', c.uid), { liste: modeles, reglages: { firs: reg.firs, modele: reg.modele, meteo: !!reg.meteo }, maj: Date.now() });
      localStorage.setItem('eb_modeles_uid', c.uid);
      sync = 'ok';
    } catch (e) { sync = 'erreur'; console.warn('Réglages : enregistrement sur le compte impossible', e); }
  }
  addEventListener('eb-compte', e => charger(e.detail));
  if (window.EB_COMPTE) charger(window.EB_COMPTE);

  /* ---------- Panneau ---------- */
  const css = document.createElement('style');
  css.textContent = `
  #reglages{position:fixed;inset:0;z-index:50;display:flex;align-items:flex-start;justify-content:center;background:rgba(0,0,0,.35);
    padding:calc(env(safe-area-inset-top) + 56px) 12px 24px;overflow:auto;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
  #reglages[hidden]{display:none}
  #reglages .feuille{width:100%;max-width:560px;background:var(--card);color:var(--ink);border-radius:20px;box-shadow:0 20px 60px rgba(0,0,0,.3);padding:18px 18px 8px}
  #reglages h2{margin:0 0 4px;font-size:22px}
  #reglages h3{margin:18px 0 8px;font-size:13px;font-weight:600;text-transform:uppercase;letter-spacing:.04em;color:var(--sub)}
  #reglages .ligne{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
  #reglages .puce{border:0;border-radius:999px;padding:8px 14px;background:var(--fill);color:var(--ink);font:inherit;font-size:15px;cursor:pointer}
  #reglages .puce[aria-pressed=true]{background:var(--blue);color:#fff;font-weight:600}
  #reglages select,#reglages input[type=text]{font:inherit;font-size:16px;padding:9px 12px;border-radius:12px;border:1px solid var(--sep);background:var(--fill);color:var(--ink);min-width:0}
  #reglages select{flex:1 1 200px}
  #reglages input[type=text]{flex:1 1 220px;text-transform:uppercase}
  #reglages input.nom{text-transform:none}
  #reglages .bouton{border:0;border-radius:12px;padding:9px 14px;background:var(--fill);color:var(--blue);font:inherit;font-size:15px;font-weight:600;cursor:pointer}
  #reglages .bouton.principal{background:var(--blue);color:#fff}
  #reglages .bouton.danger{color:#ff3b30}
  #reglages .aide{margin:6px 0 0;font-size:13px;color:var(--sub);line-height:1.4}
  #reglages .editeur{margin-top:10px;padding:12px;border-radius:14px;background:var(--fill);display:grid;gap:8px}
  #reglages .editeur input[type=text]{background:var(--card)}
  #reglages .pied{position:sticky;bottom:0;display:flex;gap:8px;justify-content:flex-end;padding:14px 0 10px;background:var(--card);margin-top:14px;border-top:1px solid var(--sep)}
  #reglages label.case{display:flex;gap:10px;align-items:center;font-size:15px}
  #reglages label.case input{width:20px;height:20px}
  #reglages label.heure{display:flex;gap:6px;align-items:center;font-size:15px}
  #reglages input[type=time]{font:inherit;font-size:16px;padding:7px 10px;border-radius:12px;border:1px solid var(--sep);background:var(--fill);color:var(--ink)}
  `;
  document.head.appendChild(css);

  const boite = document.createElement('div');
  boite.id = 'reglages'; boite.hidden = true;
  boite.setAttribute('role', 'dialog'); boite.setAttribute('aria-modal', 'true'); boite.setAttribute('aria-labelledby', 'rg-titre');
  boite.innerHTML = '<div class="feuille" id="rg-feuille"></div>';
  document.body.appendChild(boite);
  boite.addEventListener('click', e => { if (e.target === boite) fermer(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !boite.hidden) fermer(); });


  function dessiner() {
    const m = modeles.find(x => x.id === reg.modele);
    const etatSync = sync === 'ok' ? 'Modèles synchronisés avec ton compte.'
      : sync === 'erreur' ? 'Modèles gardés sur cet appareil : la synchronisation avec le compte a échoué.'
      : 'Modèles gardés sur cet appareil (synchronisés dès que tu es connecté).';
    const cr = reg.creneau;
    $('rg-feuille').innerHTML = `
      <h2 id="rg-titre">Réglages</h2>
      <p class="aide">Briefings téléchargés sur SOFIA-Briefing : le jour même tôt le matin, le lendemain vers 16 h. Seul SOFIA-Briefing fait foi.</p>

      <h3>FIR à afficher</h3>
      <div class="ligne" id="rg-firs">${Object.entries(FIRS).map(([c, n]) =>
        `<button type="button" class="puce" data-fir="${c}" aria-pressed="${reg.firs.includes(c)}">${c} <small>${n}</small></button>`).join('')}</div>

      <h3>Modèle d'aérodromes</h3>
      <div class="ligne">
        <select id="rg-modele" aria-label="Modèle d'aérodromes">
          <option value="">Aucun modèle</option>
          ${modeles.map(x => `<option value="${esc(x.id)}"${x.id === reg.modele ? ' selected' : ''}>${esc(x.nom)} (${x.ad.length})</option>`).join('')}
        </select>
        <button type="button" class="bouton" id="rg-nouveau">Nouveau</button>
        ${m ? '<button type="button" class="bouton" id="rg-modifier">Modifier</button>' : ''}
      </div>
      ${m && !edition ? `<p class="aide">${esc(m.ad.join(' '))}</p>` : ''}
      ${edition ? `
      <div class="editeur">
        <input type="text" class="nom" id="rg-nom" placeholder="Nom du modèle (ex. Navigation Sud-Ouest)" value="${esc(edition.nom)}" aria-label="Nom du modèle">
        <input type="text" id="rg-ads" placeholder="Codes OACI (ex. LFBH LFBL LFBI)" value="${esc(edition.ad.join(' '))}" aria-label="Aérodromes du modèle" autocapitalize="characters" spellcheck="false">
        <div class="ligne">
          <button type="button" class="bouton principal" id="rg-enreg">Enregistrer le modèle</button>
          <button type="button" class="bouton" id="rg-annuler">Annuler</button>
          ${modeles.some(x => x.id === edition.id) ? '<button type="button" class="bouton danger" id="rg-suppr">Supprimer</button>' : ''}
        </div>
      </div>` : ''}
      <p class="aide">${etatSync}</p>

      <h3>Aérodromes ajoutés</h3>
      <div class="ligne"><input type="text" id="rg-ajouts" placeholder="En plus du modèle (ex. LFCY LFDN)" value="${esc(reg.ajouts.join(' '))}" autocapitalize="characters" spellcheck="false" aria-label="Aérodromes ajoutés"></div>

      <h3>Créneau de vol</h3>
      <div class="ligne" id="rg-cjour">
        <button type="button" class="puce" data-j="0" aria-pressed="${!cr.jour}">Aujourd'hui</button>
        <button type="button" class="puce" data-j="1" aria-pressed="${!!cr.jour}">Demain</button>
      </div>
      <div class="ligne" style="margin-top:8px">
        <label class="heure">Décollage <input type="time" id="rg-debut" value="${esc(cr.debut)}"></label>
        <label class="heure">Atterrissage <input type="time" id="rg-fin" value="${esc(cr.fin)}"></label>
        <span class="aide" style="margin:0">UTC</span>
        <button type="button" class="bouton" id="rg-cx">Effacer</button>
      </div>
      <p class="aide">Seuls les NOTAM actifs pendant le créneau (dates de début et de fin) et les périodes de TAF qui le recouvrent sont affichés. Sans heures : toute la journée. Le briefing du lendemain est prêt vers 16 h.</p>

      <h3>Météo</h3>
      <label class="case"><input type="checkbox" id="rg-meteo"${reg.meteo ? ' checked' : ''}> Afficher la météo des aérodromes du modèle</label>
      <p class="aide">Sinon, la météo garde les aérodromes saisis à la main dans sa page.</p>

      <div class="pied">
        <button type="button" class="bouton" id="rg-fermer">Fermer</button>
        <button type="button" class="bouton principal" id="rg-ok">Appliquer</button>
      </div>`;

    $('rg-firs').onclick = e => {
      const b = e.target.closest('[data-fir]'); if (!b) return;
      const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on);
    };
    $('rg-modele').onchange = e => { lireChamps(); reg.modele = e.target.value || null; edition = null; dessiner(); };
    $('rg-nouveau').onclick = () => { lireChamps(); edition = { id: nouvelId(), nom: '', ad: [] }; dessiner(); $('rg-nom').focus(); };
    if ($('rg-modifier')) $('rg-modifier').onclick = () => { lireChamps(); edition = JSON.parse(JSON.stringify(m)); dessiner(); };
    if (edition) {
      $('rg-annuler').onclick = () => { lireChamps(); edition = null; dessiner(); };
      $('rg-enreg').onclick = () => { if (enregistrerEdition()) dessiner(); };
      if ($('rg-suppr')) $('rg-suppr').onclick = async () => {
        lireChamps();
        modeles = modeles.filter(x => x.id !== edition.id);
        if (reg.modele === edition.id) reg.modele = null;
        edition = null; ecrire('eb_modeles', modeles);
        await envoyer(); dessiner();
      };
    }
    $('rg-cjour').onclick = e => {
      const b = e.target.closest('[data-j]'); if (!b) return;
      $('rg-cjour').querySelectorAll('[data-j]').forEach(x => x.setAttribute('aria-pressed', x === b));
    };
    $('rg-cx').onclick = () => { $('rg-debut').value = ''; $('rg-fin').value = ''; };
    $('rg-fermer').onclick = fermer;
    $('rg-ok').onclick = appliquer;
  }

  // enregistre le modèle en cours d'édition (sur l'appareil tout de suite, sur le compte en arrière-plan)
  function enregistrerEdition() {
    const nom = $('rg-nom').value.trim(), ad = codes($('rg-ads').value);
    if (!nom) { $('rg-nom').focus(); return false; }
    if (!ad.length) { $('rg-ads').focus(); return false; }
    lireChamps();
    const neuf = { id: edition.id, nom, ad };
    const i = modeles.findIndex(x => x.id === edition.id);
    if (i >= 0) modeles[i] = neuf; else modeles.push(neuf);
    reg.modele = neuf.id; edition = null;
    ecrire('eb_modeles', modeles); ecrire('eb_reglages', reg);
    envoyer().then(() => { if (!boite.hidden) { lireChamps(); dessiner(); } });
    return true;
  }

  // garde ce qui est saisi quand le panneau se redessine
  function lireChamps() {
    if (!$('rg-firs')) return;
    reg.firs = [...$('rg-firs').querySelectorAll('[data-fir]')].filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.dataset.fir);
    reg.ajouts = codes($('rg-ajouts').value);
    reg.creneau = {
      jour: +(($('rg-cjour').querySelector('[aria-pressed=true]') || {}).dataset || {}).j || 0,
      debut: $('rg-debut').value || '', fin: $('rg-fin').value || ''
    };
    reg.meteo = $('rg-meteo').checked;
  }

  function appliquer() {
    if (edition && !enregistrerEdition()) return;     // modèle en cours : on l'enregistre d'abord
    lireChamps();
    if (!reg.firs.length) reg.firs = Object.keys(FIRS);
    ecrire('eb_reglages', reg);
    // la page NOTAM (même site) relit les réglages ; appel direct en plus pour le cas où elle est déjà ouverte
    try { const f = $('notam'); if (f && f.contentWindow && f.contentWindow.EB_briefing) f.contentWindow.EB_briefing(false); } catch (e) {}
    envoyer();
    // météo : créneau de vol (clés lues par la page Météo) et, en option, aérodromes du modèle
    let recharger = false;
    const avant = ['deco', 'deco_fin', 'deco_jour'].map(k => localStorage.getItem(k) || '').join('|');
    const cr = reg.creneau;
    if (cr.debut || cr.fin) {
      localStorage.setItem('deco', cr.debut || '00:00');
      if (cr.fin) localStorage.setItem('deco_fin', cr.fin); else localStorage.removeItem('deco_fin');
    } else { localStorage.removeItem('deco'); localStorage.removeItem('deco_fin'); }
    localStorage.setItem('deco_jour', String(cr.jour || 0));
    if (['deco', 'deco_fin', 'deco_jour'].map(k => localStorage.getItem(k) || '').join('|') !== avant) recharger = true;
    const m = modeles.find(x => x.id === reg.modele);
    if (reg.meteo && m) {
      const ids = [...new Set(m.ad.concat(reg.ajouts))].join(',');
      if (ids !== localStorage.getItem('cwx_ids')) { localStorage.setItem('cwx_ids', ids); recharger = true; }
    }
    fermer();
    if (recharger) location.reload();
  }

  async function ouvrir() {
    reg = Object.assign(reg, lire('eb_reglages', {})); modeles = lire('eb_modeles', modeles);
    reg.creneau = Object.assign({}, CRENEAU, reg.creneau);
    edition = null; boite.hidden = false; dessiner();
    document.documentElement.style.overflow = 'hidden';
  }
  function fermer() { boite.hidden = true; document.documentElement.style.overflow = ''; $('reglages-btn') && $('reglages-btn').focus(); }

  const btn = $('reglages-btn');
  if (btn) btn.addEventListener('click', ouvrir);
})();
