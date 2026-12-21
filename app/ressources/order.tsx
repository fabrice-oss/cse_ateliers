import { useState } from 'react';
import type { Item } from '../../lib/portal/model';

export default function Order({
  files,
  save,
}: {
  files: Item[];
  save: (ids: string[]) => void;
}) {
  const [open, toggle] = useState(false);
  const [source, start] = useState('');
  const [over, highlight] = useState('');
  function move(from: number, to: number) {
    if (from < 0 || to < 0 || to >= files.length || from === to) return;
    const ids = files.map((f) => f.id);
    ids.splice(to, 0, ids.splice(from, 1)[0]);
    save(ids);
  }
  return (
    <>
      <button aria-expanded={open} onClick={() => toggle(!open)}>
        Ordre des cartes
      </button>
      {open && (
        <section className="orderPanel">
          <h3>Galerie des participants</h3>
          <p>
            Glissez une carte sur la position souhaitée ou utilisez les flèches.
            L’ordre est enregistré à chaque déplacement.
          </p>
          <ol>
            {files.map((f, i) => (
              <li
                key={f.id}
                draggable
                className={over === f.id ? 'over' : ''}
                onDragStart={(e) => {
                  start(f.id);
                  e.dataTransfer.effectAllowed = 'move';
                  e.dataTransfer.setData('application/x-tatwin-order', f.id);
                }}
                onDragOver={(e) => {
                  if (source) {
                    e.preventDefault();
                    highlight(f.id);
                    e.dataTransfer.dropEffect = 'move';
                  }
                }}
                onDragEnd={() => {
                  start('');
                  highlight('');
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  const id = e.dataTransfer.getData(
                    'application/x-tatwin-order',
                  );
                  if (source && source === id)
                    move(
                      files.findIndex((v) => v.id === source),
                      i,
                    );
                  start('');
                  highlight('');
                }}
              >
                <b>⠿　{i + 1}</b>
                <span>{f.displayName || f.name}</span>
                <button
                  aria-label={'Monter la carte ' + (i + 1)}
                  disabled={!i}
                  onClick={() => move(i, i - 1)}
                >
                  ↑
                </button>
                <button
                  aria-label={'Descendre la carte ' + (i + 1)}
                  disabled={i === files.length - 1}
                  onClick={() => move(i, i + 1)}
                >
                  ↓
                </button>
              </li>
            ))}
          </ol>
        </section>
      )}
    </>
  );
}
