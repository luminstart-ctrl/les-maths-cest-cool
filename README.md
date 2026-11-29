# Les maths c’est cool

Application web française pour apprendre les mathématiques de la Seconde aux Maths Expertes de Terminale.

## Lancer l’application

```bash
cd "~/Documents/Craft Anything/cr-e-une-application-web-interactive-2/app"
npm install
npm run dev
```

Ouvre ensuite l’adresse affichée par Vite (par défaut `http://localhost:5173`).

Pour générer la version de production :

```bash
npm run build
```

Les fichiers prêts à être servis se trouvent dans `app/dist`.

## Contenu

- **Test de positionnement** à la première ouverture : 8 questions, niveau conseillé, chapitres déjà vus, thèmes maîtrisés et thèmes prioritaires. Refaire le test depuis la page Progression.
- **22 chapitres** de cours originaux, avec formules et encadrés « À retenir ».
- **1 exercice corrigé par chapitre**, avec indice et correction détaillée.
- **24 questions de QCM** : 10 questions / 5 min, explication après chaque réponse, score.
- **Générateur d’exercices infini** : dérivée, équations, suites, matrices, arithmétique modulaire.
- **Progression sauvegardée** dans le navigateur (`localStorage`) : chapitres, exercices, meilleurs scores et badges.
- **Comptes gratuits et classement entre amis** via Supabase, avec synchronisation en direct entre appareils. Suppression du compte possible depuis l’onglet Compte (confirmation par le mot « SUPPRIMER »).
- **Onglet Mon compte** : modifier son pseudo, son numéro de téléphone, son adresse email et son mot de passe, avec badge « Créateur de l’appli ».
- **Duels entre potes** : créer un salon (code à 5 caractères **ou QR code**), rejoindre un pote en scannant son QR code, jusqu’à 8 joueurs, choix du thème, du niveau, des chapitres, de la difficulté et du nombre de questions. Questions et scores synchronisés en direct via Supabase Realtime.
- **Mes cours** : scanner une page papier avec l’appareil photo, ou glisser un PDF / image / `.odt` / `.docx` / `.txt`. OCR français et résumé automatique **entièrement dans le navigateur** : aucun document n’est envoyé sur un serveur. Résumé, formules repérées, thèmes détectés et liens vers les cours correspondants. Le résumé est signalé « Assistant IA » dans l’interface (obligation d’information dans l’Union européenne) et doit être vérifié avec le cours d’origine.
- **16 succès** : badges débloqués en travaillant (chapitres, exercices, QCM, séries, QCM Maths Expertes à 0 bonne réponse, duels gagnés, cours scannés, créateur). Notification à chaque déblocage, collection visible dans l’onglet Succès, sur l’accueil, dans la Progression et sur le profil.
- **Signalement et modération humaine** : chaque joueur peut signaler un pseudo abusif depuis le classement ou un salon de duel. Aucun ban automatique : les signalements arrivent dans la console créateur, et c’est l’éditeur qui décide.
- **Console créateur** (onglet visible seulement avec le badge Créateur) : signalements en direct, notification dans le navigateur, liste des comptes bannis / débannis, statistiques et arrêt d’urgence de l’application à distance.
- **Pages légales** accessibles depuis le pied de page : mentions légales, confidentialité, sécurité et conditions d’utilisation.
- **Installable sur téléphone** comme une application (PWA) : icône dédiée, ouverture sans barre d’adresse, sans passer par les stores.

## Activer les comptes et le classement Supabase

