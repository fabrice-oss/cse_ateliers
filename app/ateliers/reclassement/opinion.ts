export type Answers = Record<string, string>;
export const meeting =
  'Établissements Lavillauroy — CSE de Pau-Lescar — Séance du 6 octobre 2026';
export const subject =
  'Possibilités de reclassement de M. A., mécanicien à l’atelier après-vente';
export const steps = [
  'Objet et sens de l’avis',
  'Motivation de l’avis',
  'Propositions et suivi',
  'Réponse à M. A.',
  'Relire l’avis',
];
export function opinionData(a: Answers) {
  const negative = a.decision === 'Défavorable';
  const missing = [
    !a.decision && 'le sens de l’avis',
    !a['6-0']?.trim() && 'les motifs',
    negative && !a.proposals?.trim() && 'les propositions de reclassement',
  ].filter(Boolean);
  const blocks = [
    ['Objet de la consultation', subject],
    [
      'Délibération',
      a.decision
        ? 'Le comité social et économique émet un avis ' +
          a.decision.toLowerCase() +
          ' sur les possibilités de reclassement présentées par la direction.'
        : 'Sens de l’avis à préciser.',
    ],
    ['Éléments examinés', a['5-0']],
    ['Motifs de l’avis', a['6-0']?.trim() || 'À compléter.'],
    [
      negative
        ? 'Solutions alternatives proposées'
        : 'Propositions et conditions de mise en œuvre',
      a.proposals?.trim() || (negative ? 'À compléter.' : ''),
    ],
    ['Suites demandées à la direction', a.followup],
    ['Résultat du vote sur le texte de l’avis', a.vote],
    ['Pour le CSE', a.signatory],
  ].filter(([, value]) => value?.trim());
  return {
    missing,
    blocks,
    title: missing.length
      ? 'Projet d’avis motivé du CSE'
      : 'Avis motivé du CSE',
  };
}
