'use client';
import { useRef, useState, useEffect } from 'react';
import type source from './dossier.json';
import { Cards } from './cards';
import { prepare, steps, type Answers } from './model';
import styles from '../reclassement/style.module.css';
const tabs = [
  'Contexte',
  'Documents',
  'Questions',
  'Grille d’analyse',
  'Réunion',
  'Avis motivé du CSE',
];
export default function Study({
  dossier,
  scope,
}: {
  dossier: typeof source;
  scope: string;
}) {
  const key = 'tatwin:lescar-2029:v1:' + scope;
  const [intro, setIntro] = useState(true);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [started, setStarted] = useState(false);
  const watchedKey = key + ':intro-v1';
  function playback(video: HTMLVideoElement) {
    const done =
      video.ended ||
      (video.duration > 1 && video.currentTime >= video.duration - 1);
    if (done) setReady(true);
    try {
      if (done) sessionStorage.setItem(watchedKey, '1');
      else if (sessionStorage.getItem(watchedKey) === '1') setReady(true);
    } catch {
      /* La lecture reste possible sans stockage. */
    }
  }
  const [tab, setTab] = useState(0),
    [positions, setPositions] = useState([0, 0, 0, 0, 0, 0]),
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
  function change(next: Answers) {
    setAnswers(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      notify('Réponses enregistrées dans ce navigateur');
    } catch {
      notify('Sauvegarde indisponible. Exportez votre PDF avant de quitter.');
    }
  }
  const index = positions[tab],
    counts = [1, 6, 5, 7, Number(answers.count) || 8, steps.length];
  const first = tab === 0,
    last = tab === 5 && index === counts[tab] - 1;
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
  async function download(onlyOpinion = false) {
    setBusy(true);
    fail('');
    try {
      const { report } = await import('./report');
      const { questions, axes, requests, opinion } = prepare(dossier, answers);
      report(
        onlyOpinion
          ? [opinion]
          : [
              ...questions,
              ...axes,
              ...requests.filter((row) => row.values.some(Boolean)),
              opinion,
            ],
        onlyOpinion,
      );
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
        <b>Atelier 02</b>
        <h1>Orientations stratégiques · Lescar 2029</h1>
        {!intro && (
          <button
            onClick={() => {
              setFailed(false);
              setIntro(true);
              window.scrollTo(0, 0);
            }}
          >
            ▷ Revoir la vidéo
          </button>
        )}
      </header>
      {intro ? (
        <section className={styles.intro}>
          <video
            controls
            playsInline
            preload="auto"
            aria-label="Présentation de l’atelier 2"
            src="/ateliers/lescar-2029.mp4"
            onLoadedMetadata={(e) => playback(e.currentTarget)}
            onTimeUpdate={(e) => playback(e.currentTarget)}
            onSeeked={(e) => playback(e.currentTarget)}
            onEnded={(e) => playback(e.currentTarget)}
            onError={() => setFailed(true)}
          />
          <p role="status">
            {failed
              ? 'Vidéo indisponible. Vous pouvez ouvrir le dossier.'
              : ready
                ? 'Vous pouvez ouvrir le dossier Lescar 2029.'
                : 'Regardez la vidéo sans son jusqu’à la fin pour commencer.'}
          </p>
          <button
            className={styles.primary}
            disabled={!ready && !failed}
            onClick={() => {
              setStarted(true);
              setIntro(false);
              window.scrollTo(0, 0);
            }}
          >
            {started || Object.keys(answers).length ? 'Reprendre' : 'Commencer'}{' '}
            l’atelier →
          </button>
        </section>
      ) : (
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
                !(e.target as HTMLElement).closest('textarea,input,table')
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
              <Cards
                d={dossier}
                a={answers}
                save={change}
                tab={tab}
                i={index}
                go={go}
                download={() => download(true)}
                busy={busy}
              />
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
            <button
              className={styles.primary}
              disabled={busy}
              onClick={() => download()}
            >
              {busy ? 'Export en cours…' : 'Exporter le PDF · A4 paysage'}
            </button>
          </footer>
          {error && <p role="alert">{error}</p>}
        </div>
      )}
    </main>
  );
}
