# Les maths c’est cool — guide pour Claude Code

Application web française de maths (Seconde → Maths Expertes) : cours, exercices corrigés,
QCM, générateur d’exercices, duels, succès, progression. React + TypeScript + Vite + Tailwind,
Supabase (comptes, classement, duels, modération), PWA installable, déployée sur Vercel.

## URLs et dépôt

- Production : https://les-maths-cest-cool.vercel.app
- Dépôt GitHub : https://github.com/luminstart-ctrl/les-maths-cest-cool (branche `main`)
- Supabase : projet `gakamlnabnxgfnbllqvs`
- Chaque `git push` sur `main` déclenche un déploiement Vercel automatique.

## Commandes

```bash
cd app
npm install        # si node_modules absent
npm run dev        # serveur local Vite
npm run build      # tsc + vite build — à lancer avant chaque commit
npm run preview    # prévisualiser le build
```

Le code source est dans `app/src`. `app/dist` est généré : ne pas l’éditer à la main.

## Organisation

- `app/src/site.ts` — identité du site : éditeur, contact, hébergeurs, mentions légales.
- `app/src/data.ts` — chapitres de cours et exercices corrigés (contenu pédagogique principal).
- `app/src/documents.ts` — documents / fiches utilisés par le scanner.
- `app/src/generator.ts` — générateur d’exercices infini.
- `app/src/App.tsx` — navigation, authentification, maintenance, écrans de blocage.
- `app/src/Account.tsx`, `Social.tsx`, `Duel.tsx`, `Succes.tsx`, `Onboarding.tsx` — écrans.
- `app/src/Admin.tsx` — console du créateur (signalements, bans, maintenance).
- `app/src/supabase.ts` — client Supabase et helpers (auth, duels, modération).
- `app/src/ReportButton.tsx` — signalement d’un pseudo.
- `app/src/Legal.tsx` — mentions légales, confidentialité, sécurité, CGU.
- `supabase/schema.sql` — tables, RLS, fonctions `security definer`, à relancer dans le
  SQL Editor Supabase après toute modification.
- `app/public/` — manifest PWA, service worker `sw.js`, icônes, favicon.
- `app/vercel.json`, `app/vite.config.ts` — build et réécritures SPA.

## Règles de contenu

- Tout est en **français**, ton **informel** (tutoiement), pas de jargon inutile.
- Contenus **originaux** : ne jamais copier un manuel scolaire.
- Mobile-first : l’usage principal est le téléphone.
- Les résumés de cours doivent garder la mention **« Assistant IA »**.
- Ne pas réintroduire l’adresse personnelle de l’éditeur dans les pages publiques
  (`showEditorAddress: false` dans `site.ts`). Contact public : lesmathscestcool29@gmail.com.
- Le compte créateur `luminstart@gmail.com` ne doit pas être affiché publiquement.

## Sécurité et secrets

- `app/.env.local` contient `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` : ne jamais le
  committer, ne jamais afficher son contenu dans le chat. La clé `anon` est publique par
  conception ; la protection réelle est dans les politiques RLS.
- Ne jamais utiliser ni demander de clé `service_role`.
- Modération : signalement par les utilisateurs, **aucun ban automatique** — décision humaine
  du créateur. Les RPC de modération sont `security definer` : toute modification doit être
  répercutée dans `supabase/schema.sql`.
- Pas de mot de passe ni de token GitHub dans le chat ; `gh` est déjà authentifié sur la machine.

## Déploiement

1. Modifier le code.
2. `cd app && npm run build` (doit passer).
3. Tester le parcours principal (`npm run dev`).
4. `git add` / `git commit` (message en français) / `git push origin main`.
5. Vercel redéploie automatiquement ; vérifier ensuite la version en ligne.

## PWA

- Si les fichiers de `app/public` changent (icônes, `sw.js`), incrémenter la version du cache
  dans `app/public/sw.js` (`maths-cool-vN`) pour forcer la mise à jour.
- Après ajout à l’écran d’accueil, l’icône peut nécessiter de retirer puis réajouter l’appli.

## À éviter

- Ne pas committer `node_modules`, `dist`, `.env.local`, logs et fichiers de travail.
- Ne pas supprimer les fichiers de travail à la racine (`craft.json`, `inbox/`, `capture/`,
  `transcript.json`, etc.) : ils ne font pas partie du site mais servent au projet.
- Ne pas ajouter de dépendance lourde sans nécessité ; le bundle est déjà gros.
