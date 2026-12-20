'use client';
import Gallery from '../gallery';
import Mast from '../mast';
import s from '../catalogue.module.css';
type Workshop = {
  title: string;
  number: string;
  description: string;
  href: string;
  meta: string;
};
export default function Carousel({ items }: { items: Workshop[] }) {
  return (
    <main className={s.home} id="top">
      <Mast back />
      <button
        className={s.leave}
        onClick={async () => {
          const r = await fetch('/api/portail', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-Tatwin': '1' },
            body: JSON.stringify({ op: 'leaveWorkshops' }),
          });
          if (r.ok) window.location.replace('/');
        }}
      >
        Quitter l’espace ateliers
      </button>
      {!items.length ? (
        <p className={s.empty}>Aucun atelier ouvert pour cette session.</p>
      ) : (
        <>
          <h1 className="northernTitle">Mes ateliers</h1>
          <Gallery
            name="Ateliers"
            items={items.map((w) => ({
              ...w,
              id: w.href,
              label: 'Atelier ' + w.number,
              action: 'Ouvrir l’atelier ↗',
            }))}
          />
        </>
      )}
    </main>
  );
}
