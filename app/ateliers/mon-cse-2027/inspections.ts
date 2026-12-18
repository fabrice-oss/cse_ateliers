// Annexe de la programmation annuelle des inspections, page 3.
export const inspectionThemes = [
  {
    code: 'T01',
    name: 'Inspection périodique générale SSCT',
    goal: 'Examiner globalement les conditions de travail et les risques professionnels.',
  },
  {
    code: 'T02',
    name: 'Inspection préventive de sécurité',
    goal: "Identifier les situations dangereuses avant la survenue d'un accident.",
  },
  {
    code: 'T03',
    name: 'Inspection ciblée sur un risque professionnel',
    goal: 'Examiner un risque particulier : chimique, électrique, mécanique, etc.',
  },
  {
    code: 'T04',
    name: 'Inspection des locaux de travail',
    goal: 'Examiner les bâtiments, locaux sociaux, sanitaires et espaces de circulation.',
  },
  {
    code: 'T05',
    name: 'Inspection des postes de travail',
    goal: 'Observer les situations réelles de travail et les contraintes auxquelles sont exposés les salariés.',
  },
  {
    code: 'T06',
    name: 'Inspection ergonomique',
    goal: 'Examiner les postures, manutentions, gestes répétitifs et aménagements des postes.',
  },
  {
    code: 'T07',
    name: 'Inspection des ambiances de travail',
    goal: 'Effectuer des observations et relevés indicatifs de bruit, température, éclairage, etc.',
  },
  {
    code: 'T08',
    name: 'Inspection des risques psychosociaux',
    goal: 'Examiner les conditions de travail, la charge de travail et les facteurs organisationnels.',
  },
  {
    code: 'T09',
    name: 'Inspection des équipements de travail',
    goal: "Observer l'état apparent des machines, outils et dispositifs de protection.",
  },
  {
    code: 'T10',
    name: 'Inspection du respect des dispositions de sécurité',
    goal: "Examiner l'application des consignes et des prescriptions réglementaires en SSCT.",
  },
  {
    code: 'T11',
    name: "Inspection à la suite d'un signalement",
    goal: 'Examiner une situation remontée par un ou plusieurs salariés.',
  },
  {
    code: 'T12',
    name: "Visite à la suite d'un accident ou d'un incident",
    goal: "Observer les lieux et vérifier les situations dangereuses persistantes, indépendamment de l'enquête.",
  },
  {
    code: 'T13',
    name: 'Inspection liée à un changement organisationnel',
    goal: "Évaluer les effets d'une réorganisation, de nouveaux horaires ou de nouvelles méthodes de travail.",
  },
  {
    code: 'T14',
    name: 'Inspection liée à un changement technique',
    goal: 'Examiner les risques associés à de nouvelles machines, technologies ou installations.',
  },
  {
    code: 'T15',
    name: 'Inspection de suivi des actions de prévention',
    goal: "Vérifier la mise en œuvre et l'efficacité des mesures correctives.",
  },
  {
    code: 'T16',
    name: 'Visite relative aux accords collectifs',
    goal: "Recueillir des observations sur l'application des accords et conventions collectives.",
  },
  {
    code: 'T17',
    name: 'Visite relative aux conditions sociales de travail',
    goal: "Examiner les problématiques d'horaires, de pauses, d'égalité professionnelle ou d'autres réclamations.",
  },
  {
    code: 'T18',
    name: "Autre type d'inspection ou de visite",
    goal: "Permettre aux élus de personnaliser l'objet de leur intervention.",
  },
] as const;
export function activityTitle(entry: {
  name: string;
  inspectionCode?: string;
  ssct?: boolean;
  consultationName?: string;
}) {
  const theme = inspectionThemes.find((t) => t.code === entry.inspectionCode);
  return theme
    ? theme.code + ' · ' + theme.name
    : [
        entry.name,
        entry.ssct && !entry.name.includes('SSCT') && 'SSCT',
        entry.consultationName && 'Consultation · ' + entry.consultationName,
      ]
        .filter(Boolean)
        .join(' — ');
}
