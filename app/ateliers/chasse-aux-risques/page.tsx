'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { scenes, lines } from './scenes';
import s from './chasse.module.css';

const storageKey = (id: string, i: number) => 'cse.chasse.' + id + '.' + i;

export default function Chasse() {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<string[][]>([]);
  const [offline, setOffline] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const scene = scenes[index];
  const values = answers[index];
  const count = values?.filter(value => value.trim()).length ?? 0;

  useEffect(() => {
    function restore() {
      const data = scenes.map(({id}) => Array.from({length: lines}, (_, i) => {
        try { return localStorage.getItem(storageKey(id, i)) ?? ''; }
        catch { setOffline(true); return ''; }
      }));
      setAnswers(data);
    }
    restore();
  }, []);

  function edit(i: number, value: string) {
    const next = answers.slice();
    next[index] = values.slice();
    next[index][i] = value;
    setAnswers(next);
    try { localStorage.setItem(storageKey(scene.id, i), value); }
    catch { setOffline(true); }
  }

  function go(to: number) {
    setIndex(to);
    window.scrollTo({top: 0, behavior: 'instant'});
  }

  async function download() {
    setBusy(true);
    setError(false);
    try {
      const { exportAnswers } = await import('./pdf');
      await exportAnswers(answers);
    } catch { setError(true); }
    finally { setBusy(false); }
  }

  const picture = <Image key={scene.id} src={scene.src} alt={scene.name} width={1448} height={1086} priority unoptimized />;
  return <main className={s.page}>
    <header>
      <Link href="/#ateliers">← Ateliers</Link>
      <h1>Chasse aux risques</h1>
      <strong>Image {index + 1} sur {scenes.length}</strong>
    </header>
    <section className={s.workspace}>
      <div className={s.visual}>
        <h2 aria-live="polite">{scene.name}</h2>
        <div className={s.resources}>
          <a href="https://www.inrs.fr/carrefour-risques.html" target="_blank" rel="noopener noreferrer">INRS · Risques ↗</a>
          <a href="https://www.inrs.fr/carrefour-metiers.html" target="_blank" rel="noopener noreferrer">INRS · Métiers et secteurs ↗</a>
        </div>
        <button className={s.picture} aria-label="Agrandir l’image en plein écran" onClick={() => dialog.current?.showModal()}>
          {picture}<span>⛶ Agrandir</span>
        </button>
      </div>
      <section className={s.list}>
        <h2>Risques identifiés <span>{count}/{lines}</span></h2>
        <p>Recherchez les risques sur le site de l’INRS et reprenez ses intitulés, un par ligne.</p>
        {offline && <p role="alert">Sauvegarde indisponible. Téléchargez vos réponses avant de quitter la page.</p>}
        {values?.map((value, i) => <label key={i}>
          <span>{String(i + 1).padStart(2, '0')}</span>
          <input type="text" autoComplete="off" aria-label={'Risque ' + (i + 1)} value={value} onChange={e => edit(i, e.target.value)} />
        </label>)}
        {!offline && <small>Sauvegarde automatique dans ce navigateur.</small>}
      </section>
    </section>
    <nav className={s.nav} aria-label="Navigation entre les images">
      <button disabled={!index} onClick={() => go(index - 1)}>← Précédente</button>
      <div>{scenes.map((item, i) => <button key={item.id} aria-label={'Image ' + (i + 1)}
        aria-current={index === i ? 'step' : undefined} onClick={() => go(i)}>{i + 1}</button>)}</div>
      {index < scenes.length - 1 ? <button onClick={() => go(index + 1)}>Image suivante →</button> :
        <button disabled={busy || !values} onClick={download}>{busy ? 'Création…' : 'Mes réponses en PDF'}</button>}
    </nav>
    {error && <p role="alert">Le téléchargement a échoué. Réessayez quand les images sont chargées.</p>}
    <dialog ref={dialog} className={s.zoom} aria-label={scene.name}>
      <button className={s.close} onClick={() => dialog.current?.close()} aria-label="Fermer">×</button>
      <button className={s.reduce} onClick={() => dialog.current?.close()} aria-label="Réduire l’image">{picture}</button>
    </dialog>
  </main>;
}
