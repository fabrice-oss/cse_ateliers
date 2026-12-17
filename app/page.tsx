/* eslint-disable @next/next/no-html-link-for-pages */

import { availableWorkshops } from '../lib/workshop-access';
import styles from './catalogue.module.css';

const workshops = [
  {
    number: '01',
    type: '2 scénarios',
    title: 'Avis à rendre après consultation',
    description: 'Choisissez entre l’ordre des départs en congés payés et le reclassement d’un professeur de piano déclaré inapte.',
    meta: 'Deux associations · Avis PDF',
    href: '/ateliers/avis-duerp',
    accent: 'lime',
  },
  {
    number: '02',
    type: 'Jeu interactif',
    title: 'Les acteurs de la prévention',
    description: 'Identifiez les différents acteurs de la prévention grâce à un parcours « Qui est-ce ? » interactif.',
    meta: 'Parcours Genially · En équipe',
    href: '/ateliers/acteurs-prevention',
    accent: 'blue',
  },
  {
    number: '03',
    type: 'Escape game interactif',
    title: 'RPS',
    description: 'Explorez les risques psychosociaux à travers un escape game interactif à utiliser pendant vos formations.',
    meta: 'Parcours Genially · En équipe',
    href: '/ateliers/rps',
    accent: 'warm',
  },
  {
    number: '04',
    type: 'Atelier n°4',
    title: 'Chasse aux risques',
    description: 'Explorez cinq scènes de la concession et nommez les risques repérés à l’aide des ressources de l’INRS.',
    meta: '5 images · 15 réponses par image',
    href: '/ateliers/chasse-aux-risques',
    accent: 'lime',
  },
  {
    number: '05',
    type: 'Atelier n°5',
    title: 'Les situations de travail',
    description: 'Décrivez le travail réel avec la méthode ITAMAMI, évaluez cinq situations et proposez des actions de prévention.',
    meta: 'Vidéo · 4 tableaux · Criticité · Rapport PDF',
    href: '/ateliers/situations-de-travail',
    accent: 'blue',
  },
  {
    number: '06',
    type: 'Atelier n°6',
    title: 'Un DUERP « sans changement » à l’heure du véhicule électrique',
    description: 'Examinez le DUERP et le projet de PAPRIPACT 2027 pour préparer l’avis du CSE du 14 octobre.',
    meta: '60 min · Groupes de 3 ou 4 · Vidéo',
    href: '/ateliers/duerp-2027',
    accent: 'duerp',
  },
  {
    number: '07',
    type: 'Atelier n°7',
    title: 'Inspection CSE',
    description: 'Préparez la visite de la concession de Lescar, examinez huit situations et consignez vos observations dans la grille du CSE.',
    meta: '60 min · Groupes de 3 ou 4 · Vidéo',
    href: '/ateliers/inspection-apres-vente',
    accent: 'inspection',
  },
  {
    number: '08',
    type: 'Atelier · UDAF 77',
    title: 'Les cinq enjeux de la prévention — UDAF 77',
    description: 'Distinguez les cinq enjeux de la prévention à travers dix situations, puis explorez les conséquences d’un même incident.',
    meta: '30 à 40 min · Sur Zoom ou en individuel',
    href: '/ateliers/cinq-enjeux-udaf77',
    accent: 'lime',
  },
  {
    number: '09',
    type: 'Quiz collectif · SSCT',
    title: 'Quiz 1',
    description: '20 mises en situation sur le CSE, la prévention et les responsabilités, avec des corrigés argumentés et une touche d’humour.',
    meta: '20 questions · Support CNFCE, slides 1 à 136 · QR code',
    href: '/ateliers/quiz-1',
    accent: 'blue',
  },
  {
    number: '10',
    type: 'Quiz collectif · SSCT',
    title: 'Quiz 2',
    description: 'Mandat, missions, consultations, expertises et CSSCT : révisez la suite du support en répondant sur votre appareil.',
    meta: '30 questions · Diapositives 101 à 226 · QR code',
    href: '/ateliers/quiz-2',
    accent: 'lime',
  },
  {
    number: '11',
    type: 'Quiz collectif · 20 secondes',
    title: 'Quiz 3',
    description: 'Réunions, ordre du jour, communication, PV, local et budgets : les réflexes du CSE, avec une pointe d’humour.',
    meta: '24 questions · 20 s par question · Correction automatique',
    href: '/ateliers/quiz-3',
    accent: 'blue',
  },
  {
    number: '12',
    type: 'Quiz collectif · RPS',
    title: 'Quiz 4 — Prévenir les RPS',
    description: 'Stress, facteurs de risque, violences et prévention : repérez les situations et les bons réflexes pour agir dans l’entreprise.',
    meta: '20 questions · 30 s par question · Correction automatique',
    href: '/ateliers/quiz-4',
    accent: 'warm',
  },
  {
    number: '13',
    type: 'Atelier interactif',
    title: 'Les trois niveaux de prévention',
    description: 'Explorez les trois niveaux de prévention grâce à ce parcours interactif à utiliser pendant vos formations.',
    meta: 'Parcours Genially · En équipe',
    href: '/ateliers/trois-niveaux-prevention',
    accent: 'blue',
  },
  {
    number: '14',
    type: 'Enquête juridique · CSE–SSCT',
    title: 'Expression collective/individuelle',
    description: 'Un salarié vous interpelle : recherchez les textes, préparez votre réponse et confrontez vos arguments sur deux parcours distincts.',
    meta: '45 min · BIMer / MEDA · QR codes individuels',
    href: '/ateliers/expression-collective-individuelle',
    accent: 'lime',
  },
  {
    number: '15',
    type: 'Quiz collectif · Référents harcèlement',
    title: 'Quiz 5 — Harcèlement au travail',
    description: 'Reconnaître, prévenir et agir : un focus sur le harcèlement moral, complété par le harcèlement sexuel et les agissements sexistes.',
    meta: '15 questions · 30 s par question · Correction automatique',
    href: '/ateliers/quiz-5',
    accent: 'warm',
  },
  {
    number: '16',
    type: 'Atelier guidé · Prévention',
    title: 'Construire un plan d’action',
    description: 'Reprenez un risque du DUERP, examinez les neuf principes de prévention et organisez une action concrète et vérifiable.',
    meta: '9 principes · Pilotage · Échéances · PDF',
    href: '/ateliers/plan-action',
    accent: 'action',
  },
  {
    number: '17',
    type: 'Atelier guidé · UDAF 77',
    title: 'Consultation UDAF 77',
    description: 'Lisez la note d’information, notez vos questions, décidez d’un recours à l’expert, puis rendez un avis motivé sur l’une des six consultations obligatoires.',
    meta: '6 scénarios · 5 étapes · Mode présentation · PDF',
    href: '/ateliers/udaf-77',
    accent: 'blue',
  },
  {
    number: '18',
    type: 'Atelier guidé · AT/MP',
    title: 'Accident de travail',
    description: 'Découvrez la méthode de l’arbre des causes, puis conduisez une enquête guidée avec une vidéo disponible à chaque étape.',
    meta: '2 parcours · Arbre des causes · Enquête',
    href: '/ateliers/accident-travail',
    accent: 'investigation',
  },
  {
    number: '19',
    type: 'Outil guidé · 2027',
    title: 'Préparer une inspection',
    description: 'Planifiez votre prochaine inspection, consignez les observations du terrain et produisez un rapport professionnel pour la direction.',
    meta: 'Avant · Pendant · Après · Rapport PDF',
    href: '/ateliers/inspection',
    accent: 'inspection',
  },
  {
    number: '20',
    type: 'Atelier guidé · DUERP',
    title: 'Construire une ligne DUERP',
    description: 'Partez du travail réel, identifiez le risque et le danger, puis calculez le risque brut et le risque résiduel.',
    meta: '5 étapes · Cotation · Tableau DUERP · PDF',
    href: '/ateliers/duerp',
    accent: 'duerp',
  },
];

