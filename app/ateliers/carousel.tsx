'use client';
import { useState } from 'react';
import { courses } from '../../lib/workshop-access';
import Gallery from '../gallery';
import s from '../catalogue.module.css';
import ui from './courses.module.css';
type Workshop = {
  title: string;
  number: string;
  description: string;
  href: string;
  meta: string;
};
const icons = [
  'M12 2 3 6v6q0 6 9 10 9-4 9-10V6z M8 12l3 3 5-6',
  'M3 3v18h19 M7 16v-3m6 3V9m6 7V5',
  'M4 4h16v13H9l-5 4z M12 8v3m0 3v.1',
  'M3 12h4l3-8 4 16 3-8h4',
];
export default function Carousel({
  items,
  admin,
}: {
  items: Workshop[];
  admin: boolean;
}) {
  const [code, select] = useState('');
  const groups = courses
    .map((c, i) => ({
      ...c,
      icon: icons[i],
      list: items.filter((w) => c.paths.includes(w.href)),
    }))
    .filter((c) => admin || c.list.length);
  const selected =
    groups.length === 1 ? groups[0] : groups.find((c) => c.code === code);
  return (
    <main className={s.home} id="top">
      {!groups.length ? (
        <p className={s.empty}>Aucun atelier ouvert pour cette session.</p>
      ) : selected ? (
        <>
          {groups.length > 1 && (
            <button className={ui.back} onClick={() => select('')}>
              ← Formations
            </button>
          )}
          <h1 className="northernTitle">Mes ateliers {selected.code}</h1>
          <Gallery
            key={selected.code}
            direct
            name="Ateliers"
            items={selected.list.map((w) => ({
              ...w,
              id: w.href,
              label: selected.code + ' ' + w.number,
            }))}
          />
        </>
      ) : (
        <div className={ui.panel}>
          <h1>Mes formations</h1>
          <div className={ui.grid}>
            {groups.map((c) => (
              <button
                key={c.code}
                disabled={!c.list.length}
                style={{ color: c.color }}
                onClick={() => select(c.code)}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="42"
                  height="42"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d={c.icon} />
                </svg>
                <strong>{c.code}</strong>
                <span>{c.name}</span>
                <small>
                  {c.list.length
                    ? c.list.length +
                      ' atelier' +
                      (c.list.length > 1 ? 's' : '') +
                      '　→'
                    : 'À venir'}
                </small>
              </button>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
