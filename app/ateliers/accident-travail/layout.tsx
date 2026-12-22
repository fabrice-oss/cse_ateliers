'use client';

import Link from 'next/link';
import { useSelectedLayoutSegment } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import Parcours from './parcours';
import styles from './lecteur.module.css';

const url = 'https://view.genially.com/69b1d65ba2ed5d1823af8b1e';

export default function AccidentLayout({ children }: { children: ReactNode }) {
  const active = useSelectedLayoutSegment() === 'arbre-des-causes';
  const [attempt, setAttempt] = useState(0);

  // Keep the same browsing context while moving between the two routes.
  return (
    <>
      {children}
      <div className={active ? undefined : styles.preparing} inert={!active} aria-hidden={!active}>
        <Parcours
          title="Arbre des causes"
          description="Une fois la présentation affichée, cliquez sur « Start » pour explorer la méthode."
          external={url}
          action={<Link href="/ateliers/enquete">Passer à l’enquête →</Link>}
        >
          <iframe
            key={attempt}
            src={url}
            title="Arbre des causes — comprendre la méthode"
            loading="eager"
            allow="autoplay; fullscreen"
            allowFullScreen
          />
          <div className={styles.help}>
            <span role="status" key={attempt}>
              {attempt > 0 ? 'Rechargement demandé. ' : ''}
              Le premier chargement peut prendre une minute.
            </span>
            <button type="button" onClick={() => setAttempt(n => n + 1)}>
              Relancer le parcours
            </button>
          </div>
        </Parcours>
      </div>
    </>
  );
}
