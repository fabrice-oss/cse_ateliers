'use client';
import Link from 'next/link';
import { useRef, useState, useEffect } from 'react';
import { puzzles } from './puzzles';
import s from './challenge.module.css';

const puzzle = puzzles[2];
const facts = puzzle.facts;
const positions = [
  [0, 0],
  [0, 1],
  [0, 2],
  [0, 3],
  [1, 1.5],
  [1, 3],
  [2, 2.25],
  [3, 2.25],
  [4, 2.25],
  [3, 4],
  [3, 5],
  [4, 4.5],
  [5, 3.375],
  [6, 3.375],
  [7, 3.375],
];
const targets = [4, 4, 4, 4, 6, 6, 7, 8, 12, 11, 11, 12, 13, 14];
const x = (i: number) => 14 + positions[i][0] * 190;
const y = (i: number) => 12 + positions[i][1] * 94;
const width = 1514,
  height = 574;
function group(i: number) {
  return i < 0 ? -1 : i < 4 ? 0 : i === 10 ? 9 : i;
}
function matches(f: number, i: number) {
  return group(f) === group(i);
}
type Props = {
  slots: number[];
  order: number[];
  checked: boolean;
  update: (v: number[]) => void;
  verify: () => void;
  previous: () => void;
  preview: boolean;
};