1. Crée un projet gratuit sur [supabase.com](https://supabase.com).
2. Dans **Project Settings > API Keys**, copie **Project URL** et la **publishable key** (`sb_publishable_...`).
   - Les anciens projets ont une clé **anon** (`eyJ...`, 150+ caractères) : elle fonctionne aussi.
   - Ne jamais utiliser la clé secrète (`sb_secret_...` / `service_role`) dans le navigateur.
3. Copie `app/.env.example` vers `app/.env.local` et remplace les deux valeurs.
   - Si Supabase affiche `Project Settings > General`, le **Project ID** donne l’URL : `https://<project-id>.supabase.co`.
4. Dans l’éditeur SQL de Supabase (**SQL Editor > New query**), colle et exécute tout le contenu de `supabase/schema.sql`.
5. Relance `npm run build` (ou `npm run dev`).

Le classement et les duels se mettent à jour automatiquement grâce à Supabase Realtime. Les règles RLS du schéma autorisent tout le monde à lire le classement, réservent les salons aux utilisateurs connectés, et limitent l’écriture à sa propre ligne (et à son propre salon pour l’hôte).

Pour afficher le badge « Créateur de l’appli », renseigne `VITE_CREATOR_EMAIL` dans `app/.env.local` avec l’adresse du compte créateur.

La connexion par SMS n’est pas activée : le numéro de téléphone est une information de contact facultative, jamais utilisée pour se connecter.

Le schéma impose aussi la limite de 8 joueurs par salon côté base de données et calcule le badge créateur côté serveur (un joueur ne peut pas se le donner).

## Modération (côté créateur)

Le schéma crée trois tables : `reports` (signalements), `banned_users` (comptes suspendus) et `app_settings` (arrêt d’urgence). Toutes les actions sensibles passent par des fonctions SQL `security definer` qui vérifient `public.is_creator()` côté base : une personne connectée ne peut ni bannir, ni lire les signalements, ni couper l’application si elle n’est pas le créateur. Le créateur reçoit les nouveaux signalements en direct dans sa console et, s’il a activé les notifications du navigateur, une alerte tant que l’application est ouverte. Une notification avec l’application totalement fermée demanderait un service de push, non installé ici. Aucun filtre automatique ne bannit qui que ce soit.

⚠️ Relance `supabase/schema.sql` dans le SQL Editor après une mise à jour pour activer ces fonctions. Le script est idempotent : il ne touche pas aux données existantes.

## Déploiement sur Vercel

1. Dépose le dossier `app/` sur GitHub (le `vercel.json` s’y trouve, avec la config Vite et les en-têtes de sécurité).
2. Sur [vercel.com/new](https://vercel.com/new), importe le dépôt et choisis **Root Directory = `app`**. La détection Vite suffit sinon.
3. Dans **Project Settings > Environment Variables**, ajoute `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` et `VITE_CREATOR_EMAIL`, puis redéploie. Ce sont des valeurs publiques par design : la protection des données passe par les règles RLS de Supabase, pas par le secret de la clé.
4. Dans Supabase > **Authentication > URL Configuration**, ajoute l’URL Vercel dans **Site URL** et dans **Redirect URLs** (sinon les liens de confirmation d’email ne renverront pas vers l’app).
5. Teste depuis le téléphone : la caméra (QR code des duels et scan de cours) exige HTTPS, automatique avec Vercel.
6. Il faut aussi un compte **GitHub** : Vercel importe le dépôt depuis GitHub. Le dossier `app/` doit donc être poussé sur GitHub avant l’import. Le compte Vercel gratuit suffit.
7. Une fois le dépôt connecté dans Vercel, chaque push sur `main` déclenche un déploiement automatique. Les variables d’environnement doivent être renseignées avant le premier build, car Vite les intègre au moment de la compilation.

## Installer l’application sur un téléphone

L’application est une **PWA** (application web progressive) : `manifest.webmanifest`, icônes 192/512 px, icône Apple Touch et un petit service worker sont inclus. Après le déploiement :

- **iPhone / iPad (Safari)** : ouvre l’URL Vercel, bouton **Partager**, puis **Sur l’écran d’accueil**. L’icône choisie apparaît et l’application s’ouvre sans barre d’adresse.
- **Android (Chrome)** : ouvre l’URL Vercel, menu **⋮**, puis **Installer l’application** ou **Ajouter à l’écran d’accueil**.

Ce n’est **pas** une application de l’App Store ni du Google Play : y être référencé demanderait de l’empaqueter avec Capacitor, un compte développeur Apple/Google (payant) et une validation par les stores. Ici, l’installation se fait depuis le navigateur, en quelques secondes, sans serveur.

Tous les contenus pédagogiques sont originaux et rédigés pour cette application.

## Sécurité

- Aucune clé secrète Supabase, aucun token de service et aucune clé d’IA privée dans le navigateur : seule la clé publique est utilisée.
- RLS activée sur toutes les tables : lecture publique du classement, salons lisibles uniquement par les utilisateurs connectés, chaque joueur ne modifie que sa propre ligne.
- Mots de passe hachés par Supabase Auth, inscription confirmée par email, téléphone facultatif et jamais affiché.
- La suppression de compte passe par une fonction SQL `security definer` qui vérifie `auth.uid()` : chacun ne peut supprimer que son propre compte. Le script `supabase/schema.sql` doit être relancé une fois pour l’activer.
- Les cours importés sont traités dans le navigateur et ne sont pas envoyés sur un serveur.
- En-têtes `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` et `Permissions-Policy` ajoutés par `vercel.json`. La caméra n’est autorisée que sur action explicite.
- Limite connue : les scores de duel sont écrits par les navigateurs des joueurs, sans anti-triche serveur. Les duels sont prévus entre amis, pas pour un concours officiel.

Identité et mentions légales centralisées dans `src/site.ts`. L’éditeur est une personne physique éditant à titre non professionnel (application gratuite, sans publicité ni vente) : il exerce le droit à l’anonymat de l’article 1-1, II de la LCEN. Ses vraies coordonnées sont communiquées à Vercel lors de la création du compte et ne sont pas publiées. Les mentions légales affichent les coordonnées complètes de Vercel (hébergeur du site) et de Supabase (hébergeur et sous-traitant de stockage des données). Si l’application devenait commerciale, il faudrait alors publier le nom, le domicile et le téléphone de l’éditeur. Vérifie ce point avec un professionnel du droit avant une telle évolution.
