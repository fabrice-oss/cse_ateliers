'use client';
import finance from '../eco-02/finance.module.css';
import { useRef, useState, useEffect } from 'react';
import Image from 'next/image';
import { Cards, Timer } from './cards';
import { counts, type Answers } from './model';
import styles from '../reclassement/style.module.css';
import ui from '../eco-01/eco.module.css';
const tabs = [
  'Priorités',
  'Acteurs et moyens',
  'Dialogue',
  'Mandat',
  'Jeu de rôle',
  'Restitution',
];
export default function Study({
  scope,
  guided,
  brief,
}: {
  scope: string;
  guided: boolean;
  brief?: string;
}) {
  const key = 'tatwin:eco-03:v1:' + scope;
  const [intro, setIntro] = useState(true);
  const resources = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState(0),
    [positions, setPositions] = useState([0, 0, 0, 0, 0, 0]),
    [dir, direction] = useState(1);
  const [answers, setAnswers] = useState<Answers>({});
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
  const index = positions[tab];
  const first = tab === 0 && index === 0,
    last = tab === 5 && index === counts[5] - 1;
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
  async function download(only = false) {
    setBusy(true);
    fail('');
    try {
      const { report } = await import('./report');
      report(answers, only);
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
        <b>ÉCO 03</b>
        {!intro && (
          <>
            <h1>La course contre la montre</h1>
            <button onClick={() => setIntro(true)}>Mission</button>
            <button onClick={() => resources.current?.showModal()}>
              Code du travail
            </button>
          </>
        )}
      </header>
      <dialog className={ui.panel} ref={resources}>
        <button onClick={() => resources.current?.close()}>Fermer ×</button>
        <h2>Code du travail</h2>
        <a
          href="https://www.legifrance.gouv.fr/codes/texte_lc/LEGITEXT000006072050/"
          target="_blank"
          rel="noreferrer"
        >
          Consulter le Code sur Légifrance ↗
        </a>
        {guided &&
          [
            ['L2312-8 · Attributions', '000043975196'],
            ['L2315-94 · Expertise', '000043975185'],
            ['L2315-80 · Financement', '000036761908'],
            ['R2312-6 · Délais', '000036411558'],
            ['L2232-12 · Validité des accords', '000035652760'],
          ].map(([label, id]) => (
            <a
              key={id}
              href={
                'https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI' + id
              }
              target="_blank"
              rel="noreferrer"
            >
              {label} ↗
            </a>
          ))}
      </dialog>
      {intro ? (
        <section className={ui.hero}>
          <div>
            <small>ALPINE RACING TECHNOLOGIES　 /　 CAS FICTIF</small>
            <h1 style={{ fontSize: 'clamp(36px, 4vw, 56px)' }}>
              La course <em>contre la montre</em>
            </h1>
            <p>
              Octobre 2027. Pour livrer la prochaine monoplace, la direction
              veut faire tourner l’atelier composites la nuit. Les syndicats
              sont divisés et la dernière réunion a tourné court.
            </p>
            <p>
              Vous représentez les 286 salariés du site. Construisez un mandat
              commun puis rencontrez la direction pendant 12 minutes.
            </p>
            <strong>1 h 30　·　Groupes de 4 ou 5</strong>
            <small>
              Lecture 10 min · Préparation 35 min · Jeu de rôle 25 min ·
              Débriefing 20 min
            </small>
            <br />
            <br />
            <button
              className={styles.primary}
              onClick={() => {
                setIntro(false);
                window.scrollTo(0, 0);
              }}
            >
              {Object.keys(answers).length ? 'Reprendre' : 'Commencer'} la
              mission →
            </button>
          </div>
          <Image
            src="/eco-dialogue.webp"
            alt="Équipe réunie dans le garage de compétition"
            width={920}
            height={1150}
            priority
          />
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
          <nav className={finance.tabs} aria-label="Étapes de l’atelier">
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
          <Timer visible={tab === 4 && index >= 1} />
          <div
            className={styles.frame}
            onTouchStart={(e) => {
              touch.current =
                e.touches.length === 1 &&
                !(e.target as HTMLElement).closest(
                  'textarea,input,select,table',
                )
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
                brief={brief}
                busy={busy}
                download={() => download(true)}
                a={answers}
                save={change}
                tab={tab}
                i={index}
                go={go}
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
