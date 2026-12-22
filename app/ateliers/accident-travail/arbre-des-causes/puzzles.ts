import type { Puzzle } from './board';
export const puzzles: Puzzle[] = [
  {
    parallel: 1,
    title: 'Remettez les faits dans l’ordre',
    story:
      'Dans un couloir, un salarié se blesse après avoir glissé sur le sol mouillé. Reconstituez la scène, du premier fait à la blessure.',
    facts: ['Sol mouillé', 'Il glisse', 'Il tombe', 'Il se blesse'],
    order: [0, 3, 2, 1],
    explanation:
      'Un enchaînement relie les faits successifs. Ici, la glissade entraîne la chute, puis la blessure.',
    hint: 'Que se passe-t-il juste avant la chute ? Échangez les faits à revoir.',
  },
  {
    parallel: 3,
    title: 'Pourquoi le chef d’équipe conduit-il ?',
    story:
      'Un chargement doit partir sans délai. Le chef d’équipe prend le volant du chariot et se blesse. Regroupez les trois circonstances de ce remplacement dans les cases de départ. La flèche en pointillé signale un lien à vérifier.',
    facts: [
      'Le cariste titulaire est absent',
      'Aucun remplaçant disponible',
      'Le chargement est urgent',
      'Le chef d’équipe conduit le chariot',
      'Il se blesse',
    ],
    order: [0, 3, 2, 4, 1],
    explanation:
      'Les trois circonstances expliquent ensemble la prise du volant. On ignore encore comment la blessure est survenue. L’enquête doit préciser ce qui s’est passé pendant la conduite.',
    hint: 'Regroupez les deux faits liés à l’effectif et la contrainte de délai. Quel fait reste à expliquer entre la conduite et la blessure ?',
  },
  {
    parallel: 4,
    title: 'La chute de trop',
    story:
      'Dans un atelier de maintenance automobile, un salarié doit remplacer un luminaire à quatre mètres de hauteur avant l’ouverture. Il chute et se fracture le poignet. Dans cette enquête fictive, les témoignages et les observations confirment les quinze faits proposés. Reconstituez leurs liens en partant de la blessure, à droite.',
    facts: [
      'Le luminaire est défectueux',
      'L’intervention est urgente',
      'La nacelle est en réparation',
      'Aucune nacelle de remplacement n’est disponible',
      'Le salarié utilise une échelle',
      'Une armoire encombre la zone',
      'L’échelle est installée en décalage',
      'Le luminaire est hors de portée',
      'Le salarié se penche latéralement',
      'Le sol est humide',
      'Les patins de l’échelle sont usés',
      'Le pied de l’échelle glisse',
      'L’échelle bascule',
      'Le salarié chute',
      'Le salarié se fracture le poignet',
    ],
    order: Array.from({ length: 15 }, (_, i) => i),
    explanation:
      'Dans cette enquête, le délai et l’indisponibilité des nacelles expliquent le recours à l’échelle. L’armoire impose un décalage qui conduit le salarié à se pencher. En parallèle, les patins usés glissent sur le sol humide. Le mouvement du salarié et le glissement du pied se combinent au moment du basculement.',
    hint: 'Partez de la fracture. Quels sont les deux faits qui se combinent juste avant le basculement ?',
  },
];
