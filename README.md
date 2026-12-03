# Mawouéna & Espoire — Site de la bénédiction nuptiale

Site statique (HTML/CSS/JS, aucune dépendance) pour la bénédiction du **samedi 26 décembre 2026 à 13h00**, EEAM Kénitra.

## Fichiers à connaître
- `script.js` : bloc `CONFIG` en haut (heure, lieu, lien du dossier photos, réservation, virements).
- `cadeaux.js` : la **liste des cadeaux** (une ligne par cadeau).
- `reservations-apps-script.gs` : petit programme Google qui mémorise les cadeaux déjà choisis.
- `assets/` : vos affiches et, si vous voulez, les photos des cadeaux.

## 1. Liste de cadeaux avec réservation
Quand un invité choisit un cadeau, il disparaît des choix des autres (grisé « Déjà choisi », placé en bas de liste). L'invité peut annuler son propre choix. Les noms ne sont **jamais affichés** aux autres invités : seuls vous les voyez, dans un Google Sheet.

**Ajouter les cadeaux** : ouvrez `cadeaux.js` et ajoutez une ligne par cadeau :
```js
{ id: "mixeur", name: "Mixeur", desc: "Pour les smoothies", image: "assets/mixeur.jpg", link: "https://…" },
```
(`id` unique et sans espaces ; `desc`, `image`, `link` facultatifs.) Votre liste de 24 articles y est déjà saisie. Pour qu'un article puisse être offert par plusieurs personnes (ex. des chaises), découpez-le en « Chaises (lot 1) », « Chaises (lot 2) »…

**Activer la réservation partagée (une seule fois, ~5 min, gratuit)** :
1. Sur sheets.google.com, créez un nouveau Google Sheet (nom libre, ex. « Cadeaux mariage »).
2. Menu **Extensions → Apps Script**. Supprimez le code présent et collez tout le contenu de `reservations-apps-script.gs`. Enregistrez.
3. **Déployer → Nouveau déploiement** → type **Application Web** → *Exécuter en tant que* : **Moi** → *Qui a accès* : **Tout le monde** → Déployer, puis acceptez les autorisations Google.
4. Copiez l'URL qui se termine par `/exec` et collez-la dans `script.js` : `reservationEndpoint: "https://script.google.com/macros/s/…/exec"`.
5. Un onglet `Reservations` se remplit tout seul : date, cadeau, nom, contact, statut.

Tant que `reservationEndpoint` est vide, la liste s'affiche mais les boutons indiquent « Bientôt disponible ».
Pour essayer sans serveur : ajoutez `?demo=1` à l'adresse du site (les choix restent sur votre appareil).

> Si vous modifiez le code Apps Script plus tard, refaites **Déployer → Gérer les déploiements → Modifier → Nouvelle version**.

## 2. Photos après la cérémonie (dossier Google Drive)
1. Créez un dossier Drive, déposez-y les photos.
2. Clic droit → **Partager** → Accès général : **Tous les utilisateurs disposant du lien** (Lecteur).
3. Copiez le lien du dossier dans `albumUrl` (`script.js`).

Le dossier s'affiche dans la page (grille de miniatures) avec un bouton « Ouvrir le dossier photos ». Chacun ouvre sa photo puis la télécharge.
Astuce : un sous-dossier par moment (cérémonie, groupe, collation) aide les invités à retrouver leurs photos.

## 3. Contribution par virement (Maroc / France)
Dans `script.js`, remplissez `transfers` :
```js
transfers: [
  { title: "Depuis le Maroc", holder: "Nom du titulaire", bank: "Banque", rib: "RIB 24 chiffres", note: "Indiquez votre nom en référence." },
  { title: "Depuis la France / l'étranger", holder: "Nom du titulaire", bank: "Banque", iban: "FR76 …", bic: "XXXXXXXX", note: "Indiquez votre nom en référence." }
]
```
Chaque numéro a un bouton « Copier ». Tant que la liste est vide, le bloc reste masqué.
Ces coordonnées seront visibles par toute personne ayant le lien du site : un RIB/IBAN permet de recevoir de l'argent, pas d'en retirer, mais partagez le lien surtout à vos invités.

## Autres réglages (`script.js`)
- `startISO`, `startLabel`, `endLabel` : heure (13h00, fin estimée 15h00).
- `venueAddress`, `mapQuery` : adresse exacte de la paroisse pour la carte.
- `liveUrl` : lien Google Meet pour suivre à distance (bouton masqué si vide).
- `wishesEndpoint` : adresse Formspree pour recevoir les vœux par e-mail.
- Couleurs : `--blue` et `--gold` (jaune moutarde) en haut de `style.css`.

## Mise en ligne sur GitHub Pages
1. Sur github.com/Mawouena : **New repository** → `mariage-mawouena-espoire` → Public → Create.
2. Déposez tous les fichiers et le dossier `assets` (**Add file → Upload files**), puis Commit.
3. **Settings → Pages** → *Deploy from a branch* → `main` / `(root)` → Save.
4. Après ~1 minute : `https://mawouena.github.io/mariage-mawouena-espoire/`

## Limites à connaître
- Les vœux s'affichent sur l'appareil de chaque visiteur ; sans `wishesEndpoint`, les mariés ne les reçoivent pas.
- Site statique : pas d'espace administrateur ni de plan de tables (inutiles ici).
