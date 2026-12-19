export const credit = 'Réalisé et créé par Fabrice Avrila pour FORMOZ';
export const sizes = [
  '11 à 49 salariés',
  '50 à 299 salariés',
  '300 salariés et plus',
];
export const months =
  'Janvier Février Mars Avril Mai Juin Juillet Août Septembre Octobre Novembre Décembre'.split(
    ' ',
  );
export const categories = [
  'Réunions',
  'Consultations',
  'Inspections',
  'Enquêtes',
  'Droits d’alerte',
  'DUERP',
  'Plan de prévention',
  'Réclamations',
  'Communication',
  'Accords collectifs',
  'Budgets et ASC',
  'Acteurs et formations',
  'Affichage',
];
export const colors = [
  '#145e50',
  '#65439a',
  '#137877',
  '#a14536',
  '#a34b0e',
  '#806314',
  '#467032',
  '#315497',
  '#963664',
  '#735440',
  '#394252',
  '#804288',
  '#12698a',
];
export const topics = [
  'Orientations stratégiques',
  'Situation économique et financière',
  'Politique sociale, conditions de travail et emploi',
];
export const fields = {
  subject: 'Objet ou déclencheur',
  people: 'Participants',
  lead: 'Pilote',
  time: 'Durée prévue',
  docs: 'Documents à préparer',
  result: 'Résultat attendu',
  notes: 'Observations supplémentaires',
};
export type Entry = Record<keyof typeof fields, string> & {
  id: string;
  key: string;
  name: string;
  month: number;
  day: string;
  poster?: string;
  startTime?: string;
  endTime?: string;
  inspectionCode?: string;
  ssct?: boolean;
  consultation?: string;
  consultationName?: string;
};
export type Plan = {
  year?: number;
  size: number;
  company: string;
  commission: string;
  agreement: string;
  consult: string;
  meetings: string;
  cycles: string[];
  years: string[];
  items: Entry[];
  calendarReady: boolean;
  checked: boolean;
};
export const fresh = (): Plan => ({
  size: -1,
  company: '',
  commission: 'À vérifier',
  agreement: 'À vérifier',
  consult: 'À vérifier',
  meetings: '',
  cycles: ['', '', ''],
  years: ['', '', ''],
  items: [],
  calendarReady: false,
  checked: false,
});
export const ordinary = (p: Plan) => p.size === 0 || p.agreement === 'Non';
export const target = (p: Plan) =>
  ordinary(p)
    ? p.size === 1
      ? 6
      : 12
    : p.agreement === 'Oui'
      ? Number.isInteger(Number(p.meetings)) && Number(p.meetings) >= 6
        ? Number(p.meetings)
        : 0
      : 0;
export const when = (e: Entry) =>
  e.month < 0
    ? 'Selon événement'
    : (e.day ? e.day + ' ' : '') + months[e.month];
export const hours = (e: Entry) =>
  e.month >= 0 && e.startTime
    ? [e.startTime, e.endTime].filter(Boolean).join(' – ')
    : '';
export const sorted = (p: Plan) =>
  [...p.items].sort(
    (a, b) =>
      a.month - b.month ||
      Number(a.day) - Number(b.day) ||
      (a.startTime || '99').localeCompare(b.startTime || '99'),
  );
export const due = (p: Plan, i: number) => {
  const cycle =
    p.consult === 'Non' ? 1 : p.consult === 'Oui' ? Number(p.cycles[i]) : 0;
  if (!cycle) return null;
  if (cycle === 1) return true;
  return p.years[i] ? Number(p.years[i]) + cycle <= (p.year ?? 2027) : null;
};
const links: Record<string, string> = {
  'L2315-21': 'LEGIARTI000035624428',
  'L2315-27': 'LEGIARTI000036761943',
  'L2315-28': 'LEGIARTI000035624857',
  'L2315-36': 'LEGIARTI000035626455',
  'R2312-4': 'LEGIARTI000036411550',
  'L2312-19': 'LEGIARTI000035609875',
  'R4121-2': 'LEGIARTI000045386446',
};
export const source = (ref: string) =>
  links[ref]
    ? 'https://www.legifrance.gouv.fr/codes/article_lc/' + links[ref]
    : 'https://code.travail.gouv.fr/code-du-travail/' + ref.toLowerCase();
