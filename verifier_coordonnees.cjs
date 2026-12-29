/* Contrôle de coordonnees.js : chaque écriture doit donner la bonne position, et un nom de ville ou de zone ne doit rien donner.
   node verifier_coordonnees.cjs [dossier de briefings] : lit aussi les coordonnées des NOTAM enregistrés (branche « notam »). */
const fs = require('fs'), path = require('path'), { lire } = require('./coordonnees.js');
const C = [45.734167, -0.857222];                            // 45°44'03"N 000°51'26"W
const CAS = [
  ...["454403N 0005126W", "454403N0005126W", "454403N,0005126W", "454403N/0005126W", "454403N - 0005126W", "454403.0N 0005126.0W", "454403,0N 0005126,0W", "PSN : 454403N 0005126W - HAUT : 990FT",
    "N454403 W0005126", "N454403W0005126", "4544.05N 00051.4333W", "454403N 5126W", "45°44'03\"N 0°51'26\"W", "45° 44′ 03″ N, 0° 51′ 26″ O", "45°44’03’’N 0°51’26’’W", "N45°44'03\" W000°51'26\"", "45 44 03 N 0 51 26 W",
    "45-44-03N 000-51-26W", "45:44:03N 0:51:26W", "N 45 44 03 O 0 51 26", "W0 51 26 N45 44 03", "N45° 44.050' W000° 51.433'", "N45°44,05' W0°51,433'", "45°44.05N 0°51.433W", "45 44.05, -0 51.433",
    "45.734167, -0.857222", "45.734167,-0.857222", "45.734167 -0.857222", "45,734167 -0,857222", "45,734167, -0,857222", "45,734167 ; -0,857222", "45.734167-0.857222", "45.734167°, -0.857222°", "45.734167 N 0.857222 W", "N45.734167 W0.857222",
    "lat 45.734167 lon -0.857222", "Latitude : 45,734167 Longitude : -0,857222", "45.734167 nord 0.857222 ouest", "geo:45.734167,-0.857222", "https://www.google.com/maps/@45.734167,-0.857222,15z", "https://maps.apple.com/?ll=45.734167,-0.857222&q=x",
    "30T XR 66712 66745", "30TXR6671266745", "30T 666712 5066745", "UTM 30T 666712 5066745", "400155 6522278"].map(t => [t, C]),
  ['48.8566, 2.3522', [48.8566, 2.3522]], ['48,8566 2,3522', [48.8566, 2.3522]], ['48.8566,2.3522', [48.8566, 2.3522]], ["N43° 48.991' E001° 44.340'", [43.816517, 1.739]], ['43.5 1', [43.5, 1]],
  ['4843N00209E005', [48.716667, 2.15]], ['452841.71N / 0040241.76E', [45.478253, 4.044933]], ['PSN 483843.1N 60858.3E', [48.645306, 6.149528]], ['PSN 484232N 044137E', [48.708889, 4.693611]], ['4838N00454E', [48.633333, 4.9]],
  ['453210N 0022460E', [45.536111, 2.416667]],
  ['484033 0012602', [48.675833, 1.433889]], ['48 40 33 1 26 02', [48.675833, 1.433889]], ['48°40\' 1°26\'', [48.666667, 1.433333]], ['31U DQ 52387 11717', [48.8566, 2.3509]], ['652381 6862047', [48.8566, 2.3509]], ['S12.5 E45.25', [-12.5, 45.25]]
];
const RIEN = ['', 'R 205', 'R205/2', 'LF-R 45 S6', 'R 45 N4', 'TRA 22 A1', 'C 25 SL', 'EU-C 25 SL', 'CBA 1 HZ', 'D 12', '205', 'P 6 -1', 'LFBG', 'Saintes', 'Saint-Denis 93', 'TMA PARIS 4.1', 'TMA aquitaine partie 3-1', '45 60', '45 1', '45.7', 'N45', '45°', '456103N 0005126W', '954403N 0005126W', '45.7 200.5', 'SUP AIP 267/2026', 'O 12', '12 E', 'Est 2'];
let faux = 0, n = 0;
const dire = (t, l, q) => { faux++; console.log('FAUX', JSON.stringify(t), '→', JSON.stringify(l), 'attendu', JSON.stringify(q)); };
for (const [t, q] of CAS) { n++; const l = lire(t), p = l[0] && l[0].p; if (q ? !p || Math.abs(p[0] - q[0]) > 4e-4 || Math.abs(p[1] - q[1]) > 4e-4 : !p) dire(t, l, q); }
for (const t of RIEN) { n++; const l = lire(t); if (l.length) dire(t, l, []); }
if (lire('ZONE : 484033N 0012602E - 484100N 0012700E - 484200N 0012500E').length !== 3) dire('trois points', 0, 3);
if ((lire('4843N00209E005')[0] || {}).r !== 5) dire('rayon du champ Q', 0, 5);
if (lire('48 40 33 1 26 02').length !== 2) dire('est ou ouest', 0, 2);
if (process.argv[2]) {                                       // chaque position des briefings, lue seule comme si on la collait
  const txt = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(f => f.isDirectory() ? txt(path.join(d, f.name)) : f.name.endsWith('.txt') ? [fs.readFileSync(path.join(d, f.name), 'utf8')] : []);
  let lus = 0; const vus = new Set();
  for (const m of txt(process.argv[2]).join('\n').matchAll(/(\d{4,6}(?:[.,]\d+)?)\s*([NS])[\s,/–-]*(\d{4,7}(?:[.,]\d+)?)\s*([EW])(?!\w*\d{4})/g)) {
    if (vus.has(m[0])) continue; vus.add(m[0]);
    if (lire(m[0]).length === 1) lus++; else console.log('non lu :', JSON.stringify(m[0]));
  }
  console.log(lus + ' positions de NOTAM lues sur ' + vus.size);
}
console.log(faux ? faux + ' erreurs sur ' + n : n + ' écritures vérifiées'); process.exitCode = faux ? 1 : 0;
