# Mini-boutique

Boutique en ligne simple, réalisée en TypeScript sans framework.

## Auteur

Abdou Rahmane Diallo

## Outils utilisés

- TypeScript et Vite
- HTML et CSS
- Node.js et npm
- Git et GitHub
- Visual Studio Code

## Arborescence

```
boutique-ts/
├── public/
│   └── favicon.svg
├── src/
│   ├── catalogue.ts   (liste des produits)
│   ├── main.ts        (page et événements)
│   ├── outils.ts      (prix, tri, sauvegarde)
│   ├── panier.ts      (règles du panier)
│   ├── style.css      (mise en forme)
│   └── types.ts       (types)
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

## Installation et lancement

```bash
npm install
npm run dev
```

Vérification et construction du site :

```bash
npm run build
```

## Partie 1

- Catalogue de produits
- Recherche et filtre par catégorie
- Panier avec ajout, retrait et total

## Partie 2

- Message de panier vide et bouton « Vider le panier »
- Stock respecté et affiché sur chaque produit
- Boutons + et - dans le panier
- Tri par prix ou par nom, combiné avec la recherche et la catégorie
- Livraison à 2 000 F, offerte dès 30 000 F après remise
- Code promo à tester : TERANGA10 (10 % de remise)
- Panier conservé après rechargement

## Organisation du code

- La logique est dans `panier.ts` et `outils.ts` ; `main.ts` gère la page.
- Les fonctions du panier ne modifient jamais le panier reçu.
- Le code n'utilise aucun `any`.
- Le panier enregistré est vérifié à la relecture.

## Versions

- `atelier-1` : fin de la partie 1
- `atelier-1-partie-2` : fin de la partie 2

## Site en ligne

https://rahmaned397-ctrl.github.io/boutique-ts/