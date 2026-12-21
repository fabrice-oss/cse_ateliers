export type Answers = Record<string, string>;
export const subjects = [
  [
    'Nuits aux composites',
    'Le 5 octobre, Antoine Delmas annonce le passage de deux à trois équipes pour 48 salariés dès le 3 janvier 2028. Deux samedis par mois seraient travaillés. Il envisage aussi de sous-traiter les calculs aérodynamiques et de prolonger les séances du simulateur jusqu’à 23 h.',
  ],
  [
    'Accès aux stands',
    'Depuis le 21 septembre, les salariés du matin traversent à pied la cour de livraison dans le noir. Les premiers camions arrivent à 5 h 30. Deux personnes signalent des frôlements.',
  ],
  [
    'Astreintes de course',
    'Depuis six mois, les techniciens de télémétrie ne perçoivent plus la prime du dimanche. Le syndicat et la DRH interprètent différemment une clause de l’accord. Une action en justice est envisagée.',
  ],
  [
    'Conflit au simulateur',
    'Après deux doubles réservations du banc, les responsables des essais et de la simulation ne se parlent plus. Des consignes contradictoires circulent et deux salariés ont été arrêtés.',
  ],
  [
    'Signalement au garage',
    'Une intérimaire confie à une élue qu’un encadrant lui adresse régulièrement des remarques sexuelles et la touche malgré ses refus. Elle redoute sa prochaine prise de poste.',
  ],
  [
    'Repas en déplacement',
    'Le prestataire du circuit propose de réduire le choix des menus tout en augmentant le tarif du dîner de 0,60 €. La prochaine commande part vendredi.',
  ],
  [
    'Accès aux données',
    'La rubrique égalité professionnelle de la BDESE reste vide. Les élus veulent comprendre les écarts de promotion entre les équipes techniques.',
  ],
];
export const criteria = [
  'La délégation parle d’une seule voix et les rôles sont clairs.',
  'Les arguments reposent sur des faits datés.',
  'La discussion porte sur plusieurs variables.',
  'Chaque concession appelle une contrepartie.',
  'La délégation tient sa ligne rouge sans la dévoiler.',
  'Les participants écoutent, reformulent et posent des questions ouvertes.',
  'La séance se termine par une proposition de relevé écrit.',
];
export const roles = [
  [
    'Sarah Lambert · Secrétaire du CSE',
    'Vous ouvrez la séance. Obtenez un calendrier de consultation et les documents nécessaires. Reformulez les engagements avant de conclure.',
  ],
  [
    'Mehdi Benali · Délégué syndical Technique',
    'Vous représentez les techniciens inquiets du travail de nuit. Faites préciser les effectifs, la fatigue et les transports. Cherchez une alternative au déploiement immédiat.',
  ],
  [
    'Léa Martin · Déléguée syndicale Mobilités',
    'Vous voyez une possibilité d’embauche. Cherchez des garanties sur le volontariat et la formation sans engager seule le reste de la délégation.',
  ],
  [
    'Antoine Delmas · Directeur général',
    'Défendez le calendrier des essais. Demandez à la délégation comment préserver la livraison des pièces si le projet est modifié.',
  ],
  [
    'Claire Vasseur · DRH',
    'Faites préciser les attentes sur les horaires. Distinguez ce que vous pouvez documenter aujourd’hui et ce qui reste à négocier.',
  ],
  [
    'Observateurs',
    'Relevez une phrase ou un comportement précis par critère. Laissez la réunion se dérouler sans intervenir.',
  ],
];
export const mandate = [
  [
    'Mandat commun',
    [
      'Qui porte la parole et comment répartissez-vous les rôles ?',
      'Ligne rouge à ne pas franchir',
      'Zone d’accord possible',
      'Solution de repli',
    ],
  ],
  [
    'Variables de discussion',
    [
      'Première variable et objectif',
      'Deuxième variable et objectif',
      'Troisième variable et objectif',
    ],
  ],
  [
    'Concessions conditionnelles',
    [
      'Si la direction accepte…',
      'Alors la délégation propose…',
      'Deuxième condition · Si…',
      'Deuxième contrepartie · Alors…',
    ],
  ],
] as const;
export const work = [
  [
    'Qui intervient et quand ?',
    ['Information', 'Consultation', 'Négociation', 'Concertation'],
  ],
  [
    'Quel pouvoir de décision ?',
    [
      'Le CSE peut-il bloquer le projet ? Pourquoi ?',
      'Dans quelles conditions un accord serait-il valable ? Examinez les deux hypothèses de signature.',
    ],
  ],
  [
    'Expertise et budget',
    [
      'Quel recours à un expert envisagez-vous et sur quel fondement ?',
      'Qui finance la mission ? Justifiez la répartition et les conséquences du transfert.',
      'Quel effet sur le calendrier de consultation ?',
    ],
  ],
  [
    'La séance interrompue',
    [
      'Comment traiter la demande de retrait du procès-verbal ?',
      'Comment Mehdi pourrait-il reformuler son intervention ?',
    ],
  ],
  [
    'Un tract à revoir',
    ['Réécrivez le tract avec des faits vérifiables et une demande concrète.'],
  ],
  [
    'Rouvrir le dialogue',
    [
      'Quelles conséquences et quelles précautions après la publication ?',
      'Comment reprendre contact avec la direction ?',
    ],
  ],
  ...mandate,
  [
    'Relevé de concertation',
    [
      'Points d’accord',
      'Points encore ouverts',
      'Prochaines actions, responsables et échéances',
      'Date et objet du prochain échange',
    ],
  ],
] as const;
export const counts = [subjects.length + 1, 3, 3, 3, 2 + criteria.length, 2];
export const cells = [
  'Enjeu fort · Marge faible',
  'Enjeu fort · Marge forte',
  'Enjeu limité · Marge faible',
  'Enjeu limité · Marge forte',
  'À traiter immédiatement hors matrice',
];
export const letter = (i: number) => String.fromCharCode(65 + i);
export const position = (a: Answers, i: number) => a['cell' + i] || 'À classer';
export const stage = (tab: number, i: number) =>
  tab === 5 ? 9 : (tab - 1) * 3 + i;
export function sections(a: Answers) {
  const priorities = [0, 4].map((start, k) => ({
    title: 'Priorités du CSE ' + (k + 1) + '/2',
    prompt: 'Projet Performance 2028 • Alpine Racing Technologies',
    fields: subjects
      .slice(start, start + 4)
      .map(([s], j) => letter(start + j) + ' • ' + s),
    values: subjects
      .slice(start, start + 4)
      .map((_, j) =>
        [
          position(a, start + j),
          a['channel' + (start + j)],
          a['why' + (start + j)],
        ]
          .filter(Boolean)
          .join('\n'),
      ),
  }));
  const pages = work.map(([title, fields], n) => ({
    title,
    prompt:
      n === 9
        ? 'Alpine Racing Technologies • Projet Performance 2028 • Cas fictif'
        : 'Préparation collective • Projet Performance 2028',
    fields: [...fields],
    values: fields.map((_, j) => a['w' + n + '-' + j]),
  }));
  return [
    ...priorities,
    ...pages.slice(0, 9),
    {
      title: 'Grille d’observation',
      prompt: 'Concertation • 12 minutes',
      fields: criteria,
      values: criteria.map((_, j) =>
        [a['mark' + j], a['example' + j]].filter(Boolean).join(' — '),
      ),
    },
    pages[9],
  ];
}
