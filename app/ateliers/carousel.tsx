'use client';
import Gallery from '../gallery';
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
      {!items.length ? (
        <p className={s.empty}>Aucun atelier ouvert pour cette session.</p>
      ) : (
        <>
          <h1 className="northernTitle">Mes ateliers</h1>
          <Gallery
            direct
            name="Ateliers"
            items={items.map((w) => ({
              ...w,
              id: w.href,
              label: 'Atelier ' + w.number,
            }))}
          />
        </>
      )}
    </main>
  );
}
