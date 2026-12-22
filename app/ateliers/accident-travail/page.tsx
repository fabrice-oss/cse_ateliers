import Link from 'next/link';
import type { Metadata } from 'next';
import s from './accident.module.css';

export const metadata: Metadata = {
  title: 'Accident de travail — Les outils CSE',
  description: 'Comprendre l’arbre des causes puis conduire une enquête en huit étapes.',
};

const parcours = [
  {
    href: '/ateliers/accident-travail/arbre-des-causes',
    title: 'Arbre des causes',
    description: 'Découvrez comment relier les faits pour comprendre les causes d’un accident.',
    action: 'Explorer la méthode',
    icon: <><rect x="3" y="5" width="11" height="9" rx="3" /><rect x="3" y="30" width="11" height="9" rx="3" /><rect x="30" y="17.5" width="11" height="9" rx="3" /><path d="M14 9.5h4a4 4 0 0 1 4 4v17a4 4 0 0 1-4 4h-4M22 22h8" /></>,
  },
  {
    href: '/ateliers/enquete',
    title: 'Enquête',
    description: 'Suivez la vidéo, construisez votre arbre en huit étapes et exportez votre rapport PowerPoint.',
    action: 'Commencer l’enquête',
    icon: <><path d="M12 7H9a4 4 0 0 0-4 4v24a4 4 0 0 0 4 4h12M24 7h3a4 4 0 0 1 4 4v5M12 17h10M12 24h4" /><rect x="12" y="4" width="12" height="6" rx="2" /><circle cx="28" cy="28" r="8" /><path d="m34 34 7 7" /></>,
  },
];

export default function AccidentWorkshop() {
  return (
    <main className={s.page}>
      <p className={s.label}>Atelier 08 · Prévention</p>
      <h1>Accident de travail</h1>
      <section className={s.cards} aria-label="Les deux parcours">
        {parcours.map(({ href, title, description, action, icon }) => (
          <Link key={href} href={href} className={s.card}>
            <svg aria-hidden="true" width="44" height="44" viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">{icon}</svg>
            <h2>{title}</h2>
            <p>{description}</p>
            <span>{action} <span aria-hidden="true">→</span></span>
          </Link>
        ))}
      </section>
    </main>
  );
}
