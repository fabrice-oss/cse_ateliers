'use client';
import { useRef, useState } from 'react';
import Link from 'next/link';
import Artwork from './artwork';
type Cover = {
  id: string;
  title: string;
  filename?: string;
  folder?: boolean;
  label: string;
  meta: string;
  description?: string;
  href?: string;
  download?: string;
  open?: () => void;
  action?: string;
};
export default function Gallery({
  items,
  name,
  direct = false,
  initial = '',
}: {
  items: Cover[];
  name: string;
  direct?: boolean;
  initial?: string;
}) {
  const [selected, set] = useState(initial);
  const start = useRef(0);
  const size = items.length;
  const index = Math.max(
    0,
    items.findIndex((i) => i.id === selected),
  );
  const active = items[index];
  function move(n: number) {
    set(items[(n + size) % size].id);
  }
  if (!active) return null;
  return (
    <section
      className="aurora"
      aria-label={name}
      aria-roledescription="carrousel"
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          move(index + (e.key === 'ArrowRight' ? 1 : -1));
        }
      }}
    >
      <div
        className="stage"
        onTouchStart={(e) => (start.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const dx = e.changedTouches[0].clientX - start.current;
          if (Math.abs(dx) > 45) move(index + (dx < 0 ? 1 : -1));
        }}
      >
        {items.map((item, i) => {
          let d = i - index;
          if (size > 2 && Math.abs(d) > size / 2) d -= Math.sign(d) * size;
          if (Math.abs(d) > 2) return null;
          const props = {
            className: 'cover tone' + (i % 4),
            style: {
              transform: `translateX(${d * 81}%) scale(${1 - Math.abs(d) * 0.105}) rotateY(${-26 * d}deg)`,
              zIndex: 9 - Math.abs(d),
            },
            tabIndex: d ? -1 : 0,
          };
          const content = (
            <>
              <small>{item.label}</small>
              <strong>{item.title}</strong>
              <Artwork
                id={item.id}
                folder={item.folder}
                title={item.filename || item.title}
                workshop={name === 'Ateliers'}
              />
              <small>{item.meta}</small>
            </>
          );
          return !d && item.href ? (
            <Link key={item.id} {...props} href={item.href}>
              {content}
            </Link>
          ) : !d && !item.open && item.download ? (
            <a key={item.id} {...props} href={item.download} download>
              {content}
            </a>
          ) : (
            <button
              key={item.id}
              {...props}
              onClick={() => (d ? move(i) : item.open?.())}
              disabled={!d && !item.open}
            >
              {content}
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        <b>{active.title}</b>
        {active.description && <p>{active.description}</p>}
      </div>
      <div className="actions">
        {size > 1 && (
          <button aria-label="Précédent" onClick={() => move(index - 1)}>
            ←
          </button>
        )}
        {direct ? null : active.href ? (
          <Link href={active.href}>{active.action}</Link>
        ) : active.open ? (
          <button className="go" onClick={active.open}>
            {active.action}
          </button>
        ) : null}
        {!direct && active.download && (
          <a href={active.download} download>
            Télécharger ↓
          </a>
        )}
        {size > 1 && (
          <button aria-label="Suivant" onClick={() => move(index + 1)}>
            →
          </button>
        )}
      </div>
      {size > 1 && (
        <div className="markers">
          {size > 12
            ? index + 1 + ' / ' + size
            : items.map((w, i) => (
                <button
                  key={w.id}
                  aria-current={i === index}
                  aria-label={w.title}
                  onClick={() => move(i)}
                />
              ))}
        </div>
      )}
    </section>
  );
}