export default function Challenge({
  slots,
  order,
  checked,
  update,
  verify,
  previous,
  preview,
}: Props) {
  const [selected, select] = useState<number | null>(null);
  const [past, back] = useState<number[][]>([]);
  const [future, ahead] = useState<number[][]>([]);
  const [solution, show] = useState(false);
  const [full, expand] = useState(false);
  const [over, hover] = useState(-1);
  const [zoom, scale] = useState<number | null>(null);
  const [fit, setFit] = useState(1);
  const view = useRef<HTMLDivElement>(null);
  const context = useRef<HTMLDialogElement>(null);
  const pan = useRef<number[] | null>(null);
  const count = slots.filter((f) => f >= 0).length;
  const score = slots.filter(matches).length;
  const won = checked && score === 15;
  const displayed = solution ? puzzle.order : slots;
  const size = zoom ?? Math.max(0.84, fit);
  useEffect(() => {
    const el = view.current!;
    const observer = new ResizeObserver(() =>
      setFit(Math.min(1.2, el.clientWidth / width)),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!full) return;
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape' && !context.current?.open) expand(false);
    }
    window.addEventListener('keydown', escape);
    return () => {
      document.body.style.overflow = old;
      window.removeEventListener('keydown', escape);
    };
  }, [full]);
  function commit(next: number[]) {
    back([...past.slice(-59), slots]);
    ahead([]);
    update(next);
    select(null);
    hover(-1);
  }
  function undo(redo = false) {
    const next = (redo ? future : past).at(-1);
    if (!next) return;
    back(redo ? [...past, slots] : past.slice(0, -1));
    ahead(redo ? future.slice(0, -1) : [...future, slots]);
    update(next);
    select(null);
  }
  function place(i: number, f: number) {
    if (solution || !order.includes(f)) return;
    if (slots[i] === f) {
      select(null);
      return;
    }
    commit(slots.map((v, j) => (j === i ? f : v === f ? slots[i] : v)));
  }
  function drag(f: number) {
    return {
      draggable: f >= 0 && !solution,
      onDragStart: (e: React.DragEvent) => {
        e.dataTransfer.setData('application/x-cse-fact', String(f));
        e.dataTransfer.effectAllowed = 'move';
        select(f);
      },
      onDragEnd: () => hover(-1),
    };
  }
  function resize(next: number | null) {
    const el = view.current!;
    const ratio = (next ?? Math.max(0.84, fit)) / size;
    const left =
      (el.scrollLeft + el.clientWidth / 2) * ratio - el.clientWidth / 2;
    const top =
      (el.scrollTop + el.clientHeight / 2) * ratio - el.clientHeight / 2;
    scale(next);
    requestAnimationFrame(() => el.scrollTo(left, top));
  }
  return (
    <section className={s.root} data-full={full}>
      <div className={s.line}>
        <h2>{puzzle.title}</h2>
        <strong aria-live="polite">
          {solution ? 'Correction' : count + ' / 15 faits placés'}
        </strong>
        <button onClick={() => context.current?.showModal()}>
          Consulter le contexte
        </button>
        <button onClick={() => expand(!full)}>
          {full ? 'Quitter le plein écran' : 'Plein écran ↗'}
        </button>
      </div>
      <div className={s.line}>
        <button disabled={solution || !past.length} onClick={() => undo()}>
          ↶ Annuler
        </button>
        <button
          disabled={solution || !future.length}
          onClick={() => undo(true)}
        >
          ↷ Rétablir
        </button>
        <button
          disabled={solution || !count}
          onClick={() => commit(slots.map(() => -1))}
        >
          Recommencer
        </button>
        <button
          aria-label="Réduire"
          disabled={size <= 0.2}
          onClick={() => resize(Math.max(0.2, size - 0.15))}
        >
          −
        </button>
        <button onClick={() => resize(fit)}>Vue entière</button>
        <button
          aria-label="Agrandir"
          disabled={size >= 1.8}
          onClick={() => resize(Math.min(1.8, size + 0.15))}
        >
          +
        </button>
        <button onClick={() => resize(null)}>
          {Math.round(size * 100)} % · Réinitialiser
        </button>
      </div>
      <p className={s.tip} role="status">
        {solution ? (
          'Correction · Vos réponses sont conservées.'
        ) : selected !== null ? (
          <>
            {facts[selected]} · Choisissez une case.{' '}
            {slots.includes(selected) && (
              <button
                onClick={() =>
                  commit(slots.map((f) => (f === selected ? -1 : f)))
                }
              >
                Retirer
              </button>
            )}{' '}
            <button onClick={() => select(null)}>Désélectionner</button>
          </>
        ) : checked ? (
          score +
          ' / 15 faits bien placés. ' +
          (won ? 'Arbre validé.' : puzzle.hint)
        ) : (
          'Glissez un fait ou sélectionnez-le puis touchez une case. Déplacez le fond pour parcourir l’arbre.'
        )}
      </p>
      <div
        className={s.view}
        ref={view}
        tabIndex={0}
        aria-label="Arbre des causes à compléter"
        onPointerDown={(e) => {
          if (
            e.pointerType !== 'mouse' ||
            (e.target as Element).closest('button')
          )
            return;
          const el = e.currentTarget;
          el.setPointerCapture(e.pointerId);
          pan.current = [e.clientX + el.scrollLeft, e.clientY + el.scrollTop];
        }}
        onPointerMove={(e) => {
          if (pan.current && e.buttons === 1)
            e.currentTarget.scrollTo(
              pan.current[0] - e.clientX,
              pan.current[1] - e.clientY,
            );
        }}
        onLostPointerCapture={() => {
          pan.current = null;
        }}
        onDragOver={(e) => {
          const el = e.currentTarget,
            r = el.getBoundingClientRect();
          el.scrollBy(
            e.clientX < r.left + 30 ? -15 : e.clientX > r.right - 30 ? 15 : 0,
            e.clientY < r.top + 24 ? -12 : e.clientY > r.bottom - 24 ? 12 : 0,
          );
        }}
      >
        <div
          style={{
            width: width * size,
            height: height * size,
            overflow: 'hidden',
            margin: 'auto',
          }}
        >
          <div
            className={s.canvas}
            style={{ width, height, transform: 'scale(' + size + ')' }}
          >
            <svg width={width} height={height} aria-hidden="true">
              <defs>
                <marker
                  id="tip8"
                  markerWidth="6"
                  markerHeight="6"
                  refX="5"
                  refY="3"
                  orient="auto"
                >
                  <path d="M0 0L6 3L0 6Z" fill="#657e9f" />
                </marker>
              </defs>
              {targets.map((t, i) => (
                <path
                  key={i}
                  d={
                    'M' +
                    (x(i) + 152) +
                    ' ' +
                    (y(i) + 39) +
                    ' h18 V' +
                    (y(t) + 39) +
                    ' H' +
                    (x(t) - 2)
                  }
                  stroke="#657e9f"
                  strokeWidth="2"
                  fill="none"
                  markerEnd="url(#tip8)"
                />
              ))}
            </svg>
            {displayed.map((f, i) => (
              <button
                key={i}
                className={s.node}
                style={{ left: x(i), top: y(i) }}
                {...drag(f)}
                aria-label={'Case ' + (i + 1) + ' · ' + (facts[f] || 'vide')}
                aria-pressed={selected === f}
                aria-disabled={solution}
                data-over={over === i}
                data-result={
                  solution || !checked || f < 0
                    ? ''
                    : matches(f, i)
                      ? 'ok'
                      : 'no'
                }
                onDragOver={(e) => {
                  if (!solution) {
                    e.preventDefault();
                    hover(i);
                  }
                }}
                onDragLeave={() => hover(-1)}
                onDrop={(e) => {
                  e.preventDefault();
                  const raw = e.dataTransfer.getData('application/x-cse-fact');
                  if (raw) place(i, Number(raw));
                }}
                onClick={() => {
                  if (solution) return;
                  if (selected !== null) place(i, selected);
                  else if (f >= 0) select(f);
                }}
              >
                {checked && !solution && f >= 0
                  ? matches(f, i)
                    ? '✓ '
                    : '✕ '
                  : ''}
                {facts[f] || (i === 14 ? 'Fait ultime' : '＋')}
              </button>
            ))}
          </div>
        </div>
      </div>
      {!solution && count < 15 && (
        <div className={s.bank}>
          {order
            .filter((f) => !slots.includes(f))
            .map((f) => (
              <button
                key={f}
                {...drag(f)}
                aria-pressed={selected === f}
                onClick={() => select(selected === f ? null : f)}
              >
                {facts[f]}
              </button>
            ))}
        </div>
      )}
      {(won || solution) && (
        <div className={s.lesson}>
          <strong>Pourquoi l’échelle bascule-t-elle ?</strong>{' '}
          {puzzle.explanation} Commencez votre enquête par le dommage et
          recherchez tous les faits nécessaires à chaque étape.
        </div>
      )}
      <div className={s.line}>
        <button onClick={previous}>← Précédent</button>
        <button
          onClick={() => {
            show(!solution);
            select(null);
          }}
        >
          {solution ? 'Revenir à mon arbre' : 'Afficher la correction'}
        </button>
        {!solution && (
          <button
            className={s.blue}
            disabled={checked}
            onClick={() => {
              select(null);
              verify();
            }}
          >
            Vérifier mon arbre
          </button>
        )}
        {(solution || won) && (
          <Link
            className={s.blue}
            href={preview ? '/apercu-enquete' : '/ateliers/enquete'}
          >
            Passer à l’enquête →
          </Link>
        )}
      </div>
      <dialog ref={context} className={s.context}>
        <h2>{puzzle.title}</h2>
        <p>{puzzle.story}</p>
        <button onClick={() => context.current?.close()}>Fermer</button>
      </dialog>
    </section>
  );
}
