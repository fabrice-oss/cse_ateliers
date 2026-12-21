export type Answers = Record<string, string>;
export const counts = [2, 2, 7, 2, 5, 1];
export const inventory = [
  ['Comptes et dette', 'Comptes 2026 signés, sans échéancier des emprunts.'],
  ['Rémunérations', 'Grille des salaires 2025. Aucun détail des primes 2026.'],
  ['Égalité professionnelle', 'Note globale de l’index uniquement.'],
  [
    'Investissements',
    'Devis du simulateur de 4,8 M€. Aucun plan de financement.',
  ],
  ['Flux financiers', 'Aides à la recherche en cours de consolidation.'],
  [
    'Sous-traitance',
    'Liste des prestataires de calcul aérodynamique, sans montant.',
  ],
  [
    'Groupe',
    'Frais de gestion regroupés sur une ligne, sans clé de répartition.',
  ],
  ['Environnement', 'Consommation électrique du site en 2025.'],
  ['Perspectives', 'Prévisions 2027 à 2029 indisponibles.'],
];
export const financial: [string, number, number, number][] = [
  ['Chiffre d’affaires', 68400, 75200, 82400],
  ['Valeur ajoutée', 29800, 30600, 30000],
  ['Charges de personnel', 19400, 20700, 22400],
  ['Excédent brut d’exploitation', 7600, 6850, 4900],
  ['Redevances et services du groupe', 1750, 3040, 5360],
  ['Résultat d’exploitation', 4100, 3200, 1550],
  ['Résultat net', 2860, 2070, 720],
  ['Dividendes versés', 1400, 1800, 650],
  ['Capitaux propres', 16600, 17600, 18000],
  ['Dettes financières', 4200, 6900, 11200],
  ['Trésorerie disponible', 6200, 4350, 1670],
  ['Investissements industriels', 6300, 5150, 3400],
];
export const social: typeof financial = [
  ['CDI moyens en ETP', 267, 260, 252],
  ['CDD moyens en ETP', 9, 14, 20],
  ['Intérim moyen en ETP', 8, 15, 29],
  ['Absentéisme (%)', 3.6, 4.9, 6.8],
  ['Accidents avec arrêt', 5, 8, 14],
  ['Heures supplémentaires', 7400, 10750, 16300],
  ['Ruptures conventionnelles', 3, 7, 12],
  ['Participation (k€)', 375, 240, 0],
];
export const fmt = (n: number) =>
  n.toLocaleString('fr-FR', { maximumFractionDigits: 2 });
export const ratios: [string, string, number[]][] = [
  ['Charges de personnel / valeur ajoutée', 'Charges de personnel ÷ VA', []],
  [
    'Redevances / chiffre d’affaires',
    'Redevances et services du groupe ÷ CA',
    [],
  ],
  ['Endettement financier', 'Dettes financières ÷ capitaux propres', []],
  ['Emplois temporaires', '(CDD + intérim) ÷ total des ETP', []],
  ['Marge d’exploitation', 'Résultat d’exploitation ÷ CA', []],
];
for (const y of [1, 2, 3] as const) {
  const f = financial.map((r) => r[y]),
    [cdi, cdd, temp] = social.map((r) => r[y]);
  [
    f[2] / f[1],
    f[4] / f[0],
    f[9] / f[8],
    (cdd + temp) / (cdi + cdd + temp),
    f[5] / f[0],
  ].forEach((v, i) => ratios[i][2].push(100 * v));
}
export const chosen = (a: Answers) =>
  ratios.filter((_, i) => a['ratio' + i] === 'yes');
export const dates = [
  'Point de départ selon la DRH',
  'Échéance sans expertise',
  'Échéance avec expertise',
];
export const votes = ['Favorable', 'Favorable avec réserves', 'Défavorable'];
export const opinion = [
  'Objet et déroulement de la consultation',
  'Qualité des informations reçues',
  'Analyse économique et sociale',
  'Propositions du comité',
  'Sens de l’avis et motivation',
];
export const reserve = (b: number) =>
  Math.max(0, ((b - 0.05 * 18000) * 15600) / 30000 / 2);
export function result(raw: string) {
  const n = Number(raw?.trim().replace(/\s/g, '').replace(',', '.'));
  return raw?.trim() && Number.isFinite(n) ? fmt(reserve(n)) + ' k€' : '';
}
export const review = (a: Answers) =>
  inventory
    .flatMap(([label], i) =>
      a['need' + i] ? [label + ' : ' + a['need' + i]] : [],
    )
    .join('\n');
export function sections(a: Answers) {
  const alerts = Array.from({ length: 4 }, (_, i) => 'Signal ' + (i + 1));
  return [
    {
      title: 'Calendrier de consultation',
      prompt: 'Consultation sur la situation économique et financière 2026',
      fields: [...dates, 'Réunion du 12 juillet', 'Actions avant le 18 juin'],
      values: [
        ...dates.map((_, i) => a['date' + i]?.split('-').reverse().join('/')),
        a.risk,
        a.actions,
      ],
    },
    {
      title: 'Examen de la BDESE',
      prompt: 'Informations complémentaires demandées à la direction',
      fields: [
        'Éléments à compléter',
        'Effet sur le délai',
        'Courrier à la DRH',
        'Recours envisagés',
      ],
      values: [review(a), a.delay, a.letter, a.recours],
    },
    {
      title: 'Ratios retenus',
      prompt: 'Exercices 2024, 2025 et 2026',
      fields: [...chosen(a).map((r) => r[0]), 'Interprétation'],
      values: [
        ...chosen(a).map((r) =>
          r[2].map((v, j) => 2024 + j + ' : ' + fmt(v) + ' %').join('   /   '),
        ),
        a.ratios,
      ],
    },
    {
      title: 'Questions à la direction',
      prompt: 'Quatre signaux économiques et sociaux',
      fields: alerts,
      values: alerts.map((_, i) =>
        [a['signal' + i], a['question' + i]].filter(Boolean).join('\n'),
      ),
    },
    {
      title: 'Participation',
      prompt: 'Simulation en milliers d’euros • Exercice 2026',
      fields: [
        'Réserve pour un bénéfice de 800 k€',
        'Hypothèse de bénéfice (k€)',
        'Réserve simulée',
        'Explication et suites',
      ],
      values: [a.calc ? result('800') : '', a.b, result(a.b), a.finding],
    },
    {
      title: 'Avis motivé du CSE',
      prompt:
        'Alpine Racing Technologies • Situation économique et financière 2026',
      fields: [
        ...opinion.slice(0, 3),
        'Proposition 1',
        'Proposition 2',
        'Sens de l’avis',
        'Motivation',
        'Suivi demandé',
      ],
      values: [a.p0, a.p1, a.p2, a.p3, a.alt, a.vote, a.p4, a.follow],
    },
  ];
}
