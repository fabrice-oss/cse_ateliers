'use client';

import { useState } from 'react';
import InvestigationWorkshop from '../../investigation-workshop';
import Parcours from '../accident-travail/parcours';

export default function InvestigationEntry() {
  const [started, setStarted] = useState(false);
  if (started) return <InvestigationWorkshop />;

  return (
    <Parcours
      title="Enquête"
      description="Regardez la vidéo de Camille, puis menez votre enquête en huit étapes."
      action={
        <button type="button" onClick={() => { setStarted(true); window.scrollTo(0, 0); }}>
          Commencer l’enquête →
        </button>
      }
    >
        <iframe
          src="https://www.youtube-nocookie.com/embed/qzJoEvX6fI8"
          title="Un peu de stress, ça ne fait pas de mail — Camille"
          allow="encrypted-media; picture-in-picture; fullscreen"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
    </Parcours>
  );
}
