# Budget perso

Mon budget, mes comptes et mon épargne. L'application fonctionne entièrement dans le navigateur du téléphone :

- les données sont **chiffrées sur l'appareil** avec un code PIN (AES-GCM 256 bits, clé dérivée du PIN par PBKDF2-SHA256, 310 000 itérations) ;
- les symboles boursiers sont envoyés à Alpha Vantage pour récupérer les cours (si une clé est renseignée) ;
- si la banque est reliée, les opérations arrivent par un serveur privé (Supabase) via Enable Banking, en **lecture seule**. Ce serveur ne les enregistre pas ;
- les relevés PDF et le texte collé sont lus **sur le téléphone**, sans intelligence artificielle ni serveur ;
- aucun fichier n'est chargé depuis un autre site (polices et pdf.js sont inclus) ;
- l'application marche **hors connexion** une fois installée.

## Mettre en ligne avec GitHub Pages

1. Crée un compte sur github.com et active la **double authentification** (Settings, Password and authentication).
2. Crée un dépôt public nommé `budget-perso` (New repository).
3. Dans le dépôt : Add file, Upload files, puis glisse **tout le contenu** de ce dossier (pas le dossier lui-même). Valide avec Commit changes.
4. Settings, Pages : Source « Deploy from a branch », branche `main`, dossier `/ (root)`, Save.
5. Après une ou deux minutes, l'app est en ligne sur `https://TON-PSEUDO.github.io/budget-perso/`.

## Installer sur l'iPhone

Ouvre l'adresse dans **Safari**, touche Partager, puis « Sur l'écran d'accueil ».

## Mettre à jour l'application

Remplace les fichiers modifiés dans le dépôt, puis change le numéro dans `sw.js` (`budget-perso-v10` en `budget-perso-v11`, etc.). La nouvelle version s'affiche à l'ouverture suivante, avec du réseau.

## Sécurité

- Face ID (facultatif, Réglages) : une clé d'accès de l'appareil (WebAuthn, extension PRF) chiffre la clé des données. À réactiver après un changement de PIN, une restauration ou sur un nouvel appareil.
- Le code PIN n'est jamais enregistré. S'il est oublié, les données ne peuvent pas être récupérées : fais des sauvegardes (Réglages, Mes données). Elles restent chiffrées avec le PIN du moment.
- L'app se verrouille d'elle-même après 3 minutes en arrière-plan.
- Le risque principal est la prise de contrôle du compte GitHub (quelqu'un pourrait modifier le code de l'app). La double authentification sur GitHub est indispensable.
- Ne mets jamais de clé, de mot de passe ou de donnée personnelle dans les fichiers du dépôt : il est public.

## Licences

pdf.js (Apache 2.0), polices Bricolage Grotesque et Figtree (SIL Open Font License) : voir les fichiers LICENSE dans `vendor/` et `fonts/`.

## Actus finance

`actus.py` lit des flux RSS publics et `.github/workflows/actus.yml` le lance environ toutes les 30 minutes. Le résultat (`actus.json`, uniquement des titres et des liens) va dans la branche `actus`. Pour arrêter : onglet Actions, « Actus finance », Disable workflow.
