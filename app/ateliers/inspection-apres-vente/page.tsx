'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { contexte, situations, questions } from './dossier';
import s from '../duerp-2027/atelier.module.css';
import v from './visite.module.css';

const columns = ['Famille de risque', 'Faits constatés (sans interprétation)', 'Salariés exposés', 'Priorité (1 à 3)', 'Proposition du CSE'];
const fieldCount = questions.length + situations.length * columns.length;

const tabs = [
  { id: 'questions', label: 'Questions', detail: questions.length + ' réponses' },
  { id: 'carnet', label: 'Document 4A', detail: 'Carnet de visite' },
  { id: 'grille', label: 'Document 4B', detail: 'Grille d’observation' },
] as const;
type Tab = typeof tabs[number]['id'];
const key = 'cse.inspection4.';

// L’ancienne deuxième question occupait la clé 1. Conserver les clés des autres saisies.
function fieldKey(index: number) {
  return key + (index === 0 ? 0 : index + 1);
}

export default function Atelier() {
  const [intro, setIntro] = useState(true);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [tab, setTab] = useState<Tab>('questions');
  const [answers, setAnswers] = useState<string[]>([]);
  const [offline, setOffline] = useState(false);
  const panel = useRef<HTMLDialogElement>(null);
  const [current, setCurrent] = useState(0);
  const touch = useRef<[number, number] | null>(null);

  function move(delta: number) {
    setCurrent(i => Math.max(0, Math.min(situations.length - 1, i + delta)));
  }

  function openTab(index: Tab, row?: number) {
    setTab(index);
    if (row !== undefined) setCurrent(row);
    window.scrollTo({top: 0, behavior: 'instant'});
    if (index === 'grille' && row !== undefined) {
      requestAnimationFrame(() => document.getElementById('ligne-' + row)?.scrollIntoView({block: 'center'}));
    }
  }

  function checkPlayback({ currentTarget: video }: { currentTarget: HTMLVideoElement }) {
    if (ready) return;
    const finished = video.ended || (video.duration > 1 && video.currentTime >= video.duration - 1);
    if (finished) setReady(true);
    try {
      if (finished) sessionStorage.setItem(key + 'watched', '1');
      else if (sessionStorage.getItem(key + 'watched') === '1') setReady(true);
    } catch { /* Le déblocage reste actif en mémoire si le stockage est indisponible. */ }
  }

  function start() {
    if (!answers.length) {
      try {
        setAnswers(Array.from({length: fieldCount}, (_, i) => localStorage.getItem(fieldKey(i)) ?? ''));
      } catch { setOffline(true); }
    }
    setIntro(false);
    window.scrollTo({top: 0, behavior: 'instant'});
  }

  function update(index: number, value: string) {
    const next = [...answers];
    next[index] = value;
    setAnswers(next);
    try { localStorage.setItem(fieldKey(index), value); }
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
        src="/ateliers/inspection-apres-vente.mp4" onLoadedMetadata={checkPlayback}
        onTimeUpdate={checkPlayback} onSeeked={checkPlayback} onPause={checkPlayback}
        onEnded={checkPlayback} onError={() => setFailed(true)} />
      <p>{failed ? 'Lecture indisponible. Retrouvez le contexte dans le dossier.' :
        ready ? 'Commencez par la question 1 avant de consulter le carnet de visite.' : 'Regardez la vidéo sans son jusqu’à la fin pour ouvrir le dossier.'}</p>
      <button disabled={!ready && !failed} onClick={start}>{answers.length ? 'Reprendre' : 'Commencer'} l’atelier →</button>
      <p>Lecture 5 min · Préparation 10 min · Visite 15 min · Compte rendu 10 min · Débriefing 20 min</p>
    </section> : <>
      <nav className={s.tabs} aria-label="Dossier de travail">
        {tabs.map(({id, label, detail}) => <button key={id} aria-pressed={tab === id}
          onClick={() => openTab(id)}>
          {label}<small>{detail}</small>
        </button>)}
        <button onClick={() => panel.current?.showModal()}>Rappel du contexte</button>
      </nav>
      <article className={s.sheet} key={tab}>
        {tab !== 'carnet' && <p role="status">{offline ? 'Sauvegarde indisponible. Copiez vos saisies avant de quitter la page.' : 'Vos saisies sont enregistrées automatiquement dans ce navigateur uniquement.'}</p>}
        {tab === 'carnet' ? <>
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
          <button className={v.action} onClick={() => openTab('grille', current)}>Compléter la ligne {current + 1} du document 4B →</button>
        </> : tab === 'grille' ? <>
          <h2>Document 4B · Grille d’observation</h2>
          <p>Décrivez les faits sans interprétation. Cliquez sur un numéro pour relire la situation.</p>
          <div className={v.grid}>
            <div className={v.head}><span>N°</span>{columns.map(c => <span key={c}>{c}</span>)}</div>
            {situations.map((_, i) => <div key={i} id={'ligne-' + i} className={v.row} data-current={current === i}>
              <button aria-label={'Relire la situation ' + (i + 1)} onClick={() => openTab('carnet', i)}>{i + 1}</button>
              {columns.map((column, j) => {
                const index = questions.length + i * columns.length + j;
                const props = {
                  'aria-label': 'Situation ' + (i + 1) + ' · ' + column,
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
          <h2>Préparez et restituez votre inspection</h2>
          {questions.map((question, i) => <label key={question}>
            {i + 1}. {question}
            <textarea rows={i === 0 || i === questions.length - 1 ? 7 : 4} placeholder="Réponse du groupe" value={answers[i] ?? ''}
              onChange={e => update(i, e.target.value)} />
          </label>)}
        </>}
      </article>
      <dialog ref={panel} className={s.panel}>
        <form method="dialog"><button>Fermer ×</button></form>
        <h2>Volkswagen de Lescar</h2>
        {contexte.map(p => <p key={p}>{p}</p>)}
      </dialog>
    </>}
  </main>;
}
