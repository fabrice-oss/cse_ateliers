'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Board, matches } from './board';
import { puzzles } from './puzzles';
import Challenge from './challenge';
import Illustration from './art';
import s from './course.module.css';

const empty = () => ({
  step: 0,
  order: [...puzzles[2].order],
  answers: puzzles.map((p) => p.facts.map(() => -1)),
  checked: puzzles.map(() => false),
});
type Progress = ReturnType<typeof empty>;
function valid(value: Progress) {
  return (
    Array.isArray(value.order) &&
    value.order.length === 15 &&
    value.order.every(
      (f, i) => puzzles[2].order.includes(f) && value.order.indexOf(f) === i,
    ) &&
    Number.isInteger(value.step) &&
    value.step >= 0 &&
    value.step <= 3 &&
    puzzles.every((p, i) => {
      const a = value.answers[i];
      return (
        typeof value.checked[i] === 'boolean' &&
        Array.isArray(a) &&
        a.length === p.facts.length &&
        a.every(
          (f, j) => f === -1 || (p.order.includes(f) && a.indexOf(f) === j),
        ) &&
        (value.step <= i + 1 ||
          (value.checked[i] && a.every((f, j) => matches(p, f, j))))
      );
    })
  );
}
function fresh() {
  const state = empty();
  for (let i = state.order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [state.order[i], state.order[j]] = [state.order[j], state.order[i]];
  }
  return state;
}
export default function Course({ preview = false }: { preview?: boolean }) {
  const key = preview ? 'demo-arbre-v2' : 'cse-methode-arbre-v1';
  const [data, setData] = useState(empty);
  const [ready, setReady] = useState(false);
  const [offline, setOffline] = useState(false);
  const [back, setBack] = useState(false);
  const reset = useRef<HTMLDialogElement>(null);
  const swipe = useRef<[number, number] | null>(null);
  useEffect(() => {
    const task = window.requestAnimationFrame(() => {
      setData(fresh());
      try {
        const raw = localStorage.getItem(key);
        if (raw) {
          const stored = JSON.parse(raw);
          if (valid(stored)) setData(stored);
        }
      } catch {
        setOffline(true);
      }
      setReady(true);
    });
    return () => window.cancelAnimationFrame(task);
  }, [key]);
  function save(next: Progress) {
    setData(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setOffline(false);
    } catch {
      setOffline(true);
    }
  }
  const { step, answers, checked } = data;
  const i = step - 1;
  const puzzle = puzzles[i];
  const slots = answers[i];
  const complete = slots?.every((f) => f >= 0);
  const correct = checked[i] && slots.every((f, j) => matches(puzzle, f, j));
  function go(to: number) {
    if (to < 0 || to > 3 || (to > step && puzzle && !correct)) return;
    setBack(to < step);
    save({ ...data, step: to });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  function update(values: number[]) {
    save({
      ...data,
      answers: answers.map((a, j) => (i === j ? values : a)),
      checked: checked.map((v, j) => (j === i ? false : v)),
    });
  }
  return (
    <main className={s.page}>
      <div className={s.wrap} data-wide={step === 3}>
        <div className={s.top}>
          {preview ? (
            <span>Atelier 08 · Accident de travail</span>
          ) : (
            <Link href="/ateliers/accident-travail">← Accident de travail</Link>
          )}
          <div className={s.track} aria-label="Progression">
            {[0, 1, 2, 3].map((n) => (
              <i key={n} data-active={step >= n} />
            ))}
            <span>{step + 1} / 4</span>
          </div>
        </div>
        <div
          className={s.panel}
          onTouchStart={(e) => {
            const t = e.touches[0];
            swipe.current =
              step !== 3 &&
              e.touches.length === 1 &&
              !(e.target as Element).closest('a,button')
                ? [t.clientX, t.clientY]
                : null;
          }}
          onTouchEnd={(e) => {
            if (!swipe.current) return;
            const x = e.changedTouches[0].clientX - swipe.current[0],
              y = e.changedTouches[0].clientY - swipe.current[1];
            swipe.current = null;
            if (Math.abs(x) > Math.max(55, Math.abs(y) * 1.5))
              go(step + (x < 0 ? 1 : -1));
          }}
        >
          {ready && (
            <div key={step} className={s.slide + (back ? ' ' + s.back : '')}>
              {step === 0 ? (
                <div className={s.hero}>
                  <div>
                    <div className={s.kicker}>Comprendre la méthode</div>
                    <h1>Arbre des causes</h1>
                    <p className={s.copy}>
                      Trois accidents, trois arbres à construire. Remontez le
                      fil des faits, de la blessure aux circonstances de
                      l’accident.
                    </p>
                    <button className={s.primary} onClick={() => go(1)}>
                      Commencer →
                    </button>
                  </div>
                  <Illustration />
                </div>
              ) : step === 3 ? (
                <Challenge
                  slots={slots}
                  order={data.order}
                  checked={checked[i]}
                  update={update}
                  verify={() => save({ ...data, checked: [true, true, true] })}
                  previous={() => go(2)}
                  preview={preview}
                />
              ) : (
                <>
                  <div className={s.body}>
                    <div className={s.kicker}>
                      Arbre des causes · {'Exercice 0' + step}
                    </div>
                    <h2>{puzzle.title}</h2>
                    <p className={s.copy}>{puzzle.story}</p>
                    <Board
                      puzzle={puzzle}
                      slots={slots}
                      update={update}
                      checked={checked[i]}
                    />
                  </div>
                  <nav className={s.actions} aria-label="Parcours">
                    <button
                      className={s.secondary}
                      onClick={() => go(step - 1)}
                    >
                      ← Précédent
                    </button>
                    {correct ? (
                      <button
                        className={s.primary}
                        onClick={() => go(step + 1)}
                      >
                        Suivant →
                      </button>
                    ) : (
                      <button
                        className={s.primary}
                        disabled={!complete || checked[i]}
                        onClick={() =>
                          save({
                            ...data,
                            checked: checked.map((v, j) => i === j || v),
                          })
                        }
                      >
                        Vérifier
                      </button>
                    )}
                  </nav>
                </>
              )}
            </div>
          )}
        </div>
        {offline && (
          <p role="status">
            La sauvegarde est indisponible dans ce navigateur.
          </p>
        )}
        {(step > 0 || answers.some((a) => a.some((f) => f >= 0))) && (
          <button
            className={s.reset}
            onClick={() => reset.current?.showModal()}
          >
            Recommencer le parcours
          </button>
        )}
        <dialog className={s.dialog} ref={reset}>
          <h2>Recommencer ?</h2>
          <p>Les réponses de ce parcours seront effacées sur cet appareil.</p>
          <button
            className={s.secondary}
            onClick={() => reset.current?.close()}
          >
            Annuler
          </button>
          <button
            className={s.primary}
            onClick={() => {
              reset.current?.close();
              save(fresh());
            }}
          >
            Recommencer
          </button>
        </dialog>
      </div>
    </main>
  );
}
