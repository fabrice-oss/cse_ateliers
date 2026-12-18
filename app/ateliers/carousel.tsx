'use client';
import { useRef, useState } from 'react';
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
  const [index, set] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  function move(i: number) {
    const row = ref.current;
    if (!row) return;
    row.scrollTo({
      left: row.clientWidth * i,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
    });
  }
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
        <section
          className={s.viewer}
          aria-label="Ateliers"
          aria-roledescription="carrousel"
          onKeyDown={(e) => {
            if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
              e.preventDefault();
              move(index + (e.key === 'ArrowLeft' ? -1 : 1));
              ref.current?.focus({ preventScroll: true });
            }
          }}
        >
          <button
            aria-label="Atelier précédent"
            disabled={index === 0}
            onClick={() => move(index - 1)}
          >
            ←
          </button>
          <div
            className={s.track}
            tabIndex={0}
            ref={ref}
            onScroll={(e) => {
              const row = e.currentTarget;
              set(
                Math.max(
                  0,
                  Math.min(
                    items.length - 1,
                    Math.round(row.scrollLeft / row.clientWidth),
                  ),
                ),
              );
            }}
          >
            {items.map((w, i) => (
              <a
                key={w.href}
                tabIndex={i === index ? 0 : -1}
                aria-hidden={i !== index}
                href={w.href}
              >
                <small>Atelier {w.number}</small>
                <strong aria-hidden>{w.number}</strong>
                <h1>{w.title}</h1>
                <p>{w.description}</p>
                <footer>
                  <span>{w.meta}</span>
                  <b>Ouvrir l’atelier ↗</b>
                </footer>
              </a>
            ))}
          </div>
          <button
            aria-label="Atelier suivant"
            disabled={index === items.length - 1}
            onClick={() => move(index + 1)}
          >
            →
          </button>
          <nav aria-label="Accès direct">
            {items.map((w, i) => (
              <button
                key={w.href}
                aria-current={i === index}
                aria-label={'Atelier ' + w.number + ' · ' + w.title}
                onClick={() => move(i)}
              >
                {w.number}
              </button>
            ))}
          </nav>
        </section>
      )}
    </main>
  );
}
