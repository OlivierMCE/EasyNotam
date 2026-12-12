# EasyNotam

## Briefing NOTAM du jour

Chaque matin vers 5 h (heure de Paris), puis vers 11 h et 15 h, le workflow
`.github/workflows/notam-quotidien.yml` lance `notam_quotidien.cjs`, qui télécharge sur
SOFIA-Briefing (sans compte), pour la journée UTC entière :

- le PIB FIR de chaque FIR métropolitaine : LFBB, LFEE, LFFF, LFMM, LFRR ;
- le PIB aérodromes de tous les aérodromes de `adnames.js`, par lots de 40 (le maximum de SOFIA).

Les fichiers vont dans `notam/AAAA-MM-JJ/` :

| Fichier | Contenu |
| --- | --- |
| `FIR_LFBB.pdf` … | PIB FIR imprimé, tel que SOFIA le produit |
| `AD_01.pdf` … | PIB aérodromes, 40 terrains par fichier |
| `index.json` | FIR, lots, et pour chaque aérodrome le fichier qui le contient (`null` : aucun NOTAM ce jour-là) |

`notam/dernier.json` indique le dernier jour disponible, ses fichiers et la liste des jours archivés.

Dans l'appli, la page NOTAM charge toute seule le briefing du jour, filtré selon les **Réglages**
(roue dentée en haut à gauche) : FIR affichées, modèle d'aérodromes, aérodromes ajoutés, jour du
briefing, et option pour afficher la météo des aérodromes du modèle. L'import manuel d'un PDF SOFIA
reste possible. Seul SOFIA-Briefing fait foi.

Si SOFIA change son site, c'est `notam_quotidien.cjs` qu'il faut adapter (opérations
`postAreaPibRequest` / `AreaPibPdf` pour les FIR, `postAeroPibRequest` / `AeroPibPdf` pour les aérodromes).

### Modèles d'aérodromes et compte

Chaque personne a ses propres modèles. Ils sont gardés sur l'appareil et synchronisés avec son compte
dans Firestore, document `modeles/{uid}`. Règle à ajouter dans la console Firebase
(Firestore › Règles), à côté des règles existantes :

```
match /modeles/{uid} {
  allow read, write: if request.auth != null && request.auth.uid == uid;
}
```

Sans cette règle, les modèles restent sur l'appareil et les Réglages le signalent.

### Copie dans iCloud (Raccourcis iOS)

iCloud Drive n'a pas d'API utilisable depuis un serveur. La copie se fait par une automatisation
personnelle de l'app Raccourcis sur l'iPhone :

1. Raccourcis › Automatisation › Nouvelle automatisation › **Heure de la journée** : 6 h 00, Tous les jours,
   **Exécuter immédiatement** (sans demander).
2. Actions :
   1. **Obtenir le contenu de l'URL** :
      `https://raw.githubusercontent.com/OlivierMCE/EasyNotam/main/notam/dernier.json`
   2. **Obtenir la valeur du dictionnaire** pour la clé `date`, puis **Définir la variable** `Jour`.
   3. **Obtenir la valeur du dictionnaire** pour la clé `fichiers` (à partir du résultat de l'étape 1).
   4. **Répéter avec chaque élément** :
      - **Obtenir le contenu de l'URL** :
        `https://raw.githubusercontent.com/OlivierMCE/EasyNotam/main/notam/` + `Jour` + `/` + `Élément répété`
      - **Enregistrer le fichier** : décocher « Demander où enregistrer », dossier iCloud Drive › EasyBrief,
        sous-chemin `Jour/Élément répété`, « Remplacer » activé.
   5. (Facultatif) même chose pour `index.json`.

Chaque jour a ainsi son dossier `iCloud Drive/EasyBrief/AAAA-MM-JJ/`. L'iPhone doit être allumé et en ligne à l'heure choisie.
