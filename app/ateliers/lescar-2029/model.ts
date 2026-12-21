import type dossier from './dossier.json';
export type Case = typeof dossier;
export type Answers = Record<string, string>;
export type Section = {
  title: string;
  prompt: string;
  fields: string[];
  values: string[];
  formal?: boolean;
};
export const titles = [
  'Identifier la consultation',
  'Calendrier et moyens',
  'Analyser le plan',
  'Préparer les questions',
  'Rendre l’avis',
];
export const labels = [
  'Question à poser',
  'Réponse attendue',
  'Utilisation dans l’avis',
  'Réponse de la direction en séance',
];
export const steps = [
  'Procédure de consultation',
  'Qualité des informations',
  'Conséquences du plan',
  'Orientations alternatives',
  'Demandes et suivi',
  'Avis et vote',
  'Relire et exporter',
];
export const votes = ['Pour', 'Contre', 'Abstentions'];
export const meeting =
  'Établissements Lavillauroy — CSE de Pau-Lescar — Plan « Lescar 2029 »';
export function prepare(d: Case, a: Answers) {
  const value = (id: string) => a[id]?.trim() || '';
  const count = Number(a.count) || 8;
  const axes = d.axes.map((title, i) => ({
    title,
    prompt: d.plan[i + 1][1],
    fields: d.grid.slice(1),
    values: d.grid.slice(1).map((_, j) => value('axis' + i + '-' + j)),
  }));
  const requests = Array.from({ length: count }, (_, i) => ({
    title: 'Priorité ' + (i + 1),
    prompt: 'Questions à la direction',
    fields: labels,
    values: labels.map((_, j) => value('ask' + i + '-' + j)),
  }));
  const questions = d.questions.map((prompt, i) => ({
    title: titles[i],
    prompt,
    fields: ['Réponse du groupe'],
    values: [value('q' + i)],
  }));
  const complete = requests.filter((row) =>
    row.values.slice(0, 3).every(Boolean),
  ).length;
  const missing: string[] = [];
  const fields = [
    'procedure',
    'information',
    'impact',
    'alt1',
    'alt2',
    'follow',
    'decision',
    'reason',
  ];
  const names = [
    'procédure',
    'informations reçues',
    'analyse des conséquences',
    'première alternative',
    'deuxième alternative',
    'suivi',
    'sens de l’avis',
    'motivation',
  ];
  fields.forEach((key, i) => {
    if (!value(key)) missing.push(names[i]);
  });
  if (value('decision') === 'Favorable avec réserves' && !value('conditions'))
    missing.push('réserves');
  if (value('alt1') && value('alt1') === value('alt2'))
    missing.push('deux alternatives distinctes');
  const tally = votes.map((_, i) => value('vote' + i));
  const voted =
    tally.every((v) => /^\d+$/.test(v)) && tally.some((v) => Number(v) > 0);
  if (!voted) missing.push('résultat du vote');
  const analysed = axes.filter((row) =>
    row.values.slice(0, 3).some(Boolean),
  ).length;
  if (analysed < 7) missing.push('analyse des sept axes');
  const blocks = [
    [
      'Objet',
      'Consultation sur les orientations stratégiques 2027-2029 du site de Lescar.',
    ],
    ['Procédure de consultation', value('procedure')],
    ['Appréciation des informations reçues', value('information')],
    ['Conséquences du plan', value('impact')],
    ...axes.map((row) => [
      row.title,
      row.values
        .slice(0, 3)
        .map((v, j) => (v ? row.fields[j] + ' — ' + v : ''))
        .filter(Boolean)
        .join('\n'),
    ]),
    ['Première orientation alternative', value('alt1')],
    ['Deuxième orientation alternative', value('alt2')],
    ['Autres propositions', value('more')],
    ['Engagements demandés et suivi', value('follow')],
    [
      'Avis du CSE',
      value('decision')
        ? 'Le CSE émet un avis ' +
          value('decision').toLowerCase() +
          ' sur les orientations stratégiques du plan « Lescar 2029 ».'
        : '',
    ],
    ['Motivation', value('reason')],
    ...(value('decision') === 'Favorable avec réserves'
      ? [['Réserves', value('conditions')]]
      : []),
    [
      'Vote sur le texte de l’avis',
      votes.map((v, i) => v + ' : ' + (tally[i] || '—')).join('     '),
    ],
    ['Pour le CSE', value('signature')],
  ].filter(
    ([label, v]) =>
      v || (label !== 'Autres propositions' && label !== 'Pour le CSE'),
  );
  const opinion: Section = {
    formal: true,
    title:
      (missing.length ? 'Projet d’avis motivé' : 'Avis motivé') + ' du CSE',
    prompt: meeting,
    fields: blocks.map((b) => b[0]),
    values: blocks.map((b) => b[1]),
  };
  return { questions, axes, requests, complete, analysed, missing, opinion };
}
