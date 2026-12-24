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

`three` est fixé en 0.187 : `postprocessing` n'accepte pas encore la 0.188.

- Contenu du CV : `src/data/cv.ts` (relancer `npm run cv:pdf` après une modification).
- Mot de passe du sticky note : `src/config.ts`.
- Version simple du CV, sans 3D : `/#cv`.
- Modèle 3D : voir `public/models/CREDITS.md` (mention de l'auteur obligatoire).
