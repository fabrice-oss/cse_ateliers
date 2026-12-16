export const contexte = [
  "Citroën Sipa Automobiles Mont-de-Marsan compte 35 salariés : 15 à l’atelier mécanique et à la carrosserie-peinture (dont 5 femmes et 2 apprentis), 6 préparateurs de véhicules et convoyeurs, 2 magasiniers, 2 vendeurs et conseillers service, 10 salariés administratifs.",
  "Les préparateurs VO travaillent en partie sur l’aire de lavage extérieure ; le samedi, un seul préparateur assure le lavage. Les convoyeurs déplacent chaque jour des véhicules entre les sites et chez les clients.",
  "L’année 2026 a été chargée : depuis mars, l’atelier réalise lui-même les interventions sur les batteries haute tension des véhicules électriques, dans une zone dédiée, avec deux techniciens habilités.",
  "Le 22 juillet, un préparateur a fait un malaise sur l’aire de lavage sous la toiture métallique, près des portes ouvertes plein sud (arrêt de travail de huit jours).",
  "Lors des réunions du CSE, plusieurs salariées ont signalé que les combinaisons de travail et les gants anti-coupure n’existent qu’en tailles L et XL. Les conseillers service évoquent des clients de plus en plus agressifs au comptoir, et les vendeurs des objectifs mensuels « intenables » depuis le lancement des nouveaux modèles électriques.",
  "La direction a inscrit à l’ordre du jour de la réunion du 14 octobre la consultation du CSE sur la mise à jour annuelle du DUERP et sur le PAPRIPACT 2027. Les documents ci-dessous sont joints à la convocation."
];
export const questions = [
  "Repérez les insuffisances du DUERP au regard des règles présentées en formation. Classez-les : méthode d’évaluation, risques absents ou sous-évalués, mesures de prévention.",
  "Quels événements et quelles informations de l’année 2026 le CSE peut-il mobiliser pour étayer son avis ?",
  "Analysez le projet de PAPRIPACT : répond-il à ce qu’exige ce programme ?",
  "Rédigez le projet d’avis motivé que le CSE pourrait adopter le 14 octobre (constats, demandes précises, sens de l’avis).",
  "La direction répond en réunion : « Votre avis ne nous lie pas, et de toute façon le DUERP existe. » Que lui répondez-vous et quelles suites le CSE peut-il envisager ?"
];

export const documents = [
  {
    title: 'Extrait du document unique d’évaluation des risques professionnels',
    version: 'Version 2026 — Mise à jour annuelle',
    columns: ['Unité de travail', 'Risque', 'G', 'F', 'Criticité', 'Mesures existantes', 'Mesures à prévoir'],
    rows: [
      ['Tout le personnel', 'Chute de plain-pied', 2, 2, 4, 'Chaussures de sécurité', 'Sensibiliser le personnel'],
      ['Atelier mécanique', 'Travail sous véhicule levé (pont, cric)', 4, 3, 12, 'Ponts élévateurs installés', 'Rappeler les consignes'],
      ['Atelier mécanique', 'Manutention (roues complètes, batteries 12 V, boîtes de vitesses)', 3, 4, 12, 'Formation gestes et postures (2018)', 'Néant'],
      ['Préparation VO', 'Exposition au soleil (aire de lavage)', 2, 2, 4, 'Casquette fournie', '—'],
      ['Carrosserie-peinture', 'Produits chimiques (peintures, diluants, durcisseurs)', 3, 2, 6, 'Fiches de données de sécurité disponibles au bureau, masques papier', '—'],
      ['Atelier / carrosserie', 'Bruit', 2, 3, 6, 'Bouchons d’oreille', '—'],
      ['Vente / réception / administratif', 'Travail sur écran', 1, 4, 4, '—', '—'],
      ['Tout le personnel', 'Risques psychosociaux', '—', '—', '—', 'Non concerné : bonne ambiance', '—'],
    ],
  },
  {
    title: 'Programme annuel de prévention des risques professionnels et d’amélioration des conditions de travail',
    version: 'Projet de PAPRIPACT 2027 — Consultation du CSE',
    columns: ['Action', 'Calendrier', 'Coût', 'Indicateur'],
    rows: [
      ['Rappel du port des EPI lors des réunions d’atelier', 'Année 2027', '—', '—'],
      ['Achat d’un cric rouleur neuf', 'À définir', '—', '—'],
      ['Sensibilisation aux chutes de plain-pied', 'À définir', '—', '—'],
    ],
  },
];
