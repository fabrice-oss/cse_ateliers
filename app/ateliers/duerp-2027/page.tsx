'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { contexte, documents, questions } from './dossier';
import s from './atelier.module.css';

const tabs = ['Document 5A', 'Document 5B', 'Questions'];
const key = 'cse.duerp2027.';

export default function Atelier() {
  const [intro, setIntro] = useState(true);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [tab, setTab] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [offline, setOffline] = useState(false);
  const panel = useRef<HTMLDialogElement>(null);
  const doc = documents[tab];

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
        setAnswers(questions.map((_, i) => localStorage.getItem(key + i) ?? ''));
      } catch { setOffline(true); }
    }
    setIntro(false);
    window.scrollTo({top: 0, behavior: 'instant'});
  }

  function update(index: number, value: string) {
    const next = [...answers];
    next[index] = value;
    setAnswers(next);
    try { localStorage.setItem(key + index, value); }
    catch { setOffline(true); }
  }

  return <main className={s.page}>
    <header className={s.bar}>
      <Link href="/#ateliers">← Retour aux ateliers</Link>
      {!intro && <button onClick={() => { setIntro(true); window.scrollTo(0, 0); }}>Revoir la vidéo</button>}
    </header>
    <section className={s.hero}>
      <p>Atelier n°6 · 60 min · Groupes de 3 ou 4</p>
      <h1>Un DUERP « sans changement » à l’heure du véhicule électrique</h1>
    </section>
    {intro ? <section className={s.intro}>
      <video aria-label="Présentation de l’atelier 6" controls playsInline preload="auto"
        ref={video => { if (video) checkPlayback({ currentTarget: video }); }}
        src="/ateliers/duerp-2027.mp4?v=6" onLoadedMetadata={checkPlayback}
        onTimeUpdate={checkPlayback} onSeeked={checkPlayback} onPause={checkPlayback}
        onEnded={checkPlayback} onError={() => setFailed(true)} />
      <p>{failed ? 'Lecture indisponible. Retrouvez le contexte dans le dossier.' :
        ready ? 'Préparez l’avis du CSE pour la réunion du 14 octobre.' : 'Regardez la vidéo sans son jusqu’à la fin pour ouvrir le dossier.'}</p>
      <button disabled={!ready && !failed} onClick={start}>{answers.length ? 'Reprendre' : 'Commencer'} l’atelier →</button>
      <p>10 min de découverte · 30 min d’analyse et de rédaction · 20 min de restitution</p>
    </section> : <>
      <nav className={s.tabs} aria-label="Dossier de travail">
        {tabs.map((label, i) => <button key={label} aria-pressed={tab === i}
          onClick={() => { setTab(i); window.scrollTo({top: 0, behavior: 'instant'}); }}>
          {label}<small>{['Extrait du DUERP', 'PAPRIPACT 2027', '5 réponses'][i]}</small>
        </button>)}
        <button onClick={() => panel.current?.showModal()}>Rappel du contexte</button>
      </nav>
      <article className={s.sheet} key={tab}>
        {doc ? <>
          <div className={s.bar}><span>Citroën Sipa Automobiles Mont-de-Marsan</span><span>{tabs[tab]} · Lecture seule</span></div>
          <h2>{doc.title}</h2>
          <p>{doc.version}</p>
          <div className={s.scroll} tabIndex={0} role="region" aria-label="Tableau à défilement horizontal">
            <table aria-label={doc.version}>
              <thead><tr>{doc.columns.map(c => <th scope="col" key={c}>{c}</th>)}</tr></thead>
              <tbody>{doc.rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>)}</tbody>
            </table>
          </div>
          {!tab && <><p>G = gravité de 1 à 4 · F = fréquence de 1 à 4</p>
            <p>Mise à jour annuelle 2026 : aucune modification par rapport à la version 2025.</p></>}
        </> : <>
          <h2>Préparez l’avis du CSE</h2>
          <p role="status">{offline ? 'Sauvegarde indisponible. Copiez vos réponses avant de quitter la page.' : 'Vos réponses sont enregistrées automatiquement dans ce navigateur uniquement.'}</p>
          {questions.map((question, i) => <label key={question}>
            {i + 1}. {question}
            <textarea rows={i === 3 ? 9 : 4} placeholder="Réponse du groupe" value={answers[i] ?? ''}
              onChange={e => update(i, e.target.value)} />
          </label>)}
        </>}
      </article>
      <dialog ref={panel} className={s.panel}>
        <form method="dialog"><button>Fermer ×</button></form>
        <h2>Réunion du 14 octobre</h2>
        {contexte.map(p => <p key={p}>{p}</p>)}
      </dialog>
    </>}
  </main>;
}
