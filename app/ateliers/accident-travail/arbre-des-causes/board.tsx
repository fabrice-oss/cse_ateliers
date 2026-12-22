import { useState } from 'react';
import s from './course.module.css';

export type Puzzle = {
  parallel: number;
  title: string;
  story: string;
  facts: string[];
  order: number[];
  explanation: string;
  hint: string;
};

export function matches(puzzle: Puzzle, fact: number, index: number) {
  return (
    fact >= 0 &&
    (index < puzzle.parallel ? fact < puzzle.parallel : fact === index)
  );
}

export function Board({
  puzzle,
  slots,
  update,
  checked,
}: {
  puzzle: Puzzle;
  slots: number[];
  update: (values: number[]) => void;
  checked: boolean;
}) {
  const [chosen, choose] = useState<number | null>(null);
  const [over, hover] = useState<number | null>(null);
  function place(index: number, fact: number) {
    if (!puzzle.order.includes(fact)) return;
    const next = slots.map((v, i) =>
      i === index ? fact : v === fact ? slots[index] : v,
    );
    update(next);
    choose(null);
    hover(null);
  }
  function selectSlot(i: number) {
    if (chosen !== null) place(i, chosen);
    else if (slots[i] >= 0) choose(slots[i]);
  }
  function drag(fact: number) {
    return {
      draggable: fact >= 0,
      onDragStart: (e: React.DragEvent) => {
        e.dataTransfer.setData('application/x-cse-fact', String(fact));
        e.dataTransfer.effectAllowed = 'move';
        choose(fact);
      },
      onDragEnd: () => hover(null),
    };
  }
  function slot(i: number) {
    const f = slots[i];
    return (
      <button
        key={i}
        {...drag(f)}
        className={s.slot}
        data-empty={f < 0}
        data-over={over === i}
        data-result={checked ? (matches(puzzle, f, i) ? 'yes' : 'no') : ''}
        aria-pressed={f === chosen}
        aria-label={
          'Emplacement ' + (i + 1) + ' · ' + (puzzle.facts[f] || 'vide')
        }
        onClick={() => selectSlot(i)}
        onDragOver={(e) => {
          e.preventDefault();
          hover(i);
        }}
        onDragLeave={() => hover(null)}
        onDrop={(e) => {
          e.preventDefault();
          const value = e.dataTransfer.getData('application/x-cse-fact');
          if (value) place(i, Number(value));
        }}
      >
        <small>
          {checked
            ? matches(puzzle, f, i)
              ? '✓ Correct'
              : 'À revoir'
            : i < puzzle.parallel && puzzle.parallel > 1
              ? 'Départ ' + String.fromCharCode(65 + i)
              : '0' + (i - puzzle.parallel + 2)}
        </small>
        {puzzle.facts[f] || 'Placer ici'}
      </button>
    );
  }
  return (
    <>
      <div className={s.bank}>
        {puzzle.order.map((f) =>
          slots.includes(f) ? null : (
            <button
              key={f}
              {...drag(f)}
              aria-pressed={chosen === f}
              onClick={() => choose(chosen === f ? null : f)}
            >
              {puzzle.facts[f]}
            </button>
          ),
        )}
        {slots.every((f) => f >= 0) && (
          <span>
            Pour échanger deux faits, sélectionnez-les l’un après l’autre.
          </span>
        )}
      </div>
      <div
        className={s.diagram}
        data-count={slots.length - puzzle.parallel + 1}
      >
        <div className={s.group}>
          {slots.slice(0, puzzle.parallel).map((_, index) => slot(index))}
        </div>
        {slots.slice(puzzle.parallel).map((_, index) => (
          <div key={index} className={s.group}>
            {slot(index + puzzle.parallel)}
          </div>
        ))}
      </div>
      <div className={s.status} aria-live="polite">
        {chosen !== null ? (
          <>
            <strong>{puzzle.facts[chosen]}</strong> · Sélectionnez un
            emplacement.
            {slots.includes(chosen) && (
              <button
                onClick={() => {
                  update(slots.map((f) => (f === chosen ? -1 : f)));
                  choose(null);
                }}
              >
                Retirer
              </button>
            )}
            <button onClick={() => choose(null)}>Annuler</button>
          </>
        ) : checked ? (
          slots.every((f, i) => matches(puzzle, f, i)) ? (
            puzzle.explanation
          ) : (
            puzzle.hint
          )
        ) : (
          'Faites glisser chaque fait ou sélectionnez-le puis touchez sa destination.'
        )}
      </div>
    </>
  );
}
