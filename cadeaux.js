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
  { id: "four", name: "Four" },
  { id: "aspirateur", name: "Aspirateur" },
  { id: "fer-a-repasser", name: "Fer à repasser" },
  { id: "couverts", name: "Couverts, cuillères et fourchettes" },
  { id: "verres", name: "Verres" },
  { id: "marmite", name: "Marmite" },
  { id: "poele", name: "Poêle" },
  { id: "plateau-de-service", name: "Plateau de service" },
  { id: "boites-de-conservation", name: "Boîtes de conservation" },
  { id: "ustensiles-de-cuisine", name: "Ustensiles de cuisine divers" },
  { id: "rideaux", name: "Rideaux" },
  { id: "nappe-de-table", name: "Nappe de table" },
  { id: "table-a-manger", name: "Table à manger" },
  { id: "chaises", name: "Chaises" },
  { id: "table-basse", name: "Table basse" },
  { id: "tapis", name: "Tapis" },
  { id: "lampe-de-chevet", name: "Lampe de chevet" },
  { id: "petits-vases", name: "Petits vases" },
  { id: "vases-moyens", name: "Vases moyens" },
  { id: "cadres-photo", name: "Cadres photo" },
  { id: "serviettes-de-cuisine", name: "Serviettes de cuisine" },
  { id: "panier-a-linge", name: "Panier à linge" },
  { id: "etendoir-a-linge", name: "Étendoir à linge" }
];
