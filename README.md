# Mawouéna & Espoire — Site de la bénédiction nuptiale

Site statique (HTML/CSS/JS, aucune dépendance) pour la bénédiction du **samedi 26 décembre 2026**, EEAM Kénitra.
Adresse prévue : `https://mawouena.github.io/mariage-mawouena-espoire/`

## Ce que voit l'invité
1. **L'affiche « Save the Date »**, avec « Bénédiction nuptiale » bien visible à côté (au-dessus sur téléphone), en premier, plein écran. Elle est aussi l'image d'aperçu quand on partage le lien (WhatsApp, Facebook, Messenger…).
2. Le mot d'accueil, le verset (Ps 126:3), le compte à rebours.
3. Le **programme détaillé**, le **lieu** (carte + itinéraire), les **cartons d'invitation** à télécharger.
4. **Cadeaux** : liste à réserver, **suivi à distance** (Google Meet, Facebook, YouTube de l'EEAM Kénitra) et virements (Maroc : BMCE et CIH ; France : Wero puis virement bancaire).
5. **Vœux, prières & présence** (envoyés en privé dans votre Google Sheet ; l'invité peut aussi confirmer « en présentiel » ou « en ligne ») — un livre d'or physique sera aussi sur place.
6. **Photos** : l'aperçu du dossier Drive est toujours visible ; les photos s'y affichent dès qu'on en ajoute dans le dossier.

## Fichiers
| Fichier | Rôle |
|---|---|
| `index.html` | Contenu de la page (programme, textes…) |
| `style.css` | Couleurs (tirées de l'affiche) et polices |
| `script.js` | Bloc `CONFIG` en haut : heure, lieu, Drive, comptes bancaires, adresse du Google Sheet |
| `cadeaux.js` | La liste des 29 cadeaux |
| `reservations-apps-script.gs` | Le petit programme Google (réservations + vœux) |
| `assets/` | `affiche.jpg` (accueil), `save-the-date.jpg` (affiche d'origine), `og-image.jpg` (aperçu du lien), cartons d'invitation |

## Activer les réservations de cadeaux ET les vœux (une seule fois, ~10 min, gratuit)
Le fichier **`Cadeaux-et-voeux-mariage.xlsx`** (fourni à part) est le classeur à mettre sur Drive.

1. **Google Drive** → *Nouveau → Importer un fichier* → choisissez `Cadeaux-et-voeux-mariage.xlsx`.
2. Double-cliquez dessus pour l'ouvrir (Google Sheets), puis menu **Fichier → Enregistrer en tant que feuille Google Sheets**. Un nouveau fichier Google Sheets s'ouvre : c'est celui-là qu'on garde. *(Sans cette conversion, le menu Apps Script n'existe pas.)*
3. Dans ce Google Sheet : **Extensions → Apps Script**. Supprimez tout le code présent, ouvrez `reservations-apps-script.gs`, copiez tout son contenu, collez-le, puis cliquez sur **Enregistrer** (icône disquette).
4. **Déployer → Nouveau déploiement** → roue crantée « Sélectionner le type » → **Application Web**.
   - *Exécuter en tant que* : **Moi**
   - *Qui a accès* : **Tout le monde**
   - Cliquez sur **Déployer**, puis **Autoriser l'accès** (compte Google → « Paramètres avancés » → « Accéder à… (non sécurisé) » → Autoriser : c'est normal, c'est votre propre script).
5. Copiez l'**URL de l'application Web** (elle se termine par `/exec`).
6. Dans `script.js`, collez-la dans `sheetEndpoint: "https://script.google.com/macros/s/…/exec"`, puis envoyez le fichier sur GitHub.

Ce que vous verrez dans le Google Sheet :
- **Suivi cadeaux** : les 29 cadeaux, leur état (Libre / Réservé) et qui l'a choisi — mis à jour tout seul.
- **Reservations** : une ligne par choix (nom, contact, date). Pour libérer un cadeau à la main, passez son *Statut* à « Annulé ».
- **Voeux** : chaque vœu, prière ou confirmation de présence reçu, avec le nom, le type, le message et la présence (Présentiel / En ligne) ; les totaux de présence sont à droite. Visible par vous seul(e).

Tant que `sheetEndpoint` est vide : la liste s'affiche, les boutons indiquent « Bientôt disponible » et l'envoi de vœux est désactivé.
Pour essayer sans serveur, ajoutez `?demo=1` à l'adresse du site (les choix restent sur votre appareil).

> **Mise à jour du code Apps Script (nécessaire pour la confirmation de présence)** : dans votre Google Sheet, Extensions → Apps Script, remplacez tout le code par le nouveau `reservations-apps-script.gs`, Enregistrer, puis Déployer → Gérer les déploiements → ✏️ Modifier → Version : Nouvelle version → Déployer. L'adresse `/exec` reste la même.
>
> Si vous modifiez plus tard le code Apps Script : **Déployer → Gérer les déploiements → ✏️ Modifier → Version : Nouvelle version → Déployer** (l'adresse reste la même).
>
> Anti-spam : un champ caché piège les robots. Chaque message est limité à 1000 caractères.

## Modifier la liste des cadeaux
Dans `cadeaux.js`, une ligne par cadeau (`id` unique et sans espaces, ne plus le changer une fois le site en ligne) :
```js
{ id: "mixeur", name: "Mixeur", desc: "Pour les smoothies", image: "assets/mixeur.jpg", link: "https://…" },
```
Un article offert par plusieurs personnes (ex. des chaises) : découpez-le en « Chaises (lot 1) », « Chaises (lot 2) »… Ajoutez aussi la ligne dans l'onglet *Suivi cadeaux* (copiez les formules vers le bas) ; le site, lui, n'en dépend pas.

## Autres réglages (`script.js`)
- `startISO` / `startLabel` : début de la célébration (13h00 : adoration, bénédiction vers 13h55, fin de la cérémonie vers 14h45). Si vous changez l'heure, modifiez aussi les horaires du programme dans `index.html`.
- `venueAddress`, `mapQuery` : adresse exacte de la paroisse pour la carte intégrée (le bouton « Itinéraire » utilise déjà votre lien Google Maps).
- `remote` : liens `meet`, `facebook`, `youtube` pour suivre la cérémonie à distance (un lien laissé vide n'est pas affiché).
- `albumUrl` : dossier Drive des photos (partagé en « Tous les utilisateurs disposant du lien »). Son aperçu est toujours affiché sur le site ; les photos y apparaissent dès qu'elles sont ajoutées au dossier (le dossier doit être partagé en « Tous les utilisateurs disposant du lien »).
- `transfers` : comptes. `group` ("maroc" ou "france") range la carte dans sa rubrique ; `kind: "wero"` + `phone` pour un transfert Wero ; `ribPending: true` affiche « Bientôt disponible » tant qu'un RIB manque (pour le compte CIH de Nelly Audrey : remplacez-le par `rib: "…"` et `ribGroups: [3, 3, 16, 2]`). Ajoutez `bic: "…"` pour afficher le BIC.
- Couleurs et polices : variables en haut de `style.css`.

## Mise en ligne sur GitHub Pages
1. Sur github.com/Mawouena : dépôt public `mariage-mawouena-espoire`.
2. Déposez tous les fichiers **et le dossier `assets`** (*Add file → Upload files*), puis *Commit changes*.
3. *Settings → Pages* → *Deploy from a branch* → `main` / `(root)` → Save.
4. Après ~1 minute : `https://mawouena.github.io/mariage-mawouena-espoire/`

**Aperçu du lien :** si vous changez le nom du dépôt, remplacez l'adresse dans les balises `og:url`, `og:image` et `twitter:image` de `index.html`. WhatsApp garde un aperçu en cache : après une modification, ajoutez `?v=2` au lien partagé pour le rafraîchir.

## À savoir
- Les coordonnées bancaires sont visibles par toute personne ayant le lien : ne partagez le lien qu'à vos invités.
- Site statique : pas d'espace administrateur ; tout se lit dans le Google Sheet.
