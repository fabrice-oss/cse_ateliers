'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { identity, sections, columns, dates, scales, levels, rows, rating, type Answers } from './grille';
import introStyle from '../duerp-2027/atelier.module.css';
import s from './analyse.module.css';

const key = 'cse.itamami.v1';
const tabs = ['ITAMAMI', 'Analyser les situations de travail'];
const questionsHeader = 'Ce que l’élu a observé et ce que le salarié a dit';

export default function Analyse() {
  const [intro, setIntro] = useState(true);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [data, setData] = useState<Answers>({});
  const [offline, setOffline] = useState(false);
  const [analysis, setAnalysis] = useState(false);
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const touch = useRef<[number, number] | null>(null);
  const carousel = useRef<HTMLDivElement>(null);
  const section = sections[step];
  useEffect(() => {
    function restore() {
      try { setReady(sessionStorage.getItem(key + '.watched') === '1'); }
      catch { /* La lecture reste accessible sans stockage. */ }
      try {
        const saved = JSON.parse(localStorage.getItem(key) || '{}');
        if (saved && typeof saved === 'object') setData(saved);
      } catch { setOffline(true); }
    }
    restore();
  }, []);

  function update(id: string, value: string) {
    const next = {...data, [id]: value};
    setData(next);
    try { localStorage.setItem(key, JSON.stringify(next)); }
    catch { setOffline(true); }
  }

  function field(id: string, label: string, type = 'text') {
    return <label key={id}>{label}<input type={type} min={type === 'number' ? 0 : undefined}
      value={data[id] ?? ''} onChange={e => update(id, e.target.value)} /></label>;
  }

  function notes(id: string, label: string, height: number) {
    return <textarea aria-label={label} rows={height} value={data[id] ?? ''} onChange={e => update(id, e.target.value)} />;
  }

  function changeStep(to: number) {
    setStep(Math.min(sections.length - 1, Math.max(0, to)));
    carousel.current?.scrollIntoView({block: 'start'});
  }
  function switchTab(next: boolean) {
    setAnalysis(next);
    window.scrollTo({top:0, behavior:'instant'});
  }
  async function download() {
    setBusy(true);
    setError(false);
    try {
      const { report } = await import('./rapport');
      report(data).save('Rapport-ITAMAMI.pdf');
    } catch { setError(true); }
    finally { setBusy(false); }
  }
  function checkPlayback(video: HTMLVideoElement) {
    if (ready || !(video.ended || (video.duration > 1 && video.currentTime >= video.duration - 1))) return;
    setReady(true);
    try { sessionStorage.setItem(key + '.watched', '1'); }
    catch { /* Le bouton reste actif en mémoire. */ }
  }

  if (intro) return <main className={introStyle.page}>
    <header className={introStyle.bar}><Link href="/#ateliers">← Retour aux ateliers</Link></header>
    <section className={introStyle.hero}><p>Atelier n°5 · Méthode ITAMAMI</p><h1>Les situations de travail</h1></section>
    <section className={introStyle.intro}>
      <video controls playsInline preload="auto" aria-label="Présentation de l’atelier 5"
        src="/ateliers/situations-de-travail.mp4" onTimeUpdate={e => checkPlayback(e.currentTarget)}
        onSeeked={e => checkPlayback(e.currentTarget)} onEnded={e => checkPlayback(e.currentTarget)}
        onError={() => setFailed(true)} />
      <p>{failed ? 'Vidéo indisponible. Vous pouvez ouvrir l’atelier.' : ready ? 'Vous pouvez accéder à la grille ITAMAMI.' : 'Regardez la vidéo sans son jusqu’à la fin pour commencer.'}</p>
      <button disabled={!ready && !failed} onClick={() => { setIntro(false); window.scrollTo(0, 0); }}>
        {Object.keys(data).length || analysis || step ? 'Reprendre' : 'Commencer'} l’atelier →
      </button>
    </section>
  </main>;

  return <main className={s.page}>
    <header><Link href="/#ateliers">← Retour aux ateliers</Link><button onClick={() => { setIntro(true); window.scrollTo(0, 0); }}>Revoir la vidéo</button></header>
    <div className={s.hero}><p>Atelier n°5 · Méthode ITAMAMI</p><h1>Les situations de travail</h1></div>
    <nav>{tabs.map((label,i) => <button key={label} aria-pressed={analysis === Boolean(i)} onClick={() => switchTab(Boolean(i))}>{label}</button>)}</nav>
    <article>
      <p role="status">{offline ? 'Stockage indisponible. Téléchargez votre rapport avant de quitter la page.' : 'Sauvegarde automatique dans ce navigateur.'} Une grille par métier. Ne saisissez ni nom de salarié ni détail médical personnel.</p>
      {!analysis ? <>
        <h2>Cadre de l’observation</h2>
        <div className={s.fields}>{identity.map((label,i) => field('info'+i, label, i === 3 ? 'number' : 'text'))}</div>
        <div ref={carousel} className={s.carousel}
          onTouchStart={e => {
            const t = e.touches[0];
            touch.current = e.touches.length === 1 && !(e.target instanceof HTMLTextAreaElement) ? [t.clientX,t.clientY] : null;
          }}
          onTouchEnd={e => {
            if (!touch.current) return;
            const dx = e.changedTouches[0].clientX - touch.current[0];
            const dy = e.changedTouches[0].clientY - touch.current[1];
            if (Math.abs(dx) > Math.max(55, Math.abs(dy))) changeStep(step + (dx < 0 ? 1 : -1));
            touch.current = null;
          }}>
          <div className={s.steps}>
            <button disabled={!step} aria-label="Tableau précédent" onClick={() => changeStep(step-1)}>←</button>
            {sections.map((item,i) => <button key={item.name} aria-pressed={step === i} onClick={() => changeStep(i)}>{item.name}</button>)}
            <button disabled={step === 3} aria-label="Tableau suivant" onClick={() => changeStep(step+1)}>→</button>
          </div>
          <h2 aria-live="polite">{step+1}/4 · {section.title}</h2>
          <table key={step}>
            <thead><tr><th>Questions à se poser</th><th>{questionsHeader}</th></tr></thead>
            <tbody>{section.questions.map((q,j) => <tr key={q}><th scope="row">{q}</th><td>{notes('q'+step+'-'+j,q,2)}</td></tr>)}</tbody>
          </table>
          <button className={s.action} onClick={() => step === 3 ? switchTab(true) : changeStep(step+1)}>
            {step === 3 ? tabs[1] : 'Tableau suivant · '+sections[step+1].name} →
          </button>
        </div>
      </> : <>
        <h2>Analyser cinq situations de travail</h2>
        <div className={s.fields}>{field('info0', identity[0])}{field('date0', dates[0], 'date')}</div>
        <p>Choisissez la gravité du dommage le plus probable (G) et la fréquence d’exposition (F). La criticité est le produit G × F.</p>
        <details><summary>Voir les échelles de gravité et de fréquence</summary>
          <div className={s.fields}>{scales.map((values,i) => <div key={i}><strong>{i ? 'Fréquence' : 'Gravité'}</strong>
            {values.map((text,j) => <p key={text}>{j+1} · {text}</p>)}</div>)}</div>
        </details>
        <div className={s.legend}>{levels.map(([range,level,action,color]) => <span key={range} style={{background:color}}><b>{range} · {level}</b>{action}</span>)}</div>
        <table className={s.analysis}>
          <thead><tr>{['N°',...columns,'G (1 à 4)','F (1 à 4)','Criticité G × F'].map(label => <th key={label}>{label}</th>)}</tr></thead>
          <tbody>{rows.map(n => {
            const result = rating(data,n);
            return <tr key={n}>
              <th scope="row"><span>Situation </span>{n}</th>
              {columns.map((c,i) => <td key={c}><span>{c}</span>{notes('r'+n+'-'+i,'Situation '+n+' · '+c,5)}</td>)}
              {['Gravité','Fréquence'].map((label,i) => {
                const id = (i ? 'f' : 'g')+n;
                return <td key={id}><span>{label}</span>
                  <select aria-label={label+' '+n} value={data[id] ?? ''} onChange={e => update(id,e.target.value)}>
                    <option value="">—</option>{scales[i].map((item,j) => <option key={item} value={j+1}>{j+1}</option>)}
                  </select></td>;
              })}
              <td style={{background:result?.color}}><span>Criticité</span><output>{result ? <><b>{result.score}</b>{result.level}<br/>{result.action}</> : '—'}</output></td>
            </tr>;
          })}</tbody>
        </table>
        <div className={s.fields}>{field('date1', dates[1], 'date')}{field('date2', dates[2], 'date')}</div>
        <button className={s.action} disabled={busy} onClick={download}>{busy ? 'Création du rapport…' : 'Télécharger le rapport PDF'}</button>
        {error && <p role="alert">Le PDF n’a pas pu être créé. Réessayez dans quelques instants.</p>}
      </>}
    </article>
  </main>;
}
