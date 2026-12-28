/* « Nouveau » : NOTAM jamais vu dans le briefing d'un jour antérieur. Calculé ici, sur le serveur, pour que tous les appareils
   affichent la même chose. Comparer à la veille ne suffit pas : SOFIA ne donne que les NOTAM actifs ce jour-là, donc une zone
   active du lundi au vendredi disparaît le week-end et revient le lundi.
   notam/vus.json retient { depuis: premier jour de la mémoire, vus: { numéro: [premier jour vu, dernier jour vu, fin] } }. */
const fs = require('fs'), path = require('path');
const JOUR = 864e5;
const OUBLI = 30;                       // jours après la fin du NOTAM et sa dernière apparition
const OUBLI_SANS_FIN = 365;             // PERM ou fin inconnue : jours après la dernière apparition

const lire = (...p) => JSON.parse(fs.readFileSync(path.join(...p), 'utf8'));

function retenir(memoire, jour, controle) {
  if (!memoire.depuis || jour < memoire.depuis) memoire.depuis = jour;
  Object.values(controle).forEach(l => l.forEach(([n, , fin]) => {
    const v = memoire.vus[n];
    const f = fin && fin !== 'PERM' ? fin.slice(0, 10) : '';
    memoire.vus[n] = v ? [v[0] < jour ? v[0] : jour, v[1] > jour ? v[1] : jour, f] : [jour, jour, f];
  }));
}

/* mémoire enregistrée, complétée par les briefings encore présents dans le dossier */
function lireMemoire(dossier) {
  let m = null;
  try { m = lire(dossier, 'vus.json'); } catch (e) { /* premier passage */ }
  if (!m || !m.vus) {
    m = { depuis: '', vus: {} };
    try {                               // reprise de l'ancienne mémoire { jour: { n: numéros } }
      Object.entries(lire(dossier, 'listes.json')).forEach(([d, l]) => retenir(m, d, { l: l.n.split(' ').map(n => [n, '', '']) }));
    } catch (e) { /* absente */ }
  }
  if (fs.existsSync(dossier)) fs.readdirSync(dossier).filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort().forEach(d => {
    try { retenir(m, d, lire(dossier, d, 'controle.json')); } catch (e) { console.log('Briefing du', d, 'illisible :', e.message); }
  });
  return m;
}

/* Oublie les vieux NOTAM : fin dépassée et plus aucune apparition depuis OUBLI jours. Un NOTAM encore en vigueur est gardé,
   même absent depuis longtemps, sinon il redeviendrait « nouveau » en réapparaissant. */
function nettoyer(memoire, jour) {
  const age = d => (Date.parse(jour) - Date.parse(d)) / JOUR;
  let n = 0;
  Object.entries(memoire.vus).forEach(([k, [, dernier, fin]]) => {
    if (fin ? age(fin) > OUBLI && age(dernier) > OUBLI : age(dernier) > OUBLI_SANS_FIN) { delete memoire.vus[k]; n++; }
  });
  return n;
}

function ecrireMemoire(dossier, memoire) {
  fs.writeFileSync(path.join(dossier, 'vus.json'), JSON.stringify(memoire));
  fs.rmSync(path.join(dossier, 'listes.json'), { force: true });
}

/* { depuis: briefing précédent, n: numéros nouveaux, sans: [] (toujours vide, lu par l'appli) }, ou null sans briefing précédent.
   Un NOTAM qui a débuté avant la mémoire a été publié avant elle : il n'est jamais signalé. */
function comparer(jour, controle, memoire) {
  let depuis = '';
  Object.values(memoire.vus).forEach(([premier, dernier]) => [premier, dernier].forEach(d => { if (d < jour && d > depuis) depuis = d; }));
  if (!depuis) return null;
  const n = new Set();
  Object.values(controle).forEach(l => l.forEach(([k, debut]) => {
    const v = memoire.vus[k];
    if (!(v && v[0] < jour) && !(debut && debut.slice(0, 10) < memoire.depuis)) n.add(k);
  }));
  return { depuis, n: [...n], sans: [] };
}

module.exports = { retenir, lireMemoire, nettoyer, ecrireMemoire, comparer };
