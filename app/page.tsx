import Orbit from './orbit';
import s from './catalogue.module.css';
import Mast from './mast';
const entries = [
  [
    'Espace participants',
    '/ressources',
    'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M16 4a4 4 0 0 1 0 7 M18 15a5 5 0 0 1 4 5v1',
  ],
  [
    'Espace ateliers',
    '/ateliers',
    'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  ],
];
export default function Home() {
  return (
    <main className={s.home} id="top">
      <Mast />
      <nav
        className={s.entries + ' northernHome'}
        aria-label="Espaces"
        id="ateliers"
      >
        {entries.map(([label, url, icon], i) => (
          <a className={'tone' + i} key={url} href={url}>
            <svg
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d={icon} />
            </svg>
            <span>{label}</span>
            <Orbit variant={i} />
            <b aria-hidden>↗</b>
          </a>
        ))}
      </nav>
    </main>
  );
}
