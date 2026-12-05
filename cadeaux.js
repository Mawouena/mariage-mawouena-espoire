/* =====================================================
   LISTE DES CADEAUX
   =====================================================
   Chaque cadeau :
     id    : identifiant unique, sans espaces. Ne le changez plus une fois le site en ligne.
     name  : nom affiché
     desc  : description courte (facultatif)
     image : photo (facultatif) — ex. "assets/mixeur.jpg" ou un lien https://…
     link  : lien vers un modèle / une boutique (facultatif)

   Pour qu'un article puisse être offert par plusieurs personnes (ex. des chaises),
   découpez-le : { id: "chaises-1", name: "Chaises (lot 1)" }, { id: "chaises-2", name: "Chaises (lot 2)" }…
*/
const GIFT_LIST = [
  { id: "mixeur", name: "Mixeur" },
  { id: "micro-onde", name: "Micro-onde" },
  { id: "fer-a-repasser", name: "Fer à repasser" },
  { id: "couverts-lot-1", name: "Couverts, cuillères et fourchettes (lot 1)" },
  { id: "couverts-lot-2", name: "Couverts, cuillères et fourchettes (lot 2)" },
  { id: "verres-lot-1", name: "Verres (lot 1)" },
  { id: "verres-lot-2", name: "Verres (lot 2)" },
  { id: "marmite-lot-1", name: "Marmite (lot 1)" },
  { id: "marmite-lot-2", name: "Marmite (lot 2)" },
  { id: "poele-lot-1", name: "Poêle (lot 1)" },
  { id: "poele-lot-2", name: "Poêle (lot 2)" },
  { id: "plateau-de-service", name: "Plateau de service" },
  { id: "boite-de-rangement-lot-1", name: "Boîte de rangement (lot 1)" },
  { id: "boite-de-rangement-lot-2", name: "Boîte de rangement (lot 2)" },
  { id: "boite-de-rangement-lot-3", name: "Boîte de rangement (lot 3)" },
  { id: "ustensiles-de-cuisine", name: "Ustensiles de cuisine divers" },
  { id: "rideaux-lot-1", name: "Rideaux blancs (lot 1)" },
  { id: "rideaux-lot-2", name: "Rideaux rouge bordeaux (lot 2)" },
  { id: "rideaux-lot-3", name: "Rideaux beiges (lot 3)" },
  { id: "nappe-de-table-lot-1", name: "Nappe de table (lot 1)" },
  { id: "nappe-de-table-lot-2", name: "Nappe de table (lot 2)" },
  { id: "chaises", name: "Chaises" },
  { id: "table-basse", name: "Table basse" },
  { id: "tapis", name: "Tapis" },
  { id: "paillasson-welcome-lot-1", name: "Paillasson « Welcome » (lot 1)" },
  { id: "paillasson-welcome-lot-2", name: "Paillasson « Welcome » (lot 2)" },
  { id: "lampe-de-chevet", name: "Lampe de chevet" },
  { id: "petits-vases-lot-1", name: "Petits vases (lot 1)" },
  { id: "petits-vases-lot-2", name: "Petits vases (lot 2)" },
  { id: "petits-vases-lot-3", name: "Petits vases (lot 3)" },
  { id: "vases-moyens-lot-1", name: "Vases moyens (lot 1)" },
  { id: "vases-moyens-lot-2", name: "Vases moyens (lot 2)" },
  { id: "cadres-photo-lot-1", name: "Cadres photo (lot 1)" },
  { id: "cadres-photo-lot-2", name: "Cadres photo (lot 2)" },
  { id: "serviettes-de-cuisine", name: "Serviettes de cuisine" },
  { id: "panier-a-linge", name: "Panier à linge" },
  { id: "etendoir-a-linge-lot-1", name: "Étendoir à linge (lot 1)" },
  { id: "etendoir-a-linge-lot-2", name: "Étendoir à linge (lot 2)" },
  { id: "bouilloire", name: "Bouilloire" },
  { id: "carafe-lot-1", name: "Carafe (lot 1)" },
  { id: "carafe-lot-2", name: "Carafe (lot 2)" },
  { id: "theiere", name: "Théière" }
];
