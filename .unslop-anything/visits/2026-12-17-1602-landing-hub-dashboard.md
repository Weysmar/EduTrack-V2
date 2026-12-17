# Traitement : critiques de la visite 2026-12-17-1543 (landing, hub, tableau de bord)

**Portée :** uniquement les 3 constats critiques. Les points notables, mineurs et « demander d'abord » de la visite précédente restent ouverts. Je n'ai rien commité.

## Ce qui a changé

**Landing** (`client/src/pages/LandingPage.tsx:27-37`)
- « Accéder à mon espace » cible maintenant `auth-email`. Si la carte de connexion est hors écran, le bouton fait défiler la fenêtre jusqu'à elle (sans animation si `prefers-reduced-motion`), puis place le curseur dans le champ email.
- Premier essai avec `scrollIntoView` : la section héros, qui est en `overflow-hidden`, défilait aussi de 112 px et son haut restait masqué. Remplacé par `window.scrollTo`.
- Vérifié à 375 px : email focalisé, champ visible (haut à 431 px pour un écran de 812), section héros non décalée. L'animation de secousse existante est conservée.

**Tableau de bord** (`client/src/pages/Dashboard.tsx`)
- Profil absent : un seul essai de chargement de `/auth/me` au montage. Pendant le chargement, « Chargement... » ; en cas d'échec, « Impossible de charger votre profil » avec « Réessayer » (`role="alert"`). Le sélecteur de profil reste disponible en dessous. Cela remplace « Welcome to EduTrack / Select Profile », en anglais.
- Cours et éléments en échec : les tuiles affichent « — » au lieu de 0, et « Cours récents » et « Activité récente » affichent un message d'erreur avec « Réessayer » (`refetch`) au lieu de l'état vide.
- Pendant le chargement : des squelettes (`motion-reduce:animate-none`) au lieu de l'état vide.
- Échec des sessions : la pastille de série est masquée au lieu d'afficher « 0 jour ».
- Vérifié à 1280 et 375 px avec une API injoignable (`VITE_API_URL=http://127.0.0.1:9/api`).

**En-tête EduTrack** (`client/src/layouts/EduLayout.tsx:151`)
- Le bouton de recherche mobile a maintenant `aria-label` et `title` « Rechercher ». Vérifié : l'arbre d'accessibilité l'expose comme `button "Rechercher"`.

## Vérifications

- `record.js --check` : câblage conservé, 5/5 liens, 10/10 gestionnaires, 1/1 id, 4/4 fichiers.
- `tsc --noEmit` : aucune erreur dans les fichiers modifiés. Les 22 erreurs qui restent existaient déjà ailleurs (`ItemDetailModal.tsx`, `deadlineNotificationService.ts`…).
- Détecteur relancé sur les 3 fichiers : plus aucune occurrence liée aux critiques. Il reste les points de style déjà listés (dégradés, Sparkles, `hover-scale`…).
- Non vérifié : le cas avec un vrai backend qui renvoie une erreur 5xx, simulé ici par une connexion refusée ; le lecteur d'écran réel ; le build de production.

## Nouveau constat pendant la vérification

- **Notable**, `client/src/App.tsx:107-275` : aucune route n'a d'`errorElement`. Quand un composant plante pendant le rendu, React Router affiche son écran brut « Unexpected Application Error! » avec la pile d'appels, au lieu de l'`ErrorBoundary` de `main.tsx`. Constaté quand une API qui renvoyait du HTML a fait planter `CalendarWidget` (`studyTasks.filter is not a function`). → Ajouter un `errorElement` en français sur la route racine, et rendre `CalendarWidget` robuste à une réponse qui n'est pas un tableau.

## Scores

- Vérité 1 -> 2 (les échecs ne se déguisent plus en zéros ni en écrans vides ; « Vous étiez sur X » reste faux)
- États ~1 -> ~2 (chargement et erreur sur le tableau de bord ; écran de crash et erreur de connexion encore bruts)
- Parcours 2 -> 2 (l'accès à la landing marche, mais le hub en plus et les boutons rapides trompeurs restent)
- Accès ~2 -> ~2 (bouton nommé, mais toujours aucune réduction des animations à l'échelle de l'app)
- Natif web ~2 -> ~2
- Spécificité 1 -> 1

**Score : 9/24 -> 11/24, hospitalisé.** Il n'y a plus de constat critique dans le périmètre.

## Textes réécrits

- `client/src/components/language-provider.tsx` (FR et EN) : `app.searchLabel` (nouveau) : « Rechercher » / "Search" (control-no-name)
- `client/src/components/language-provider.tsx` (FR et EN) : `dashboard.error.profile.title` (nouveau) : « Impossible de charger votre profil » / "Couldn't load your profile". Remplace « Welcome to EduTrack » (truth, failed-load-as-empty)
- `client/src/components/language-provider.tsx` (FR et EN) : `dashboard.error.profile.desc` (nouveau) : « Le serveur n'a pas répondu. Vérifiez votre connexion, puis réessayez. » / "The server didn't respond. Check your connection, then try again." Remplace « Please select a profile to access your courses, plans, and analytics. »
- `client/src/components/language-provider.tsx` (FR et EN) : `dashboard.error.profile.switch` (nouveau) : « Ou choisissez un autre profil » / "Or choose another profile". Remplace « Select Profile »
- `client/src/components/language-provider.tsx` (FR et EN) : `dashboard.error.courses` (nouveau) : « Impossible de charger vos cours. » / "Couldn't load your courses."
- `client/src/components/language-provider.tsx` (FR et EN) : `dashboard.error.activity` (nouveau) : « Impossible de charger l'activité récente. » / "Couldn't load recent activity."
- Clés existantes réutilisées : `action.retry` (« Réessayer ») et `common.loading` (« Chargement... »).
