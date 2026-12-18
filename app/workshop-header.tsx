import Link from 'next/link';
import s from './site.module.css';

const titles = {
  9: 'Mon CSE en action 2027',
  4: 'Chasse aux risques',
  5: 'Les situations de travail',
  6: 'Un DUERP « sans changement » à l’heure du véhicule électrique',
  7: 'Inspection du CSE',
};

export default function WorkshopHeader({number, replay, detail}: {
  number: keyof typeof titles;
  replay?: () => void;
  detail?: string;
}) {
  return <header className={s.workshop}>
    <Link href="/#ateliers">← Accueil</Link>
    <h1><span>0{number}</span>{titles[number]}</h1>
    {replay && <button onClick={replay}>▷ Revoir la vidéo</button>}
    {detail && <strong>{detail}</strong>}
  </header>;
}
