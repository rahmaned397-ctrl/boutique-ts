import "./style.css";
import { catalogue } from "./catalogue.ts";
import { estTri, formatPrix, panierVersTexte, texteVersPanier, trierProduits } from "./outils.ts";
import type { LignePanier, Produit, Tri } from "./types.ts";
import { ajouterAuPanier, changerQuantite, codeValide, nombreArticles, quantiteDans, resumeCommande, retirerDuPanier } from "./panier.ts";


// 1. Les éléments de la page
function trouver<T extends HTMLElement>(selecteur: string): T {
  const element = document.querySelector<T>(selecteur);
  if (!element) {
    throw new Error(`Élément ${selecteur} introuvable : vérifiez index.html`);
  }
  return element;
}

const zoneCatalogue = trouver<HTMLDivElement>("#catalogue");
const listePanier = trouver<HTMLUListElement>("#lignes-panier");
const zoneTotal = trouver<HTMLElement>("#total");
const compteur = trouver<HTMLSpanElement>("#compteur");
const champRecherche = trouver<HTMLInputElement>("#recherche");
const filtreCategorie = trouver<HTMLSelectElement>("#filtre-categorie");
const choixTri = trouver<HTMLSelectElement>("#tri");
const formulairePromo = trouver<HTMLFormElement>("#formulaire-promo");
const champCode = trouver<HTMLInputElement>("#code-promo");
const messagePromo = trouver<HTMLParagraphElement>("#message-promo");
const zoneSousTotal = trouver<HTMLSpanElement>("#sous-total");
const zoneRemise = trouver<HTMLSpanElement>("#remise");
const zoneLivraison = trouver<HTMLSpanElement>("#livraison");
const messageVide = trouver<HTMLParagraphElement>("#panier-vide");
const boutonVider = trouver<HTMLButtonElement>("#vider");

// 2. L'état : le contenu du panier
const CLE_PANIER = "boutique-panier";
let panier: LignePanier[] = texteVersPanier(localStorage.getItem(CLE_PANIER), catalogue);
let tri: Tri = "aucun";
let codePromo = "";

// 3. Le catalogue
function creerCarte(produit: Produit): HTMLElement {
  const carte = document.createElement("article");
  carte.className = "carte";

  const titre = document.createElement("h3");
  titre.textContent = produit.nom;

  const prix = document.createElement("p");
  prix.className = "prix";
  prix.textContent = formatPrix(produit.prix);

  const reste = produit.stock - quantiteDans(panier, produit.id);
  const stock = document.createElement("p");
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.textContent = "Ajouter au panier";

  if (produit.stock === 0) {
    stock.textContent = "Rupture de stock";
    bouton.textContent = "Épuisé";
    bouton.disabled = true;
  } else if (reste === 0) {
    stock.textContent = "Tout le stock est dans votre panier";
    bouton.textContent = "Stock atteint";
    bouton.disabled = true;
  } else {
    stock.textContent = reste <= 3 ? `Plus que ${reste} disponible(s)` : `En stock : ${reste}`;
    bouton.addEventListener("click", () => {
      panier = ajouterAuPanier(panier, produit);
      mettreAJour();
    });
  }

  carte.append(titre, prix, stock, bouton);
  return carte;
}

function produitsAffiches(): Produit[] {
  const texte = champRecherche.value.trim().toLowerCase();
  const categorie = filtreCategorie.value;
  const filtres = catalogue.filter((p) => {
    const bonneCategorie = categorie === "toutes" || p.categorie === categorie;
    const bonNom = p.nom.toLowerCase().includes(texte);
    return bonneCategorie && bonNom;
  });
  return trierProduits(filtres, tri);
}

choixTri.addEventListener("change", () => {
  if (estTri(choixTri.value)) {
    tri = choixTri.value;
    afficherCatalogue();
  }
});

function afficherCatalogue(): void {
  const produits = produitsAffiches();
  if (produits.length === 0) {
    zoneCatalogue.textContent = "Aucun produit ne correspond à votre recherche.";
    return;
  }
  zoneCatalogue.replaceChildren(...produits.map(creerCarte));
}

// 4. Le panier
function creerBouton(texte: string, action: () => void): HTMLButtonElement {
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.textContent = texte;
  bouton.addEventListener("click", action);
  return bouton;
}

function creerLignePanier(ligne: LignePanier): HTMLLIElement {
  const { produit, quantite } = ligne;

  const moins = creerBouton("-", () => {
    panier = changerQuantite(panier, produit.id, -1);
    mettreAJour();
  });
  const plus = creerBouton("+", () => {
    panier = changerQuantite(panier, produit.id, 1);
    mettreAJour();
  });
  plus.disabled = quantite >= produit.stock;
  const retirer = creerBouton("Retirer", () => {
    panier = retirerDuPanier(panier, produit.id);
    mettreAJour();
  });

  const li = document.createElement("li");
  li.append(moins, ` ${quantite} `, plus, ` ${produit.nom} : ${formatPrix(produit.prix * quantite)} `, retirer);
  return li;
}

function afficherPanier(): void {
  messageVide.hidden = panier.length > 0;      // cache le message s'il y a des articles
  boutonVider.disabled = panier.length === 0;  // grise le bouton si le panier est vide
  listePanier.replaceChildren(...panier.map(creerLignePanier));
  const resume = resumeCommande(panier, codePromo);
  zoneSousTotal.textContent = formatPrix(resume.sousTotal);
  zoneRemise.textContent = formatPrix(resume.remise);
  zoneLivraison.textContent = resume.livraison === 0 ? "Offerte" : formatPrix(resume.livraison);
  zoneTotal.textContent = formatPrix(resume.total);
  compteur.textContent = String(nombreArticles(panier));
}

function mettreAJour(): void {
  localStorage.setItem(CLE_PANIER, panierVersTexte(panier));
  afficherCatalogue();
  afficherPanier();
}

// 5. Les événements et le premier affichage
champRecherche.addEventListener("input", afficherCatalogue);
filtreCategorie.addEventListener("change", afficherCatalogue);

boutonVider.addEventListener("click", () => {
  if (confirm("Vider tout le panier ?")) {
    panier = [];
    mettreAJour();
  }
});

formulairePromo.addEventListener("submit", (evenement) => {
  evenement.preventDefault(); // la page ne se recharge pas
  codePromo = champCode.value;
  messagePromo.textContent = codeValide(codePromo)
    ? "Code TERANGA10 appliqué : 10 % de remise."
    : "Code inconnu.";
  afficherPanier();
});

afficherCatalogue();

afficherPanier();