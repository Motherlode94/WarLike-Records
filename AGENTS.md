# Règles du dépôt — WarLike Records

## Ce dépôt

Le site vitrine du label WarLike Records (`index.html`, `artist.html`), ses catalogues publics (`artists.json`, `releases.json`, `news.json`) et un back-office privé en préparation (`admin.html`, `functions/`, `migrations/`).

## Avant de proposer un changement

```sh
npm test
node scripts/validate-catalog.mjs
```

## Interdit ici

- Publier un artiste, une sortie, une actualité ou un contrat qui n'a pas été validé par le label. Les catalogues publics partent vides ; rien ne s'y ajoute sans demande du propriétaire (WL-HONEST-001).
- Mettre dans un fichier public une donnée privée : contrat, répartition de droits, note interne, coordonnées personnelles. Les tests vérifient que les champs privés ne sortent pas.
- Présenter le back-office ou la signature électronique comme opérationnels tant qu'ils ne le sont pas.
- Affaiblir `functions/_lib/access.js` ou un contrôle d'accès de l'administration ; calculer une répartition de droits côté navigateur.
- Modifier une migration déjà appliquée : un changement de schéma est une nouvelle migration (WL-DATA-001).
- Modifier le texte de présentation du fondateur ou du label sans demande : c'est un contenu éditorial.
- Un script écrit dans une page (ils vivent dans `page-*.js`), un `onclick="…"` ou un script d'un autre site : la politique est `script-src 'self'` (WL-WEB-004). Une image du catalogue est en HTTPS.

## Autorisations

- Travail sur branche dédiée ; cinq pull requests ouvertes au plus (WL-PR-005).
- Ouvrir une PR, fusionner, modifier `main`, déployer, appliquer une migration ou toucher à Cloudflare : autorisation explicite du propriétaire (WL-PR-006).

## Règles communes

Ce dépôt suit la bible de production WarLike (dépôt `WarLike-Bible-`). Quand les capacités changent, le README et la version changent dans la même PR (WL-WORK-004).
