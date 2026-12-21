'use client';
import { useRef, useState, useEffect } from 'react';
import type source from './dossier.json';
import styles from './style.module.css';

const tabs = ['Contexte', 'Documents', 'Questions', 'Position du CSE'];
const headings = [
  'Analyse des documents',
  'Démarche de la direction',
  'Postes et reclassement',
  'Préparation de la réunion',
  'Pour aller plus loin',
];
const opinion = [
  [
    'Position du CSE',
    'Quelles grandes lignes le CSE pourrait-il présenter à la direction ?',
  ],
  [
    'Motifs et demandes',
    'Quels faits justifient votre position ? Quelles suites demandez-vous ?',
  ],
  [
    'Réponse à M. A.',
    'Que répondez-vous au salarié à l’issue de votre analyse ?',
  ],
];
export default function Study({
  dossier,
  scope,
}: {
  dossier: typeof source;
  scope: string;
}) {
  const key = 'tatwin:reclassement:v1:' + scope;
  const [tab, setTab] = useState(0),
    [positions, setPositions] = useState([0, 0, 0, 0]),
    [dir, direction] = useState(1);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [status, notify] = useState(''),
    [busy, setBusy] = useState(false);
  const [error, fail] = useState('');
  const touch = useRef<[number, number] | null>(null);
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        setAnswers(JSON.parse(localStorage.getItem(key) || '{}'));
        notify('Sauvegarde automatique dans ce navigateur');
      } catch {
        notify('Sauvegarde locale indisponible');
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [key]);
  function change(id: string, value: string) {
    const next = { ...answers, [id]: value };
    setAnswers(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      notify('Réponses enregistrées dans ce navigateur');
    } catch {
      notify('Sauvegarde indisponible. Exportez votre PDF avant de quitter.');
    }
  }
  const questions = dossier.questions.map((prompt, i) => ({
    title: headings[i],
    prompt,
    fields:
      i === 3
        ? [
            'Question 1 à la direction',
            'Question 2 à la direction',
            'Question 3 à la direction',
          ]
        : ['Votre réponse'],
  }));
  const position = opinion.map(([title, prompt]) => ({
    title,
    prompt,
    fields: [title],
  }));
  const sections = [...questions, ...position];
  const index = positions[tab],
    counts = [1, dossier.docs.length, questions.length, position.length];
  const selected = tab === 2 ? index : questions.length + index;
  const task = sections[selected],
    doc = dossier.docs[index];
  const first = tab === 0,
    last = tab === 3 && index === counts[tab] - 1;
  function go(t: number, i = positions[t]) {
    direction(t > tab || (t === tab && i > index) ? 1 : -1);
    setTab(t);
    setPositions((prev) => prev.map((v, k) => (k === t ? i : v)));
    if (top.current && top.current.getBoundingClientRect().top < 60)
      top.current.scrollIntoView({ block: 'start' });
  }
  function move(d: number) {
    if (d < 0 ? first : last) return;
    if (index + d < 0) go(tab - 1, counts[tab - 1] - 1);
    else if (index + d >= counts[tab]) go(tab + 1, 0);
    else go(tab, index + d);
  }
  async function download() {
    setBusy(true);
    fail('');
    try {
      const { report } = await import('./report');
      report(sections, answers);
    } catch {
      fail('Export impossible. Réessayez en vérifiant votre connexion.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className={styles.study}>
      <header>
        <a href="/ateliers">← Mes ateliers</a>
        <b>Atelier 01</b>
        <h1>Reclassement ou licenciement ?</h1>
      </header>
      <div
        ref={top}
        className={styles.workspace}
        onKeyDown={(e) => {
          if ((e.target as HTMLElement).closest('textarea,input,select'))
            return;
          if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
            e.preventDefault();
            move(e.key === 'ArrowRight' ? 1 : -1);
          }
        }}
      >
        <nav aria-label="Étapes de l’atelier">
          {tabs.map((label, i) => (
            <button
              key={label}
              aria-current={tab === i ? 'step' : undefined}
              onClick={() => go(i)}
            >
              {label}
            </button>
          ))}
        </nav>
        <div
          className={styles.frame}
          onTouchStart={(e) => {
            touch.current =
              e.touches.length === 1 &&
              !(e.target as HTMLElement).closest('textarea,input')
                ? [e.touches[0].clientX, e.touches[0].clientY]
                : null;
          }}
          onTouchEnd={(e) => {
            if (!touch.current) return;
            const [x, y] = touch.current;
            touch.current = null;
            const dx = e.changedTouches[0].clientX - x;
            if (
              Math.abs(dx) > 50 &&
              Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - y) * 1.5
            )
              move(dx < 0 ? 1 : -1);
          }}
        >
          <div className={styles.controls}>
            <button
              aria-label="Carte précédente"
              disabled={first}
              onClick={() => move(-1)}
            >
              ←
            </button>
            <span aria-live="polite">
              {tabs[tab]}{' '}
              {counts[tab] > 1 && ' · ' + (index + 1) + ' / ' + counts[tab]}
            </span>
            <button
              aria-label="Carte suivante"
              disabled={last}
              onClick={() => move(1)}
            >
              →
            </button>
          </div>
          <article
            key={tab + '-' + index}
            className={dir === 1 ? styles.next : styles.prev}
          >
            {first ? (
              <>
                <small>1 h en binôme · Pau-Lescar</small>
                <h2>Le dossier de M. A., mécanicien</h2>
                {dossier.context.map((p) => (
                  <p key={p}>{p}</p>
                ))}
                <aside>
                  Lecture · 10 min　 Travail en binôme · 30 min　 Restitution et
                  débriefing · 20 min
                </aside>
              </>
            ) : tab === 1 ? (
              <>
                <small>{doc.date} · Extrait</small>
                <h2>{doc.title}</h2>
                {doc.lines.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </>
            ) : (
              <>
                <h2>{task.title}</h2>
                <p>{task.prompt}</p>
                {task.fields.map((field, j) => {
                  const id = selected + '-' + j;
                  return (
                    <label key={id}>
                      {field}
                      <textarea
                        rows={task.fields.length === 1 ? 6 : 2}
                        value={answers[id] || ''}
                        onChange={(e) => change(id, e.target.value)}
                      />
                    </label>
                  );
                })}
                {selected === 3 && (
                  <button onClick={() => go(3, 0)}>
                    Rédiger la position et la réponse au salarié →
                  </button>
                )}
              </>
            )}
          </article>
          <div className={styles.bottom}>
            <button disabled={first} onClick={() => move(-1)}>
              ← Précédent
            </button>
            {!last && (
              <button className={styles.primary} onClick={() => move(1)}>
                {index + 1 === counts[tab] ? tabs[tab + 1] : 'Suivant'} →
              </button>
            )}
          </div>
        </div>
        <footer>
          <span role="status">{status}</span>
          <button className={styles.primary} disabled={busy} onClick={download}>
            {busy ? 'Export en cours…' : 'Exporter le PDF · A4 paysage'}
          </button>
        </footer>
        {error && <p role="alert">{error}</p>}
      </div>
    </main>
  );
}
