export const contexte = [
  "L’atelier après-vente de la concession Volkswagen de Lescar emploie 32 salariés : mécaniciens, techniciens habilités aux véhicules électriques, carrossiers-peintres, un magasinier détaché à l’atelier et six apprentis, dont deux mineurs. L’atelier compte douze ponts élévateurs, un poste pneumatiques, une zone réservée aux véhicules électriques et hybrides, et une carrosserie avec cabine de peinture. Les clients déposent leur véhicule au hall de réception, qui donne directement sur l’atelier.",
  "Depuis le printemps, les remontées se multiplient : douleurs aux épaules et au dos au poste pneumatiques, maux de tête en fin de journée, « presque accident » en juin (un véhicule client déplacé en marche arrière a frôlé un mécanicien). Le registre des accidents bénins compte neuf inscriptions depuis janvier pour l’atelier (coupures, pincements, brûlures). La dernière inspection du CSE dans cette zone date de dix-huit mois. La campagne de montage des pneus hiver vient de commencer.",
  "Lors de sa réunion de septembre, le CSE a décidé de consacrer sa prochaine inspection à l’atelier mécanique, au poste pneumatiques et à la zone véhicules électriques.",
  "Votre sous-groupe constitue la délégation d’inspection. Le déroulement est le suivant : vous préparez l’inspection (question 1), puis le formateur vous remet le carnet de visite (document 4A), qui restitue ce que vous voyez et entendez sur le terrain."
];

export const situations = [
  "Passage entre le hall de réception et l’atelier : trois véhicules clients en attente sont garés sur l’allée piétonne ; le marquage au sol est effacé sur une quinzaine de mètres. Un client traverse l’atelier pour récupérer un objet dans sa voiture, levée sur un pont. Un jockey recule un véhicule vers la porte sectionnelle sans personne pour le guider.",
  "Poste pneumatiques : un mécanicien soulève à la main des roues complètes de SUV électrique (environ 28 kg) pour les placer sur l’équilibreuse. « Le lève-roue est en panne depuis trois semaines, on a signalé. La consigne affichée dit de l’utiliser, mais on fait comment ? En ce moment, c’est 40 roues par jour. »",
  "Un écran en salle de pause affiche, pour chaque mécanicien, son taux de productivité (heures facturées / heures de présence, objectif : 110 %) ; les noms sous l’objectif apparaissent en rouge. Un salarié : « Quand t’es en rouge, tu le sais. »",
  "Zone véhicules électriques : un ID.4 est levé sur un pont pour une intervention sur la batterie haute tension. Pas de balisage autour du véhicule, pas de pancarte de consignation. Un apprenti s’approche pour regarder. Les gants isolants sont posés sur l’établi, leur date de vérification est dépassée. Un mécanicien : « Le seul technicien habilité est en congé, on a commencé quand même pour tenir le délai. »",
  "Un véhicule diesel tourne au ralenti pour un diagnostic, portes de l’atelier fermées. Le flexible d’extraction des gaz d’échappement est posé au sol, non raccordé (« il est percé »). Deux mécaniciens disent avoir souvent mal à la tête en fin de journée. Le seul point d’eau se trouve dans les vestiaires.",
  "Un apprenti de 17 ans, en première année de CAP, positionne seul les bras d’un pont élévateur à deux colonnes et lève le véhicule. Interrogé, il explique : « Je fais comme les autres, on ne m’a rien expliqué de spécial. » L’étiquette de vérification périodique du pont est datée de 2024.",
  "Carrosserie : ponçage et utilisation de clés à chocs, le bruit oblige à crier pour se parler. Des bouchons d’oreille sont disponibles dans un distributeur ; la plupart des salariés ne les portent pas. Un carrossier : « Avec les bouchons, on n’entend plus les voitures qui bougent ni le klaxon du jockey. »",
  "Un extincteur est masqué par une pile de pneus ; l’issue de secours du fond de l’atelier est encombrée par un chariot de pièces et des pare-chocs démontés. Deux bidons de diluant ouverts sont posés près du poste de soudure, hors de l’armoire de sécurité."
];

export const preparation = [
  'Objet de l’inspection', 'Zone à inspecter', 'Date', 'Créneau horaire',
  'Membres participants', 'Durée prévisible', 'Personnes à solliciter', 'Documents à consulter',
];
export const observationRows = Array.from({length: 8}, (_, i) => i + 1);
export const columns = ['Famille de risque', 'Faits constatés (sans interprétation)', 'Salariés exposés', 'Priorité (1 à 3)', 'Proposition du CSE'];
export const report = ['Déroulement et constats', 'Notre ressenti', 'Notre analyse', 'Priorités et suites à donner', 'Destinataires du compte rendu'];

// Les 40 cellules gardent les clés 5 à 44 de la première version.
export const fieldKeys = [
  ...preparation.map((_, i) => 'prep.' + i),
  ...observationRows.flatMap((_, i) => columns.map((_, j) => String(5 + i * columns.length + j))),
  '4', 'ressenti', 'analyse', '3', 'destinataires',
];
