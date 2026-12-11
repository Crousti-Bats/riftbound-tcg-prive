# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Un cercle d'amis, **pas forcément joueurs de Riftbound** : des proches qui collectionnent pour le plaisir, sans connaître les règles ni les cartes du vrai jeu. Ils viennent aussi bien en **petites visites au téléphone** (ouvrir le booster qui s'est rechargé, répondre à un échange, faire le mini-jeu du jour) qu'en **sessions plus longues sur PC** (trier la collection, parcourir le marché, préparer des échanges). Les deux usages comptent autant.

## Product Purpose

Un site privé (compte et mot de passe) pour collectionner et échanger les cartes Riftbound entre amis : ouvrir des boosters du set choisi avec les vrais taux de tirage et la vraie composition, compléter sa collection, échanger, acheter et vendre au marché contre des éclats, jouer à des mini-jeux. Réussite : on revient régulièrement ouvrir ses boosters, on sait ce qui nous manque, et on échange avec les autres.

## Positioning

Une collection Riftbound privée entre amis, sans argent réel : les boosters arrivent avec le temps (1 toutes les 10 minutes, 15 en réserve), tirés côté serveur avec les taux du vrai jeu, et tout se joue entre les membres du groupe (échanges, marché, mini-jeux).

## Operating Context

- Ouverture de boosters : moment fort, plein écran, avec une mise en scène par rareté.
- Collection, Catalogue, Marché, Échanges : écrans de tri et de recherche (filtres, pagination).
- Mini-jeux (« Devine le champion », Memory) qui rapportent des éclats.
- Discussion entre joueurs, notifications, annonce du site par l'admin.
- Application installable depuis le navigateur (PWA), sur téléphone, tablette et PC.

## Capabilities and Constraints

- Stack existante : Cloudflare Worker + Hono, D1 (SQLite), React 19 + Vite, TypeScript. Hébergement gratuit Cloudflare.
- Données de cartes jamais stockées en base : elles viennent de l'API riftbound-cards (images comprises). Seuls les `cardCode` et les quantités sont stockés.
- Tirages aléatoires uniquement côté serveur. Démarche DevSecOps : CI verte avant tout merge.
- Sets : Origins, Spiritforged, Unleashed, Vendetta, Radiance. Raretés et variantes du vrai jeu (Common à Ultime, Alt Art, Overnumbered, Signature, foil).
- Langue de l'interface : français ; noms de cartes et de types en anglais (source).

## Brand Commitments

- Nom affiché : « Riftbound TCG ».
- **On garde l'identité visuelle actuelle du site** (fond bleu nuit, accent or, mise en scène d'ouverture par set) et on la peaufine, sans refonte. Décision de l'utilisateur le 2026-12-11, après avoir écarté sept directions de refonte (tapis de jeu, client hextech, atlas de Runeterra, machine à capsules, album à vignettes, signalétique jaune, standard), jugées trop proches de l'univers Riftbound ou trop « faites par une IA ».
- L'écran d'ouverture des boosters reste tel quel.

## Evidence on Hand

- Images des cartes et illustrations des boosters par set (API riftbound-cards).
- Mises en scène d'ouverture par set déjà en place (`application-web/composants/ouverture-booster.css`, `application-web/outils/ouverture-scene.ts`).
- Aucune donnée d'audience, aucun témoignage : rien à inventer.

## Product Principles

1. Lisible pour quelqu'un qui ne connaît pas le jeu : raretés, variantes et valeurs expliquées en français simple.
2. Le téléphone d'abord, sans sacrifier le confort des longues sessions sur PC.
3. L'ouverture de booster est le moment fort ; le reste de l'interface sert la collection sans lui voler la vedette.
4. Équité : tout ce qui est aléatoire ou précieux se décide côté serveur.

## Accessibility & Inclusion

Pas d'exigence formelle établie. En place : réglage « Animations coupées » et respect de « réduire les animations » du système, navigation au clavier des panneaux.
