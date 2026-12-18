'use client';

import { useState } from 'react';
import InvestigationWorkshop from '../../investigation-workshop';
import styles from './entree.module.css';

export default function InvestigationEntry() {
  const [started, setStarted] = useState(false);
  if (started) return <InvestigationWorkshop />;

  return (
    <main className="investigation-page">
      <header className="investigation-top">
        <h1><span>Atelier 08</span> Accident de travail · Enquête</h1>
        <a href="/ateliers/accident-travail">← Retour</a>
      </header>
      <section className={styles.intro} aria-label="Vidéo de l’enquête">
        <iframe
          src="https://www.youtube-nocookie.com/embed/qzJoEvX6fI8"
          title="Un peu de stress, ça ne fait pas de mail — Camille"
          allow="encrypted-media; picture-in-picture; fullscreen"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
        <button type="button" onClick={() => { setStarted(true); window.scrollTo(0, 0); }}>
          Commencer l’enquête →
        </button>
      </section>
    </main>
  );
}
