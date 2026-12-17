# Diagnostic du Dr. Unslopovich : HubTrack

**Verdict :** le bouton qui ouvre la porte ne fait que secouer la carte, et le tableau de bord affiche avec aplomb des chiffres qu'il n'a parfois pas reçus.

**Stack :** React 18 + Vite + Tailwind 3, sans kit de composants (tokens shadcn « slate » d'origine), TanStack Query, framer-motion. Web app responsive, installable en PWA (FR par défaut, EN disponible).

**Revu :** parcours de première visite (landing `/` avec connexion intégrée → `/hub`) et écran principal du retour (`/edu/dashboard` avec la barre latérale et l'en-tête). Tâches visées : se connecter et reprendre un cours. Profil « web app avec source ».
- Landing : **vue en vrai** (Vite en local) à 1280 et 375 px, sombre et clair, sonde DOM lancée, bouton d'en-tête et erreur de connexion testés.
- Hub et tableau de bord : **vus sans backend** (faux jeton local, toutes les requêtes en échec) à 1280 et 375 px. L'état « avec données » du tableau de bord est **revu depuis le code seulement**.

**Score : 9/24, soins intensifs.** Parcours 2 · Vérité 1 · Natif web ~2 · États ~1 · Accès ~2 · Spécificité 1
- Parcours 2 : le seul bouton d'accès de la landing ne mène nulle part, et le hub ajoute un clic à chaque connexion. « Reprendre <cours> » est en revanche un bon raccourci.
- Vérité 1 : un chargement raté s'affiche comme « 0 cours » ou « sélectionnez un profil », et « Vous étiez sur X » désigne le dernier cours *créé*.
- Natif web ~2 : il y a de vrais `<button>` et `<Link>`, mais aussi un bouton sans nom, un retour qui devine l'historique et un `window.prompt()`.
- États ~1 : aucun état de chargement ni d'erreur sur les requêtes du tableau de bord, et l'écran de crash est en anglais avec l'erreur brute.
- Accès ~2 : aucune prise en compte de `prefers-reduced-motion` dans tout le code, une cible de 14 px et un contraste de 4,34:1. Les champs de connexion sont bien étiquetés.
- Spécificité 1 : tokens shadcn d'origine, dégradé bleu-violet, Sparkles et rangée de 4 stats. Seul le thème Minecraft a une personnalité.

**Performance :** non profilée. Pistes statiques plus bas (polices chargées mais jamais utilisées, 1 000 éléments chargés pour compter).

---

## Critique

- `client/src/pages/LandingPage.tsx:28` : « Accéder à mon espace » appelle `document.getElementById('email')`, alors que le champ s'appelle `auth-email` (`AuthPage.tsx:75`). Le bouton ne place pas le curseur et ne fait pas défiler la page. À 375 px, le formulaire commence à 898 px pour un écran de 812 px : sur téléphone, le seul appel à l'action de la page secoue une carte invisible. *Vérifié : après le clic, `scrollY` = 0 et le focus reste sur le bouton.* → Cibler `auth-email`, et faire défiler jusqu'à `#auth-section` avec `scrollIntoView({ block: 'center' })` avant le focus.
- `client/src/pages/Dashboard.tsx:41-55` et `:158-176` : aucune requête ne gère `isError` ni `isLoading`. Si `/courses` ou `/items` échoue, les tuiles affichent 0 et les listes « Aucun cours pour l'instant » ou « Aucune activité récente ». Si le profil ne charge pas, l'écran dit « Welcome to EduTrack. Please select a profile… » (en anglais) au lieu de signaler l'erreur. *Vu sans backend.* → Un état d'erreur par bloc (« Impossible de charger vos cours », avec un bouton Réessayer qui appelle `refetch`) et des squelettes pendant le chargement. Réserver l'écran « choisir un profil » au cas où il n'y a vraiment aucun profil.
- `client/src/layouts/EduLayout.tsx:151` : sous 640 px, le bouton de recherche ne contient qu'une icône, sans `aria-label`. La sonde le signale comme `noName`. C'est l'accès mobile à la palette de commandes. → `aria-label="Rechercher"`, via `t('app.search')`.

## Notable

- `client/src/pages/Dashboard.tsx:186-187`, `:285`, `:305` : `lastActiveCourse` est le cours le plus récemment **créé**. Pourtant le texte dit « Vous étiez sur X récemment » et le bouton « Reprendre X ». Un étudiant qui travaille sur un vieux cours se fait renvoyer vers le dernier créé. → Trier sur une date de dernière ouverture (ou sur la dernière session d'analytics avec un `courseId`). Sinon, écrire « Dernier cours ajouté : X ».
- `client/src/pages/Dashboard.tsx:209` puis `:340-342` : sans cours, « Nouvelle Note » a `link: null`. Le rendu tombe alors dans la branche `<button onClick={action.action}>` avec `action` non défini, et le bouton ne fait rien, justement pour un nouvel utilisateur. Avec des cours, le bouton ouvre la page du cours au lieu de créer une note. → Pour un nouvel utilisateur, ouvrir la création de cours ou désactiver le bouton avec une explication. Sinon, ouvrir directement l'éditeur de note.
- `client/src/pages/Dashboard.tsx:202` et `language-provider.tsx:1027` : « Nouveau Sujet » crée un **cours** sur le tableau de bord, mais un **dossier** dans la barre latérale (`EduSidebar.tsx:116`, juste sous « Nouveau Cours »). Le même libellé fait deux choses différentes sur le même écran. → Choisir un mot par concept (« Nouveau cours » et « Nouveau dossier » ?). À valider, voir Demander d'abord.
- `client/src/pages/Dashboard.tsx:220-221` : « Mon Planning » ouvre « Programme de Révision », un générateur IA, et pas un planning. → Libeller le bouton comme ce qu'il ouvre, ou le faire mener à `/edu/calendar`.
- `client/src/pages/Dashboard.tsx:43` avec `EduSidebar.tsx:28-29` : la même clé de cache `['courses']` sert à `getAll(1, 10)` sur le tableau de bord et à `getAll(1, 1000)` dans la barre latérale, la palette et le programme de révision (`staleTime` de 5 min). Le contenu en cache dépend donc de la requête partie en premier : soit le compteur « Cours » plafonne à 10, soit la barre latérale ne liste que 10 cours. *Suspecté, non reproduit sans backend.* → Une clé par taille (`['courses', { limit: 10 }]`), et prendre le compteur dans `total`, que l'API renvoie déjà.
- `client/src/pages/Dashboard.tsx:94-101` avec `components/focus/FocusAnalytics.tsx:34,47` : chaque visite quotidienne du tableau de bord enregistre une session `daily_login` de 1 minute. La « série » compte donc des visites, pas des révisions, et les analytics Focus additionnent ces minutes comme du temps de concentration. → Exclure `type === 'daily_login'` des totaux Focus et nommer la série honnêtement (« jours de visite »). Toucher aux données relève de la logique métier, voir Demander d'abord.
- `client/src/pages/AuthPage.tsx:35` : en cas d'échec, l'écran affiche `err.message` d'axios, soit « Request failed with status code 401 » (testé : « …404 » sans backend). Le message est en anglais, technique, et ne dit pas si c'est le mot de passe ou le serveur. Il n'est pas non plus annoncé aux lecteurs d'écran. → Traduire selon `err.response?.status` (401 : « Email ou mot de passe incorrect », réseau : « Serveur injoignable, réessayez ») et ajouter `role="alert"`.
- `client/src/pages/LandingPage.tsx:124-125` avec `AuthPage.tsx:62-67` : la carte empile deux en-têtes, « Bienvenue / Connectez-vous pour accéder au Hub » puis « Bon retour / Entrez vos identifiants… ». Le premier visiteur est salué deux fois, dont un « bon retour » qui ne lui correspond pas. → En mode `isEmbedded`, n'en garder qu'un.
- `client/src/main.tsx:64` : l'écran de crash global affiche « Something went wrong. » en rouge, avec `error.toString()` brut et un bouton « Reload ». → Texte en français avec la cause probable et une action (« Recharger » ; « Revenir au tableau de bord »), et l'erreur technique repliée.
- `client/src/App.tsx:107` avec `components/pwa/PWAInstallBanner.tsx:12` : la bannière « Installer EduTrack » s'affiche sur toutes les routes, y compris la landing avant connexion. Sur mobile, elle se colle en bas, là où se trouve déjà le formulaire. → La montrer seulement une fois connecté, et pas pendant une tâche (étude, quiz).
- Aucun `prefers-reduced-motion` dans tout `src/`, pour 72 occurrences détectées (framer-motion sans `MotionConfig reducedMotion="user"`, `animate-in` partout, et une carte qui tremble au clic sur `LandingPage.tsx:22-26`). → `<MotionConfig reducedMotion="user">` à la racine, plus le variant Tailwind `motion-reduce:` sur `animate-in` et les `hover:scale`.
- `client/src/pages/Dashboard.tsx:230-367` : le tableau de bord s'ouvre sur un héros de landing (salutation en 5xl, prénom en dégradé bleu-violet en `:275`, Sparkles de 256 px en `:247`, pastille en capitales espacées en `:255`), suivi d'une rangée de 4 tuiles de stats (`:387-418`). Les cours à reprendre passent sous le calendrier, donc sous la ligne de flottaison à 1280 × 800. → Compacter : une ligne avec « Reprendre X » et les actions rapides, puis les cours récents. Les stats peuvent descendre ou se réduire à une ligne de texte.
- `client/src/pages/LandingPage.tsx:61-62`, `:74`, `:85-110` et `HubPage.tsx:23-24`, `:46`, `:68` : taches floues violet et bleu, titre en dégradé, icônes dans des carrés teintés, cartes du hub en dégradé qui grossissent au survol. C'est exactement le look généré de 2023, et le titre en capitales à l'anglaise (« Une Suite Complète pour Vos Études & Vos Finances ») trahit la traduction. → Casse française (« Une suite complète pour vos études et vos finances »), fonds unis, et une capture réelle du produit à la place des trois pictos.
- `client/src/components/CompactFocusTimer.tsx:34`, `:56-57` : tout le minuteur de l'en-tête est une `div` cliquable, donc inatteignable au clavier, et son bouton lecture fait 14 × 14 px avec `focus:outline-none`. Le texte « 25:00 » est à 4,34:1 (slate-500 sur slate-100, seuil 4,5). → Un `<Link>` pour la zone qui mène à `/edu/focus`, un bouton d'au moins 24 px avec un anneau de focus visible, et `text-slate-600`.
- `client/src/components/layout/EduSidebar.tsx:55` : « Nouveau Sujet » passe par `window.prompt()`, sans validation ni annulation propre, et le style ne suit pas le thème. → La même modale que pour la création de cours.

## Mineur

- `client/src/pages/HubPage.tsx:34` : « Bonjour, {partie de l'email avant @} 👋 », qui devient « Bonjour, Utilisateur 👋 » si l'utilisateur n'est pas chargé (vu). → Utiliser `activeProfile.name`, ou juste « Choisissez votre espace ».
- `client/src/components/mode-toggle.tsx:17` : le nom lu par les lecteurs d'écran est l'anglais « Toggle theme », alors que le `title` est en français. → `t('theme.toggle')` dans le `sr-only`.
- `client/src/layouts/EduLayout.tsx:115-134` : le bouton « Retour » devine avec `window.history.length > 2`, ce qui peut faire sortir de l'app quand on a ouvert un lien direct. Son `aria-label` dit « Retour au menu » alors qu'il revient en arrière. → Remonter dans la hiérarchie (item → cours → tableau de bord) plutôt que dans l'historique.
- `client/src/pages/Dashboard.tsx:499` : `toLocaleDateString(undefined, …)` suit la langue du navigateur, pas celle de l'app. → Passer `language`.
- `client/src/pages/Dashboard.tsx:481` : l'icône Sparkles sert à la fois à « Génération IA » et à « Activité récente », alors que cette liste est en fait celle des éléments *créés* récemment. → Une icône par sens, et le titre « Ajouts récents ».
- `client/src/pages/Dashboard.tsx:202-221`, `:262`, `:437`, `:465`… : beaucoup de textes en `language === 'fr' ? … : …` dans le composant au lieu de `t()`. Ils échappent au fichier de traduction. → Les déplacer dans `language-provider.tsx`.
- `client/src/components/layout/EduSidebar.tsx:136-140`, `:165-169` : en mode replié, la barre affiche « ... » à la place de l'arbre, et une infobulle « Profile » dépend d'un `group` qui n'existe pas. → Montrer les pastilles de couleur des cours, et supprimer l'infobulle morte.
- `client/src/components/ui/StatCard.tsx:40`, `:78` et `EduSidebar.tsx:123` : petites capitales espacées sur chaque intitulé. → Casse normale, en semi-gras.

…et environ 590 autres occurrences du détecteur hors du périmètre (finance, éditeurs, quiz). Les plus fréquentes : `transition-all` (82), capitales espacées (102), emoji en guise d'icônes (94, surtout dans les catégories du calendrier), `div` cliquables (47) et icônes Sparkles (52).

## Demander d'abord

- **Nom du produit.** La landing dit HubTrack, la barre latérale, la bannière PWA et la page de connexion seule (`AuthPage.tsx:57-58`) disent EduTrack, et le manifest dit « EduTrack - HubTrack ». Unifier toucherait à l'identité, donc c'est à décider par toi.
- **L'étape du hub à chaque connexion.** `AuthPage.tsx:33` et `LandingPage.tsx:32` envoient toujours vers `/hub`. Proposition : retenir le dernier espace utilisé et y aller directement, le hub restant accessible depuis la barre latérale. Cela change la navigation.
- **La série et les minutes Focus.** Exclure les sessions `daily_login` des analytics change les chiffres que l'utilisateur voit déjà, et la façon dont les données sont comptées.
- **« Nouveau Sujet » contre « Nouveau Cours » contre dossier.** Renommer touche un contrôle fréquent, donc à valider avant de changer.
- **Les tokens de couleur** (`index.css:201-261`) sont la palette shadcn d'origine, avec le bleu Tailwind en couleur principale. Si le logo a une couleur de marque, c'est elle qui devrait remplacer ce bleu générique.

## À garder

- Le **thème Minecraft** (`index.css` et `Dashboard.tsx`) : c'est la seule partie de l'app qui ne pourrait appartenir à aucun autre produit. Il mérite d'inspirer le thème par défaut plutôt que de rester une option.
- « **Reprendre <cours>** » comme action principale du tableau de bord : c'est la bonne idée, il suffit qu'elle dise vrai.
- La **palette de commandes ⌘K** dans l'en-tête, les couleurs et emoji de cours choisis par l'utilisateur, la barre hors ligne.
- Le formulaire de connexion : vrais `<label>`, `type="email"`, `autocomplete="username"`, focus visible sur les champs.
- `lazyWithRetry` dans `App.tsx`, qui recharge une seule fois après un déploiement : discret et utile.

## Non vérifié

- **Performance : non profilée.** Pistes statiques :
  - Inter et Caveat sont chargées depuis Google Fonts (`index.html:36-45`), et 12 familles sont déclarées en local (`index.css:5-196`), mais le `body` s'affiche en police système (mesuré : `ui-sans-serif, system-ui…`). Ce sont des octets et une requête vers Google (donc une question RGPD) pour rien.
  - Le tableau de bord charge 1 000 éléments (`Dashboard.tsx:51`) pour compter des notes et des exercices, alors que l'API pourrait renvoyer des totaux.
- Tableau de bord **avec données réelles** : non vu, le backend demande Postgres et un `.env` absent. Les constats correspondants viennent du code.
- Pas de capture à 768 ni à 1920 px, pas de zoom à 200 %, pas de lecteur d'écran réel, pas de taille de texte maximale.
- Les espaces FinanceTrack, cours, éléments et étude sont hors périmètre, tout comme les occurrences `invented-stat` de `finance/` (celles de `SavingsPage.tsx:158-160` semblent être des graduations d'axe).
- Le détecteur a analysé 229 fichiers, sans fichier illisible ni ignoré. Les tests et `dist/` ne sont pas lus.
