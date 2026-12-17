export const identity = ['Métier observé', 'Service ou unité de travail', 'Poste du ou des salariés observés (sans nom)', 'Salariés exposés (nombre)', 'Date et durée de l’observation', 'Élus présents'];
export const sections = [
  { name: 'Individu', title: 'Qui est le salarié ?', questions: [
    'Poste occupé, qualification et niveau',
    'Contrat (CDI, CDD, intérim, apprenti), ancienneté dans le poste et dans l’entreprise',
    'Formations reçues (métier et sécurité) et habilitations (électrique véhicules, CACES…)',
    'Accueil sécurité à l’arrivée. Qui l’a formé au poste ?',
    'Suivi médical à jour ? Restrictions ou aménagement de poste ?',
    'EPI fournis. Sont-ils adaptés et portés ?',
    'Ce qu’il dit de son travail, ce qui est difficile, ce qui l’inquiète',
  ] },
  { name: 'Tâche', title: 'Que fait-il, et comment ?', questions: [
    'Tâches principales sur une journée type',
    'Travail prévu (procédures, consignes) et travail réel. Qu’est-ce qui se fait vraiment, et pourquoi ?',
    'Cadence, objectifs, temps impartis',
    'Horaires, pauses, heures supplémentaires',
    'Interruptions, imprévus, urgences',
    'Travail seul ou isolé ? Peut-il demander de l’aide ?',
  ] },
  { name: 'Matériel', title: 'Avec quoi travaille-t-il ?', questions: [
    'Équipements, machines et outils utilisés',
    'Produits utilisés. Fiches de données de sécurité disponibles ?',
    'État, entretien et vérifications périodiques',
    'Matériel adapté au salarié et à la tâche ? En manque-t-il ?',
    'Notices et consignes d’utilisation accessibles ?',
  ] },
  { name: 'Milieu', title: 'Dans quel environnement ?', questions: [
    'Lieu de travail (place, encombrement, circulation, état des sols)',
    'Ambiances (bruit, éclairage, chaleur ou froid, ventilation, poussières, gaz)',
    'Coactivité avec d’autres équipes, des clients ou des entreprises extérieures',
    'Ambiance d’équipe, relations avec la hiérarchie et les clients',
    'Locaux sociaux (vestiaires, sanitaires, coin pause)',
  ] },
];
export const columns = ['Situation de travail observée (ce que fait le salarié, où, avec quoi)', 'Danger ou situation dangereuse', 'Dommage redouté', 'Actions de prévention proposées par le CSE'];
export const dates = ['Date de l’analyse', 'Restitution en réunion du CSE le', 'Transmis à l’employeur pour le DUERP le'];
export const scales = [
  ['Légère — gêne ou petite blessure sans arrêt de travail', 'Moyenne — blessure ou maladie avec arrêt de travail', 'Grave — séquelles durables, incapacité permanente', 'Très grave — invalidité lourde ou décès'],
  ['Rare — quelques fois par an', 'Occasionnelle — quelques fois par mois', 'Fréquente — chaque semaine', 'Permanente — chaque jour'],
];
export const levels = [
  ['1 à 3', 'Faible', 'À surveiller', '#d6efdb'],
  ['4 à 6', 'Moyenne', 'Action à planifier', '#fff0ae'],
  ['8 ou 9', 'Élevée', 'Action rapide', '#ffd7aa'],
  ['12 à 16', 'Très élevée', 'Action immédiate', '#ffc5c1'],
];
export const rows = [1, 2, 3, 4, 5];
export type Answers = Record<string, string>;
export function rating(data: Answers, n: number) {
  const g = Number(data['g'+n]), f = Number(data['f'+n]);
  if (![g,f].every(x => Number.isInteger(x) && x >= 1 && x <= 4)) return null;
  const score = g * f;
  const [,level,action,color] = levels[score <= 3 ? 0 : score <= 6 ? 1 : score <= 9 ? 2 : 3];
  return { score, level, action, color };
}
