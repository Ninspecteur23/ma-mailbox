# Ma Mailbox

Page installable (écran d'accueil du téléphone, plein écran) pour suivre ses achats de cartes, de la mailbox jusqu'en France.

La page ne contient **aucun identifiant** : ni classeur, ni dossier, ni clé. Au premier lancement, chacun colle l'URL du déploiement « API » de **son** script Apps Script et **sa** clé secrète (fonction `creerCleApi`). Elles restent sur le téléphone.

- `index.html` : l'app (la même page fonctionne aussi collée dans Apps Script comme `MobileApp`)
- `manifest.webmanifest`, icônes : installation sur l'écran d'accueil
- `sw.js` : ouverture même sans réseau (dernier état connu)
