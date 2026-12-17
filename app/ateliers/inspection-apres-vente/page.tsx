'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { situations, observationRows, preparation, columns, report, fieldKeys } from './dossier';
import s from '../duerp-2027/atelier.module.css';
import v from './visite.module.css';

const tabs = ['Préparation', 'Carnet de visite', 'Grille d’observation terrain', 'Compte rendu'] as const;
type Tab = typeof tabs[number];
const key = 'cse.inspection4.';
const videoVersion = '6a2a22a2b9';

export default function Atelier() {
  const [intro, setIntro] = useState(true);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [tab, setTab] = useState<Tab>(tabs[0]);
  const [answers, setAnswers] = useState<string[]>([]);
  const [offline, setOffline] = useState(false);
  const [current, setCurrent] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  const touch = useRef<[number, number] | null>(null);

  function move(delta: number) {
    setCurrent(i => Math.max(0, Math.min(situations.length - 1, i + delta)));
  }

  function openObservation() {
    setTab('Grille d’observation terrain');
    window.scrollTo({top: 0, behavior: 'instant'});
  }

  async function download() {
    setBusy(true);
    setError(false);
    try {
      const { presentation } = await import('./presentation');
      presentation(answers).save('Inspection-apres-vente.pdf');
    } catch { setError(true); }
    finally { setBusy(false); }
  }

  function checkPlayback({ currentTarget: video }: { currentTarget: HTMLVideoElement }) {
    if (ready) return;
    const finished = video.ended || (video.duration > 1 && video.currentTime >= video.duration - 1);
    if (finished) setReady(true);
    try {
      if (finished) sessionStorage.setItem(key + 'watched.' + videoVersion, '1');
      else if (sessionStorage.getItem(key + 'watched.' + videoVersion) === '1') setReady(true);
    } catch { /* Le déblocage reste actif en mémoire si le stockage est indisponible. */ }
  }

  function start() {
    if (!answers.length) {
      try {
        setAnswers(fieldKeys.map(id => localStorage.getItem(key + id) ?? ''));
      } catch { setOffline(true); }
    }
    setIntro(false);
    window.scrollTo({top: 0, behavior: 'instant'});
  }

  function update(index: number, value: string) {
    const next = [...answers];
    next[index] = value;
    setAnswers(next);
    try { localStorage.setItem(key + fieldKeys[index], value); }
    catch { setOffline(true); }
  }

  return <main className={s.page}>
    <header className={s.bar}>
      <Link href="/#ateliers">← Retour aux ateliers</Link>
      {!intro && <button onClick={() => { setIntro(true); window.scrollTo(0, 0); }}>Revoir la vidéo</button>}
    </header>
    <section className={s.hero}>
      <p>Atelier n°4 · 60 min · Groupes de 3 ou 4</p>
      <h1>Inspection à l’atelier après-vente</h1>
    </section>
    {intro ? <section className={s.intro}>
      <video aria-label="Présentation de l’atelier 4" controls playsInline preload="auto"
        ref={video => { if (video) checkPlayback({ currentTarget: video }); }}
        src={'/ateliers/inspection-apres-vente.mp4?v=' + videoVersion} onLoadedMetadata={checkPlayback}
        onTimeUpdate={checkPlayback} onSeeked={checkPlayback} onPause={checkPlayback}
        onEnded={checkPlayback} onError={() => setFailed(true)} />
      <p>{failed ? 'Lecture indisponible. Vous pouvez ouvrir l’atelier.' :
        ready ? 'Préparez votre inspection avant de consulter le carnet de visite.' : 'Regardez la vidéo sans son jusqu’à la fin pour ouvrir le dossier.'}</p>
      <button disabled={!ready && !failed} onClick={start}>{answers.length ? 'Reprendre' : 'Commencer'} l’atelier →</button>
      <p>Lecture 5 min · Préparation 10 min · Visite 15 min · Compte rendu 10 min · Débriefing 20 min</p>
    </section> : <>
      <nav className={s.tabs + ' ' + v.tabs} aria-label="Dossier de travail">
        {tabs.map(label => <button key={label} aria-pressed={tab === label}
          onClick={() => { setTab(label); window.scrollTo({top: 0, behavior: 'instant'}); }}>
          {label}
        </button>)}
      </nav>
      {tab === 'Carnet de visite' ? <article className={s.sheet}>
          <div className={s.bar}><span>Document 4A · Jeudi, 14 h – 16 h</span><span>Volkswagen de Lescar</span></div>
          <h2>Carnet de visite</h2>
          <div className={v.controls} onKeyDown={event => {
            if (event.key === 'ArrowLeft') move(-1);
            if (event.key === 'ArrowRight') move(1);
          }}>
            <button aria-label="Situation précédente" disabled={!current} onClick={() => move(-1)}>←</button>
            <strong aria-live="polite">Situation {current + 1} sur {situations.length}</strong>
            <button aria-label="Situation suivante" disabled={current === situations.length - 1} onClick={() => move(1)}>→</button>
          </div>
          <div className={v.window} onTouchStart={e => {
            const point = e.touches[0];
            touch.current = e.touches.length === 1 ? [point.clientX, point.clientY] : null;
          }} onTouchEnd={e => {
            if (!touch.current) return;
            const dx = e.changedTouches[0].clientX - touch.current[0];
            const dy = e.changedTouches[0].clientY - touch.current[1];
            if (Math.abs(dx) > Math.max(40, Math.abs(dy))) move(dx < 0 ? 1 : -1);
            touch.current = null;
          }}>
            <div className={v.track} style={{transform: 'translateX(-' + current * 100 + '%)'}}>
              {situations.map((text, i) => <div key={i} aria-hidden={current !== i}>{text}</div>)}
            </div>
          </div>
          <button className={v.action} onClick={openObservation}>Ouvrir la grille d’observation terrain →</button>
      </article> : <article className={s.sheet} key={tab}>
        <h2>{tab === 'Préparation' ? 'Préparation de l’inspection' : tab}</h2>
        <p role="status">{offline ? 'Sauvegarde indisponible. Téléchargez le PDF avant de quitter la page.' : 'Vos saisies sont enregistrées automatiquement dans ce navigateur uniquement.'}</p>
        {tab === 'Préparation' ? <div className={v.prep}>
          {preparation.map((label, i) => <label key={label}>{label}
            <textarea rows={3} value={answers[i] ?? ''} onChange={e => update(i, e.target.value)} />
          </label>)}
        </div> : tab === 'Grille d’observation terrain' ? <>
          <p>Décrivez les faits sans interprétation.</p>
          <div className={v.grid}>
            <div className={v.head}><span>N°</span>{columns.map(c => <span key={c}>{c}</span>)}</div>
            {observationRows.map((number, i) => <div key={number} className={v.row}>
              <strong className={v.number}>{number}</strong>
              {columns.map((column, j) => {
                const index = preparation.length + i * columns.length + j;
                const props = {
                  'aria-label': 'Ligne ' + number + ' · ' + column,
                  value: answers[index] ?? '',
                  onChange: (e: React.ChangeEvent<HTMLTextAreaElement | HTMLSelectElement>) => update(index, e.target.value),
                };
                return <label key={column}><span>{column}</span>
                  {j === 3 ? <select {...props}><option value="">—</option><option>1</option><option>2</option><option>3</option></select>
                    : <textarea rows={4} {...props} />}
                </label>;
              })}
            </div>)}
          </div>
        </> : <>
          <p>Racontez votre visite. Qu’avez-vous ressenti sur le terrain ? Que pensez-vous des situations observées et quelles actions souhaitez-vous proposer ?</p>
          {report.map((label, i) => {
            const index = fieldKeys.length - report.length + i;
            return <label key={label}>{label}
              <textarea rows={i === report.length - 1 ? 2 : 5} value={answers[index] ?? ''}
                onChange={e => update(index, e.target.value)} />
            </label>;
          })}
          <button className={v.action} disabled={busy} onClick={download}>
            {busy ? 'Création du PDF…' : 'Télécharger la présentation PDF · Format paysage'}
          </button>
          {error && <p role="alert">Le PDF n’a pas pu être généré. Réessayez dans quelques instants.</p>}
        </>}
      </article>}
    </>}
  </main>;
}
