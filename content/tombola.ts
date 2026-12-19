/**
 * Tombola de fin d'année, mise en avant sur la page d'accueil.
 * Après le tirage, passer `afficher` à false pour retirer l'encart.
 */
export const tombola = {
  afficher: true as boolean,
  titre: "Tombola Biotrace",
  objectif: "Financer les projets de Biotrace",
  lienParticipation: "https://forms.gle/5Uwm6mza7eX56F4f7",
  prixTicket: "1 ticket = 2 €",
  finParticipation: "20 janvier 2027",
  tirage: "22 janvier 2027",
  lieu: "Faculté des Sciences — Campus Triolet",
  grosLot: {
    nom: "Un tour d’avion pour une personne",
    detail: "Au départ de Cuers, dans le Var — valeur : environ 200 €",
    photo: "/images/tombola/lots/avion.jpg",
  },
  /** Lot surprise (« d'autres surprises à venir ») : photo seule dans la grille de l'accueil. */
  surprise: { nom: "Lot surprise", photo: "/images/tombola/lots/grotte.jpg" },
  /** `photo` : image affichée dans la grille de l'accueil (`logo` : à afficher en entier, sur fond blanc). */
  lots: [
    { id: "l2b", nom: "2 places Concert L2B — Sud de France Arena", detail: "2 places pour le concert de L2B à la Sud de France Arena", valeur: "140 €", photo: "/images/tombola/lots/l2b.jpg" },
    { id: "mhsc", nom: "Maillot Montpellier Hérault Sport Club", detail: "Maillot du Montpellier Hérault Sport Club", valeur: "90 €", photo: "/images/tombola/lots/maillot-mhsc.jpg" },
    { id: "mhr", nom: "2 places pour un match de rugby du MHR", detail: "2 places pour un match de rugby du MHR à domicile", photo: "/images/tombola/lots/mhr.png", logo: true },
    { id: "cinema", nom: "Place de cinéma Pathé Gaumont Odysseum", detail: "Pathé Gaumont Odysseum", valeur: "36 €", photo: "/images/tombola/lots/cinema.jpg" },
    { id: "manucure", nom: "Une pose de manucure au choix", detail: "Une pose de manucure au choix", valeur: "45 à 70 €", photo: "/images/tombola/lots/manucure.jpg" },
    { id: "planet-ocean", nom: "Planet Ocean Montpellier : 1 place achetée = 1 place offerte", detail: "Planet Ocean Montpellier : 1 place achetée = 1 place offerte", photo: "/images/tombola/lots/planet-ocean.jpg" },
    { id: "cookiz", nom: "Un lot de cookies Cookiz", detail: "Un lot de cookies Cookiz", photo: "/images/tombola/lots/cookiz.jpg" },
  ] as { id: string; nom: string; detail: string; valeur?: string; photo?: string; logo?: boolean }[],
  affiches: [
    {
      src: "/images/tombola/tombola-infos.jpg",
      alt: "Affiche de la tombola Biotrace : objectif financer les projets Biotrace, 1 ticket = 2 euros, participation jusqu’au 20 janvier 2027, tirage au sort le 22 janvier 2027, Faculté des Sciences, campus Triolet, avec un QR code pour participer.",
      legende: "Tombola Biotrace — infos pratiques",
    },
    {
      src: "/images/tombola/tombola-lots.jpg",
      alt: "Affiche des lots de la tombola : maillot du Montpellier Hérault Sport Club, place de cinéma Pathé Gaumont Odysseum, pose de manucure, lot de cookies Cookiz, 2 places pour un match du MHR, Planet Ocean Montpellier, 2 places pour le concert de L2B à la Sud de France Arena.",
      legende: "Tombola Biotrace — les lots",
    },
    {
      src: "/images/tombola/tombola-gros-lot.jpg",
      alt: "Affiche du gros lot de la tombola : un tour d’avion pour une personne au départ de Cuers, dans le Var, d’une valeur d’environ 200 euros.",
      legende: "Tombola Biotrace — le gros lot",
    },
  ],
}
