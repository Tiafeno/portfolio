# Portfolio

Portfolio 3D animé : un ordinateur rétro sur une table, dont l'écran affiche le CV.

Vite, React, TypeScript, react-three-fiber, drei, zustand.

```bash
npm install
npm run dev      # serveur de développement
npm run build    # vérification des types et build de production
npm run lint
npm run cv:pdf   # régénère le PDF du CV (nécessite Chrome)
```

Le serveur de développement utilise le port 5173. Pour en choisir un autre :

```bash
PORT=3000 npm run dev         # une seule fois
echo "PORT=3000" >> .env.local  # à chaque lancement, sur cette machine seulement
```

`three` est fixé en 0.187 : `postprocessing` n'accepte pas encore la 0.188.

- Contenu du CV : `src/data/cv.ts` (relancer `npm run cv:pdf` après une modification).
- Portrait tramé du CV : `python3 scripts/build-portrait.py` après un changement de `public/tiafeno-finel.jpg`.
- Mot de passe du sticky note, tiré au sort à chaque visite : `src/config.ts`.
- Version simple du CV, sans 3D : `/cv`, écrite en HTML au moment du build pour les moteurs de
  recherche (`seo.ts`, avec les titres, descriptions, `robots.txt` et `sitemap.xml`).
- Modèle 3D : voir `public/models/CREDITS.md` (mention de l'auteur obligatoire).

## Mise en ligne

1. Renseigner `VITE_SITE_URL` dans `.env` : c'est l'adresse canonique, celle du sitemap et de
   l'image d'aperçu (`public/og.jpg`). Elle doit être celle qui s'ouvre sans redirection.
2. `npm run build`, puis publier le dossier `dist/` à la racine du domaine sur un hébergeur
   statique (Vercel, Netlify…). `vercel.json` règle le cache et
   l'adresse `/cv` sans extension.
3. Mesure d'audience (`src/analytics.ts`) : l'activer dans l'onglet Analytics du projet Vercel, puis
   redéployer. Ailleurs que sur Vercel, elle ne fait rien.