export type Card = {
  key: string;
  cat: number;
  name: string;
  how: string;
  ref: string;
  event: boolean;
  rule: string;
};
export function library(p: Plan) {
  const list: Card[] = [];
  const large = p.size > 0;
  function add(
    key: string,
    cat: number,
    name: string,
    how: string,
    ref: string,
    rule = 'Initiative proposée',
    event = false,
  ) {
    list.push({ key, cat, name, how, ref, rule, event });
  }
  const meetingRef = large ? 'L2315-28' : 'L2315-21';
  add(
    'ord',
    0,
    'Réunion ordinaire avec l’employeur',
    large
      ? 'Préparer avec le président et le secrétaire les sujets à inscrire à l’ordre du jour. Prévoir le procès-verbal.'
      : 'Remettre les demandes écrites à l’employeur deux jours ouvrables avant la réunion, sauf circonstances exceptionnelles. Suivre les réponses au registre.',
    meetingRef,
    large
      ? 'Vérifier l’accord et le rythme applicable.'
      : 'Au moins une réception collective par mois.',
  );
  add(
    'ssct',
    0,
    'Réunion ordinaire abordant la SSCT',
    'Réserver tout ou partie de l’ordre du jour à la santé, à la sécurité et aux conditions de travail. Préparer les invitations et tracer les décisions.',
    large ? 'L2315-27' : meetingRef,
    large
      ? 'Au moins quatre par an. Compte aussi comme réunion ordinaire.'
      : 'Thème possible en réunion mensuelle.',
  );
  add(
    'prep',
    0,
    'Préparatoire entre élus',
    'Réunir les élus pour hiérarchiser les demandes et répartir les interventions. Préparer une note commune.',
    meetingRef,
    'Facultative. Hors décompte des réunions avec l’employeur.',
  );
  add(
    'urgent',
    0,
    'Réunion urgente ou extraordinaire',
    large
      ? 'Documenter la demande de la majorité des membres et adresser les points à traiter à l’employeur.'
      : 'Motiver la demande de réception urgente auprès de l’employeur.',
    meetingRef,
    'Selon les circonstances',
    true,
  );
  add(
    'grave',
    0,
    'Réunion après un accident grave',
    'Recueillir les faits et prévoir les mesures immédiates avec l’employeur. Distinguer la réunion de l’enquête.',
    large ? 'L2315-27' : 'L2315-21',
    large
      ? 'Réunion requise après un accident aux conséquences graves ou potentiellement graves.'
      : 'Demande de réception en urgence selon le besoin.',
    true,
  );
  if (large)
    add(
      'two',
      0,
      'Réunion SSCT à la demande de deux élus',
      'Transmettre une demande motivée de deux représentants du personnel sur un sujet SSCT. Préparer les éléments factuels.',
      'L2315-27',
      'Sur demande motivée',
      true,
    );
  if (p.commission === 'Oui')
    add(
      'cssct',
      0,
      'Réunion de la CSSCT',
      'Réunir les membres selon les missions déléguées et restituer les travaux au CSE.',
      'L2315-38',
      'Selon les modalités de la commission. Hors décompte des réunions du CSE.',
    );
  add(
    'bilan',
    0,
    'Bilan des inspections',
    'Comparer les constats des élus, les réponses reçues et les actions à relancer.',
    large ? 'L2312-13' : 'L2312-5',
  );
  add(
    'suivi',
    0,
    'Réunion de suivi des actions de prévention',
    'Faire le point avec les responsables sur les échéances, les moyens et les résultats.',
    'L4121-3-1',
  );
  if (large)
    topics.forEach((t, i) =>
      add(
        'c' + i,
        1,
        t,
        [
          'Étudier les effets sur l’activité, l’emploi et les compétences. Préparer un avis et des alternatives.',
          'Examiner les comptes, les perspectives et les investissements. Préparer les questions et l’avis.',
          'Examiner les données sociales, les conditions de travail et le programme de prévention avant de rendre un avis.',
        ][i],
        ['L2312-24', 'L2312-25', 'L2312-26'][i],
        'Consultation récurrente. Annuelle à défaut d’accord, périodicité maximale de trois ans.',
      ),
    );
  add(
    'du',
    1,
    'Consultation sur le DUERP et ses mises à jour',
    'Examiner les risques par unité de travail et formaliser l’avis du CSE sur le document mis à jour.',
    'L4121-3',
    'Consultation requise sur le DUERP et ses mises à jour.',
  );
  add(
    'update',
    1,
    'Consultation ponctuelle sur une mise à jour du DUERP',
    'En cas de changement important ou de nouvelle information sur un risque, examiner la mise à jour avec les élus.',
    'R4121-2',
    'Selon événement',
    true,
  );
  if (large)
    for (const [k, t] of [
      ['reorg', 'Projet de réorganisation'],
      ['tech', 'Introduction de nouvelles technologies'],
    ])
      add(
        k,
        1,
        t,
        'Demander le dossier du projet, analyser les impacts sur le travail et préparer l’avis avant la décision.',
        'L2312-8',
        'Consultation ponctuelle selon le projet',
        true,
      );
  add(
    'inspect',
    2,
    'Inspection SSCT',
    'Choisir une zone, échanger avec les salariés, relever les faits et restituer les propositions.',
    large ? 'R2312-4' : 'L2312-5',
    large
      ? 'Au moins quatre par an dans le cadre général. Vérifier les exigences supplémentaires.'
      : 'Visite de terrain proposée.',
  );
  add(
    'invest',
    3,
    'Enquête accident du travail ou maladie professionnelle',
    'Préparer le recueil des faits avec la délégation d’enquête et proposer des mesures de prévention.',
    'R2312-2',
    'Selon événement',
    true,
  );
  add(
    'dgi',
    4,
    'Danger grave et imminent',
    'Alerter immédiatement l’employeur, consigner l’avis et participer à l’enquête sans délai.',
    'L4132-2',
    'Si le danger est constaté',
    true,
  );
  add(
    'rights',
    4,
    'Atteinte aux droits des personnes',
    'Saisir immédiatement l’employeur et participer à l’enquête en préservant la confidentialité.',
    'L2312-59',
    'Selon les faits',
    true,
  );
  add(
    'exam',
    5,
    'Examen du DUERP',
    'Comparer les versions, les expositions et les situations de travail observées. Préparer la consultation.',
    'R4121-2',
    'Mise à jour au moins annuelle par l’employeur dès 11 salariés.',
  );
  add(
    'plan',
    6,
    large
      ? 'Suivi du PAPRIPACT'
      : 'Suivi de la liste des actions de prévention',
    'Examiner les priorités, les moyens et les échéances. Demander un bilan des actions réalisées.',
    'L4121-3-1',
    large
      ? 'Programme annuel à partir de 50 salariés.'
      : 'Liste consignée dans le DUERP.',
  );
  add(
    'ext',
    6,
    'Entreprises extérieures et plan de prévention',
    'Identifier les risques de coactivité et examiner les mesures convenues entre entreprises.',
    'R4512-6',
    'Selon intervention et risques',
    true,
  );
  add(
    'claims',
    7,
    'Recueil des réclamations',
    'Organiser une permanence, regrouper les demandes et suivre les réponses.',
    'L2312-5',
  );
  add(
    'com',
    8,
    'Rencontre avec les salariés',
    'Choisir un public et un support, recueillir les questions puis restituer les suites données.',
    'L2315-15',
  );
  add(
    'news',
    8,
    'Lettre d’information du CSE',
    'Sélectionner les décisions communicables et préparer une diffusion accessible aux équipes.',
    'L2315-15',
  );
  add(
    'accord',
    9,
    'Revue des accords collectifs',
    'Recenser les accords applicables et leurs échéances avec les représentants concernés.',
    'L2262-5',
  );
  if (large) {
    add(
      'budget',
      10,
      'Budget de fonctionnement',
      'Examiner les ressources, les dépenses et les engagements prévisionnels avec le trésorier.',
      'L2315-61',
    );
    add(
      'asc',
      10,
      'Activités sociales et culturelles',
      'Évaluer les besoins des salariés et préparer le budget des activités.',
      'L2312-78',
    );
  }
  add(
    'training',
    11,
    'Formation SSCT',
    'Identifier les besoins des élus, les organismes et les disponibilités. Préparer les demandes.',
    'L2315-18',
  );
  add(
    'actors',
    11,
    'Rencontre avec le service de prévention et de santé au travail',
    'Partager les constats collectifs et définir les interventions possibles.',
    'L4622-2',
  );
  add(
    'poster',
    12,
    'Campagne d’affichage',
    'Choisissez une affiche de prévention adaptée aux situations de travail. Notez où elle sera affichée et qui la remplacera. Programmez le prochain renouvellement, puis choisissez une nouvelle affiche pour chaque date.',
    '',
    'Renouveler régulièrement les messages de prévention.',
  );
  add(
    'custom',
    -1,
    'Activité personnalisée',
    'Préciser l’objectif et le résultat attendu.',
    '',
    'Activité libre',
  );
  return list;
}
export const statuses = ['Prévu', 'À compléter', 'Conseil', 'À vérifier'];
export function review(p: Plan) {
  const checks: {
    name: string;
    detail: string;
    status: number;
    ref: string;
  }[] = [];
  const large = p.size > 0;
  const add = (
    name: string,
    ok: boolean | null,
    detail: string,
    ref = '',
    tip = false,
  ) =>
    checks.push({
      name,
      detail,
      ref,
      status: ok === null ? 3 : ok ? 0 : tip ? 2 : 1,
    });
  const entries = p.items.filter((i) => i.month >= 0);
  const count = (key: string) =>
    entries.filter(
      (i) =>
        i.key === key || i.consultation === key || (key === 'ssct' && i.ssct),
    ).length;
  const dates = entries
    .filter((i) => ['ord', 'ssct'].includes(i.key))
    .map((i) => i.month);
  const n = target(p);
  const gaps = months.filter(
    (_, i) =>
      !dates.includes(i) && (p.size !== 1 || (i > 0 && !dates.includes(i - 1))),
  );
  const ref = large ? (ordinary(p) ? 'L2315-28' : 'L2312-19') : 'L2315-21';
  add(
    'Réunions avec l’employeur',
    n ? dates.length >= n : null,
    dates.length +
      ' programmée(s)' +
      (n ? ' sur ' + n + ' attendues au minimum.' : ' • Accord à préciser.'),
    ref,
  );
  add(
    'Répartition des réunions',
    ordinary(p) ? !gaps.length : null,
    ordinary(p)
      ? gaps.length
        ? (p.size === 1
            ? 'Périodes de deux mois sans réunion se terminant en '
            : 'Mois sans réunion • ') + gaps.join(', ')
        : 'Rythme mensuel ou bimestriel couvert.'
      : 'Comparer les dates avec le calendrier de l’accord.',
    ref,
  );
  if (large) {
    add(
      'Réunions abordant la SSCT',
      count('ssct') >= 4,
      count('ssct') + ' sur 4 minimum.',
      'L2315-27',
    );
    add(
      'Inspections SSCT',
      count('inspect') >= 4,
      count('inspect') + ' sur 4 minimum dans le cadre général.',
      'R2312-4',
    );
    topics.forEach((name, i) => {
      const d = due(p, i);
      add(
        name,
        d === null ? null : !d || !!count('c' + i),
        d === null
          ? 'Vérifier la périodicité et la dernière consultation.'
          : !d
            ? 'Hors échéance ' + (p.year ?? 2027) + ' selon vos réponses.'
            : count('c' + i)
              ? 'Consultation inscrite.'
              : 'Consultation attendue en ' + (p.year ?? 2027) + '.',
        'L2312-19',
      );
    });
  } else
    add(
      'Visite de terrain',
      !!count('inspect'),
      'Prévoir un temps d’observation du travail.',
      'L2312-5',
      true,
    );
  if (p.size === 2 || p.commission === 'À vérifier')
    add(
      'CSSCT',
      p.commission === 'À vérifier' ? null : p.commission === 'Oui',
      'Contrôler la mise en place de la commission et les cas particuliers.',
      'L2315-36',
    );
  add(
    'DUERP',
    !!count('du'),
    'Prévoir la consultation sur le DUERP actualisé. Une revue préparatoire seule ne suffit pas.',
    'L4121-3',
  );
  add(
    'Suivi de la prévention',
    !!(count('suivi') || count('plan')),
    p.size
      ? 'Prévoir un point sur le PAPRIPACT.'
      : 'Suivre la liste des actions de prévention.',
    'L4121-3-1',
    true,
  );
  add(
    'Lien avec les salariés',
    !!(count('claims') || count('com') || count('news') || count('poster')),
    'Prévoir une initiative en direction des équipes.',
    '',
    true,
  );
  add(
    'Événements imprévus',
    p.items.some((i) => i.month < 0 && !!(i.notes.trim() || i.subject.trim())),
    'Préciser un déclencheur ou une conduite à tenir.',
    '',
    true,
  );
  const known = new Set(library(p).map((c) => c.key));
  for (const e of p.items)
    if (!known.has(e.key))
      add(
        e.name,
        null,
        'Activité conservée après un changement de profil. Vérifier sa pertinence.',
      );
  return checks;
}
export function frame(p: Plan) {
  return [
    [
      'Réunions ordinaires',
      target(p)
        ? target(p) +
          ' minimum' +
          (ordinary(p)
            ? p.size === 1
              ? ' • tous les deux mois'
              : ' • chaque mois'
            : ' • selon accord')
        : 'Accord à préciser',
    ],
    [
      'Réunions SSCT',
      p.size
        ? '4 minimum, incluses dans les réunions'
        : 'À programmer selon les besoins',
    ],
    [
      'Consultations générales',
      p.size ? '3 thèmes à suivre' : 'Non applicables',
    ],
    ['Prévention', p.size ? 'PAPRIPACT' : 'Liste des actions de prévention'],
  ];
}