export default function Home() {
  return (
    <main id="top">
      <header className="site-header">
        <a className="brand" href="/" aria-label="Les ateliers du CSE, accueil">
          <span className="brand-mark">CSE</span>
          <span>Les ateliers du CSE</span>
        </a>
        <a className="header-link" href="#ateliers">Voir les ateliers</a>
      </header>

      <section className="home-hero">
        <div>
          <p className="eyebrow">Formation CSE · Ressources pratiques</p>
          <h1>Apprendre en faisant,<br />atelier après atelier.</h1>
        </div>
        <p className="home-intro">Des activités simples à ouvrir pendant vos formations pour faire réfléchir, débattre et produire les élus du CSE.</p>
      </section>

      <section className="workshop-library" id="ateliers">
        <div className="library-heading">
          <div>
            <p className="eyebrow">La bibliothèque</p>
            <h2>Choisissez un atelier</h2>
          </div>
          <p>Les ateliers 4, 5, 6 et 7 sont ouverts pour cette session.</p>
        </div>

        <div className="workshop-cards four-cards">
          {workshops.filter(w => availableWorkshops.has(w.href)).map((workshop) => (
            <a className={`workshop-card ${workshop.accent}`} href={workshop.href} key={workshop.number}>
              <div className="workshop-card-top">
                <span className="workshop-number">{workshop.number}</span>
                <span className="workshop-type">{workshop.type}</span>
              </div>
              <div className="workshop-card-body">
                <h3>{workshop.title}</h3>
                <p>{workshop.description}</p>
              </div>
              <div className="workshop-card-footer">
                <span>{workshop.meta}</span>
                <strong aria-hidden="true">→</strong>
              </div>
            </a>
          ))}
        </div>
        <h2 className={styles.title}>Autres ateliers</h2>
        <div className={styles.locked}>
          {workshops.filter(w => !availableWorkshops.has(w.href)).map(w => (
            <article key={w.number}>
              <span>{w.number}</span>
              <h3>{w.title}</h3>
              <small>
                <svg aria-hidden="true" width="14" height="16" viewBox="0 0 16 18" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <rect x="2" y="8" width="12" height="9" rx="2"/><path d="M4 8V5a4 4 0 0 1 8 0v3M8 11v3"/>
                </svg>
                Verrouillé
              </small>
            </article>
          ))}
        </div>
      </section>

      <footer className="footer">
        <div className="brand"><span className="brand-mark">CSE</span><span>Les ateliers du CSE</span></div>
        <p>Un outil pédagogique simple pour apprendre en faisant.</p>
        <a href="#top">Retour en haut ↑</a>
      </footer>
    </main>
  );
}
