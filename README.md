# Zodiaque & 28 Lettres

Application fondée sur le référentiel **Abjad Maghrébin**, les 28 lettres arabes, le zodiaque et les cycles lunaires.

## État actuel

**Version 1.5.38 — PWA Android avec icônes PNG 192/512 (512 maskable), mises à jour offline sûres qui préservent le cache précédent en cas d'échec, rapport de cache conforme à l'API Cache, diagnostic PWA, menu mobile accessible FR/AR/EN, calculs astronomiques renforcés, gestion IANA/DST, thème natal, validation stricte des coordonnées obligatoires, transfert catalogue→profil runtime avec erreurs affichées, confirmation des profils anciens et recherche locale de lieux et affichage UTC exact en heures/minutes (sans arrondi décimal), y compris dans le profil natal.**

Le dépôt contient notamment :

- référentiel Abjad Maghrébin verrouillé ;
- classification élémentaire 7 / 7 / 7 / 7 ;
- 12 signes, modalités et planètes ;
- calculateur Abjad avec normalisation orthographique arabe explicite (variantes d'alif et alif maqṣūra) ;
- conservation comme caractères non référencés des graphies hamzées et de la tāʾ marbūṭa, faute de règle validée ;
- parcours de synthèse du profil relié au calcul Abjad ;
- phases et structure lunaire ;
- calculs astronomiques avec Astronomy Engine 2.1.19 ;
- runtime Astronomy Engine préparé localement à partir du package npm épinglé ;
- longitudes géocentriques dans l'écliptique vrai de la date (ECT) ;
- positions du Soleil, de la Lune et des planètes ;
- lever/coucher et prochains quartiers lunaires ;
- profil de naissance avec Soleil, Lune, Ascendant et Milieu du Ciel ;
- maisons en signes entiers, explicitement configurées ;
- aspects majeurs avec orbes explicites ;
- synthèse symbolique des éléments et modalités ;
- roue zodiacale visuelle basée uniquement sur les longitudes calculées ;
- diagnostic astronomique sans coordonnées géographiques codées en dur ;
- localisation du profil avec ville/pays, coordonnées, altitude et fuseau IANA ;
- catalogue local de lieux de référence avec recherche ville/pays/fuseau ;
- conversion centralisée heure civile → UTC avec règles historiques/DST ;
- refus explicite des heures civiles inexistantes ou ambiguës dans le convertisseur IANA ;
- module lunaire unifié synchronisé avec les coordonnées du profil ;
- interface FR / العربية / EN avec RTL arabe ;
- PWA / service worker enregistré et cache versionné ;
- diagnostic visible de l'installation Android et des ressources hors connexion, traduit FR/AR/EN ;
- icônes d'installation PNG 192 × 192 et 512 × 512 (512 maskable), avec variantes SVG ;
- mise à jour partielle mise en attente, ancien cache conservé jusqu'à ce que le nouveau soit complet ;
- rapport Cache API stocké avec un objet Request, vérifié à l'activation ;
- repli sur la page d'accueil mise en cache lors d'une navigation hors connexion.

## Astronomie

La page **Astronomie** affiche les positions techniques. Les longitudes du thème natal sont géocentriques et exprimées dans l'écliptique vrai de la date (ECT). Le Soleil utilise `SunPosition`; les autres corps sont convertis depuis `GeoVector` vers ECT. Les coordonnées horizontales ne sont calculées que lorsqu'un observateur est explicitement défini.

Le moteur de production est Astronomy Engine **2.1.19** et le runtime navigateur est préparé localement à partir du package npm épinglé. L'application ne fabrique ni ne simule de données astronomiques.

## Localisation et heure

Le module sépare lieu descriptif, coordonnées, fuseau IANA, heure civile et instant UTC. Les règles historiques/DST sont fournies par `Intl`. Les heures civiles inexistantes ou ambiguës lors d'une transition sont signalées plutôt que résolues silencieusement. Les champs latitude/longitude vides ne sont jamais convertis en 0° : seuls les zéros explicitement saisis sont acceptés. L'altitude est facultative (0 m par défaut), mais toute valeur saisie doit être numérique et non négative.

## Thème natal

Le profil astronomique utilise les longitudes géocentriques ECT, puis applique séparément les conventions astrologiques symboliques pour les signes, maisons et aspects. Aucune correspondance aux 28 lettres n'est ajoutée par le moteur.

## PWA

Le manifeste définit explicitement la langue, le sens, l'identité et le périmètre de l'application. Les icônes PNG 192/512 améliorent la compatibilité Android (l'icône 512 est déclarée maskable); les SVG restent en repli. Le service worker utilise un cache versionné incluant les icônes PNG, le runtime astronomique local et les référentiels. Le diagnostic sélectionne le cache le plus récent par comparaison numérique des versions (1.10.0 est correctement supérieur à 1.9.99), pas par tri lexical. La carte PWA vérifie les ressources mises en cache et liste les manquantes. En cas de cache incomplet lors d'une mise à jour, le nouveau worker reste en attente et les caches précédents ne sont pas supprimés. Le rapport du cache est stocké et lu avec des objets Request conformes à l'API Cache. Le test runtime automatise cache complet/partiel, rotation de cache, cache-first, navigation offline et réponse 503.

## Règles fondamentales

Aucune correspondance lettre → signe → planète n'est inventée. Lorsqu'une correspondance n'est pas présente et sourcée dans le référentiel, l'application indique qu'elle est non définie.

Les interprétations astrologiques sont présentées comme **traditionnelles/symboliques et non scientifiques**.

## Validation

`npm run validate` prépare le runtime Astronomy Engine local à partir de la version 2.1.19 puis vérifie le référentiel, la structure, le profil astronomique, les longitudes géocentriques ECT, l'analyse Abjad, la roue visuelle, la localisation, les fuseaux IANA/DST, le module lunaire, le runtime local, la PWA, les scénarios hors connexion et la syntaxe des modules JavaScript.


## Correspondance traditionnelle

La rubrique « Correspondance traditionnelle » est navigable au clavier et défilable horizontalement sur mobile. Elle affiche désormais la table configurée par l'utilisateur (28 lignes et 9 colonnes), conservée dans `referentiel/correspondances_traditionnelles.json` sous `traditional_table_rows`. Les champs sont des données traditionnelles/configurées, symboliques et non scientifiques, et restent séparés des calculs astronomiques.


### 1.5.33 — Vérification stricte de la complétude offline

Le diagnostic PWA ne marque plus le cache comme « vérifié » uniquement parce que les ressources essentielles répondent. Il exige aussi un rapport Service Worker présent, associé à la version du cache, dont le nombre total correspond exactement à l'inventaire requis (41 ressources), dont le nombre mis en cache est identique et dont la liste d'échecs est vide. Le Service Worker et le diagnostic utilisent désormais le même inventaire (y compris la racine `./`); le test statique refuse toute divergence ou doublon. Un rapport absent, périmé, incohérent ou partiel est signalé comme non certifié/incomplet. Les tests couvrent les rapports avec total incohérent.


### 1.5.35 — validation stricte avant rotation du cache

Le Service Worker ne supprime plus les anciens caches à l’activation sur la seule base d’un tableau `failed` vide. Le rapport doit correspondre exactement à la version du cache actif, à l’inventaire `ASSETS` (total et ressources mises en cache), et contenir une liste d’échecs vide. Le test runtime falsifie successivement le total, le compteur cached, la version et la liste failed, puis vérifie que le cache précédent est conservé. Les tests complets CI restent requis avant fusion.


### 1.5.37 — Détection de l'application installée

Le panneau PWA détecte les modes standalone Android/iOS et l'événement `appinstalled`. Lorsqu'elle est déjà installée, l'action d'installation est désactivée et remplacée par un état « Déjà installée » avec des instructions de lancement depuis l'écran d'accueil. Les tests couvrent les trois signaux d'installation.


### 1.5.38 — Icône iOS pour l’écran d’accueil

L’index HTML déclare maintenant `apple-touch-icon` vers l’icône PNG 192 × 192 existante, en complément du manifest Android. L’asset est déjà précaché; aucun nouvel asset ni changement d’inventaire offline n’est requis. La validation PWA vérifie la déclaration et la présence dans le Service Worker.

## APK Android

Un APK Android debug installable est généré par GitHub Actions (build Capacitor/Gradle, sans secret ni frais). Le workflow est déclenché automatiquement après fusion sur `main` des changements applicatifs, ou manuellement depuis **Actions → Build Android APK → Run workflow**. Une fois le build réussi, ouvre le run, télécharge l'artefact `zodiaque-28-lettres-android-apk`, extrait le fichier `app-debug.apk`, puis ouvre-le sur Android et autorise l'installation depuis cette source si le système le demande. Cette APK debug n'est pas une version signée de publication Play Store. Le test sur appareil et le mode hors connexion réel restent à confirmer.