export function lastOpenTab(p: Plan) {
  if (p.size < 0 || (p.size > 0 && p.agreement === 'Oui' && !target(p)))
    return 0;
  if (!p.items.some((e) => e.month >= 0)) return 1;
  if (p.checked) return 3;
  return p.calendarReady ? 2 : 1;
}

export function validPlan(p: Plan) {
  return (
    Number.isInteger(p.size) &&
    p.size >= -1 &&
    p.size <= 2 &&
    [p.company, p.commission, p.agreement, p.consult, p.meetings].every(
      (x) => typeof x === 'string',
    ) &&
    [p.years, p.cycles].every(
      (a) =>
        Array.isArray(a) &&
        a.length === 3 &&
        a.every((v) => typeof v === 'string'),
    ) &&
    Array.isArray(p.items) &&
    p.items.every(
      (e) =>
        Number.isInteger(e.month) &&
        e.month >= -1 &&
        e.month < 12 &&
        [e.id, e.key, e.name, e.day].every((v) => typeof v === 'string') &&
        Object.values(e).every(
          (v) =>
            typeof v === 'string' ||
            typeof v === 'boolean' ||
            typeof v === 'number',
        ) &&
        (!e.day ||
          (/^\d{1,2}$/.test(e.day) &&
            +e.day > 0 &&
            +e.day <= new Date(p.year!, e.month + 1, 0).getDate())),
    )
  );
}
