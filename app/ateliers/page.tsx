import { cookies } from 'next/headers';
import { current } from '../../lib/portal/current';
import { availableWorkshops } from '../../lib/workshop-access';
import { redirect } from 'next/navigation';
import Carousel from './carousel';

const workshops = [
  {number:'01',title:'Le règlement sous drapeau rouge',description:'Chez Alpine Racing Technologies, préparez la réunion du CSE et défendez votre position sur la prime de déplacement.',meta:'30 min · 3 à 4 élus · PDF',href:'/ateliers/eco-01',accent:'blue'},
  {number:'02',title:'Les chiffres derrière la performance',description:'Le simulateur de la prochaine monoplace est en suspens. Examinez les comptes et rendez un avis motivé.',meta:'1 h · 3 à 4 élus · PDF',href:'/ateliers/eco-02',accent:'blue'},
  {number:'03',title:'La course contre la montre',description:'Nouvelles équipes de nuit, simulateur saturé et dialogue rompu. Préparez la rencontre avec la direction et jouez la réunion.',meta:'1 h 30 · Jeu de rôle · PDF',href:'/ateliers/eco-03',accent:'blue'},
  {
    number: '01',
    type: 'Étude de cas',
    title: 'Reclassement ou licenciement ?',
    description: 'Le dossier de M. A., mécanicien. Préparez la position du CSE pour la réunion du 6 octobre.',
    meta: '1 h · Binôme · PDF',
    href: '/ateliers/reclassement',
    accent: 'lime',
  },
  {
    number: '02',
    type: 'Consultation',
    title: 'Orientations stratégiques · Lescar 2029',
    description: 'Analysez les sept axes du plan, interrogez la direction et rendez un avis motivé.',
    meta: '1 h 30 · 3 à 4 élus · PDF',
    href: '/ateliers/lescar-2029',
    accent: 'blue',
  },
  {
    number: '03',
    type: 'Étude de cas',
    title: 'L’ordre du jour',
    description: 'Des consultations qui n’arrivent jamais. Analysez les réunions de 2026 et rédigez l’ordre du jour du 15 décembre.',
    meta: '1 h · 3 à 4 élus · PDF',
    href: '/ateliers/ordre-du-jour',
    accent: 'warm',
  },
  {
    number: '04',
    type: 'Atelier n°4',
    title: 'Chasse aux risques',
    description:
      'Explorez cinq scènes de la concession et nommez les risques repérés à l’aide des ressources de l’INRS.',
    meta: '5 images · 15 réponses par image',
    href: '/ateliers/chasse-aux-risques',
    accent: 'lime',
  },
  {
    number: '05',
    type: 'Atelier n°5',
    title: 'Les situations de travail',
    description:
      'Décrivez le travail réel avec la méthode ITAMAMI, évaluez cinq situations et proposez des actions de prévention.',
    meta: 'Vidéo · 4 tableaux · Criticité · Rapport PDF',
    href: '/ateliers/situations-de-travail',
    accent: 'blue',
  },
  {
    number: '06',
    type: 'Atelier n°6',
    title: 'Un DUERP « sans changement » à l’heure du véhicule électrique',
    description:
      'Examinez le DUERP et le projet de PAPRIPACT 2027 pour préparer l’avis du CSE du 14 octobre.',
    meta: '60 min · Groupes de 3 ou 4 · Vidéo',
    href: '/ateliers/duerp-2027',
    accent: 'duerp',
  },
  {
    number: '07',
    type: 'Atelier n°7',
    title: 'Inspection CSE',
    description:
      'Préparez la visite de la concession de Lescar, examinez huit situations et consignez vos observations dans la grille du CSE.',
    meta: '60 min · Groupes de 3 ou 4 · Vidéo',
    href: '/ateliers/inspection-apres-vente',
    accent: 'inspection',
  },
  {
    number: '08',
    type: 'Atelier guidé · AT/MP',
    title: 'Accident de travail',
    description:
      'Découvrez la méthode de l’arbre des causes, puis conduisez une enquête guidée avec une vidéo disponible à chaque étape.',
    meta: '2 parcours · Arbre des causes · Enquête',
    href: '/ateliers/accident-travail',
    accent: 'investigation',
  },
  {
    number: '09',
    type: 'Programme annuel',
    title: 'Mon CSE en action 2027',
    description:
      'Construisez votre calendrier, vérifiez vos choix et présentez votre programme annuel au CSE.',
    meta: 'Calendrier annuel · Rapport PDF',
    href: '/ateliers/mon-cse-2027',
    accent: 'lime',
  },
  {
    number: '10',
    type: 'Quiz collectif · SSCT',
    title: 'Quiz 2',
    description:
      'Mandat, missions, consultations, expertises et CSSCT : révisez la suite du support en répondant sur votre appareil.',
    meta: '30 questions · Diapositives 101 à 226 · QR code',
    href: '/ateliers/quiz-2',
    accent: 'lime',
  },
  {
    number: '11',
    type: 'Quiz collectif · 20 secondes',
    title: 'Quiz 3',
    description:
      'Réunions, ordre du jour, communication, PV, local et budgets : les réflexes du CSE, avec une pointe d’humour.',
    meta: '24 questions · 20 s par question · Correction automatique',
    href: '/ateliers/quiz-3',
    accent: 'blue',
  },
  {
    number: '12',
    type: 'Quiz collectif · RPS',
    title: 'Quiz 4 — Prévenir les RPS',
    description:
      'Stress, facteurs de risque, violences et prévention : repérez les situations et les bons réflexes pour agir dans l’entreprise.',
    meta: '20 questions · 30 s par question · Correction automatique',
    href: '/ateliers/quiz-4',
    accent: 'warm',
  },
  {
    number: '13',
    type: 'Atelier interactif',
    title: 'Les trois niveaux de prévention',
    description:
      'Explorez les trois niveaux de prévention grâce à ce parcours interactif à utiliser pendant vos formations.',
    meta: 'Parcours Genially · En équipe',
    href: '/ateliers/trois-niveaux-prevention',
    accent: 'blue',
  },
  {
    number: '14',
    type: 'Enquête juridique · CSE–SSCT',
    title: 'Expression collective/individuelle',
    description:
      'Un salarié vous interpelle : recherchez les textes, préparez votre réponse et confrontez vos arguments sur deux parcours distincts.',
    meta: '45 min · BIMer / MEDA · QR codes individuels',
    href: '/ateliers/expression-collective-individuelle',
    accent: 'lime',
  },
  {
    number: '15',
    type: 'Quiz collectif · Référents harcèlement',
    title: 'Quiz 5 — Harcèlement au travail',
    description:
      'Reconnaître, prévenir et agir : un focus sur le harcèlement moral, complété par le harcèlement sexuel et les agissements sexistes.',
    meta: '15 questions · 30 s par question · Correction automatique',
    href: '/ateliers/quiz-5',
    accent: 'warm',
  },
  {
    number: '16',
    type: 'Atelier guidé · Prévention',
    title: 'Construire un plan d’action',
    description:
      'Reprenez un risque du DUERP, examinez les neuf principes de prévention et organisez une action concrète et vérifiable.',
    meta: '9 principes · Pilotage · Échéances · PDF',
    href: '/ateliers/plan-action',
    accent: 'action',
  },
  {
    number: '17',
    type: 'Atelier guidé · UDAF 77',
    title: 'Consultation UDAF 77',
    description:
      'Lisez la note d’information, notez vos questions, décidez d’un recours à l’expert, puis rendez un avis motivé sur l’une des six consultations obligatoires.',
    meta: '6 scénarios · 5 étapes · Mode présentation · PDF',
    href: '/ateliers/udaf-77',
    accent: 'blue',
  },
  {
    number: '18',
    type: 'Atelier · UDAF 77',
    title: 'Les cinq enjeux de la prévention — UDAF 77',
    description:
      'Distinguez les cinq enjeux de la prévention à travers dix situations, puis explorez les conséquences d’un même incident.',
    meta: '30 à 40 min · Sur Zoom ou en individuel',
    href: '/ateliers/cinq-enjeux-udaf77',
    accent: 'lime',
  },
  {
    number: '19',
    type: 'Outil guidé · 2027',
    title: 'Préparer une inspection',
    description:
      'Planifiez votre prochaine inspection, consignez les observations du terrain et produisez un rapport professionnel pour la direction.',
    meta: 'Avant · Pendant · Après · Rapport PDF',
    href: '/ateliers/inspection',
    accent: 'inspection',
  },
  {
    number: '20',
    type: 'Atelier guidé · DUERP',
    title: 'Construire une ligne DUERP',
    description:
      'Partez du travail réel, identifiez le risque et le danger, puis calculez le risque brut et le risque résiduel.',
    meta: '5 étapes · Cotation · Tableau DUERP · PDF',
    href: '/ateliers/duerp',
    accent: 'duerp',
  },
  {
    number: '21',
    type: 'Quiz collectif · SSCT',
    title: 'Quiz 1',
    description:
      '20 mises en situation sur le CSE, la prévention et les responsabilités, avec des corrigés argumentés et une touche d’humour.',
    meta: '20 questions · Support CNFCE, slides 1 à 136 · QR code',
    href: '/ateliers/quiz-1',
    accent: 'blue',
  },
];

export default async function Catalogue() {
  const session = await current(
    (await cookies()).get('tatwin-ateliers')?.value,
    (await cookies()).get('tatwin-docs')?.value,
  );
  if (!session) redirect('/acces-ateliers');
  return (
    <Carousel admin={!('id' in session)}
      items={workshops.filter(
        (w) =>
          availableWorkshops.has(w.href) && session.workshops.includes(w.href),
      )}
    />
  );
}
