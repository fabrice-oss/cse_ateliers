export const scenes = [
  ['Atelier mécanique et pneumatiques', '01-mecanique'],
  ['Carrosserie et peinture', '02-carrosserie'],
  ['Magasin de pièces détachées', '03-magasin'],
  ['Lavage, préparation et convoyage', '04-lavage'],
  ['Accueil, vente et administration', '05-accueil'],
].map(([name, id]) => ({name, id, src: '/ateliers/chasse-aux-risques/' + id + '.png'}));

export const lines = 15;
