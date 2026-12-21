export type Answers = Record<string, string>;
export const articles = [
  [
    'Adoption du règlement',
    'La direction arrête le règlement du CSE après avoir recueilli les suggestions des élus. La signature du président suffit pour son entrée en vigueur.',
  ],
  [
    'Fréquence des réunions',
    'Pendant la saison sportive, les réunions ordinaires ont lieu à la fin de chaque trimestre. Le président peut reporter une réunion au trimestre suivant si deux Grands Prix se succèdent.',
  ],
  [
    'Visioconférence',
    'Le président peut décider seul de tenir à distance toutes les réunions de la saison, y compris lorsque les équipes sont de retour sur le site.',
  ],
  [
    'Ordre du jour',
    'Le président et la secrétaire établissent ensemble l’ordre du jour. Le président peut toutefois écarter une consultation obligatoire si la préparation des essais le justifie.',
  ],
  [
    'Votes',
    'Lors de chaque consultation des élus en tant que délégation du personnel, le président participe au vote. Sa voix départage les élus en cas d’égalité.',
  ],
  [
    'Procès-verbal',
    'La direction des ressources humaines rédige le procès-verbal de chaque réunion. La secrétaire peut proposer des modifications, sous réserve de l’accord du directeur.',
  ],
  [
    'Frais de réunion',
    'Les élus décident que l’entreprise rembourse les repas pris lors de chaque réunion préparatoire, dans la limite de 28 € par personne.',
  ],
  [
    'Réclamations des salariés',
    'Un temps est réservé en début de réunion aux réclamations transmises par les salariés. Les élus restent disponibles pour les recueillir entre deux réunions.',
  ],
];
export const questions = [
  'Qui établit l’ordre du jour et quel rôle la secrétaire peut-elle jouer en cas de désaccord ?',
  'La consultation sur la politique sociale et la suppression de la prime suivent-elles les mêmes règles d’inscription ? Justifiez votre réponse pour chaque sujet.',
  'Si Antoine Delmas maintient son refus, quelles démarches proposez-vous et dans quel ordre ?',
];
export const position = [
  'Choix de l’intervention',
  'Faits à rappeler',
  'Position collective',
  'Demandes et propositions',
  'Suites à donner',
];
export const prompts = [
  'Les questions diverses suffisent-elles pour exprimer le désaccord des élus ? Justifiez la forme choisie et précisez sa portée.',
  'Que s’est-il passé et quels salariés sont concernés ?',
  'Que souhaitez-vous déclarer au nom du comité pendant la réunion ?',
  'Que demandez-vous à la direction ? Quelle alternative proposez-vous ?',
  'Qui assurera le suivi et quand demanderez-vous une réponse ?',
];
export const anomalies = [
  'Anomalie identifiée',
  'Conséquence possible',
  'Action à engager',
];
export const decisions = ['Conforme', 'À modifier', 'À supprimer'];
export const forms = ['Avis du CSE', 'Motion', 'Déclaration', 'Autre démarche'];
export function sections(a: Answers) {
  const list = articles.map(([name, prompt], i) => ({
    title: 'Article ' + (i + 1) + ' • ' + name,
    prompt,
    fields: [
      'Décision',
      'Justification',
      ...(a['d' + i] === decisions[1] ? ['Nouvelle rédaction'] : []),
    ],
    values: [a['d' + i], a['j' + i], a['r' + i]],
  }));
  list.push({
    title: 'Convocation et ordre du jour',
    prompt: 'Réunion du 14 janvier 2027 • Salle Paddock',
    fields: Array.from(
      { length: Number(a.count) || 1 },
      (_, i) => 'Observation ' + (i + 1),
    ),
    values: Array.from({ length: Number(a.count) || 1 }, (_, i) =>
      anomalies
        .map((v, j) => v + ' : ' + (a['m' + i + '-' + j] || 'Non renseigné'))
        .join('\n'),
    ),
  });
  list.push({
    title: 'Demandes de la secrétaire',
    prompt: 'Échange du 6 janvier 2027',
    fields: questions,
    values: questions.map((_, i) => a['q' + i]),
  });
  list.push({
    title: 'Position du CSE',
    prompt: 'Alpine Racing Technologies • Réunion du 14 janvier 2027',
    fields: ['Forme retenue', ...position],
    values: [
      a.form === forms[3] ? a.other : a.form,
      ...position.map((_, i) => a['p' + i]),
    ],
  });
  return list;
}
