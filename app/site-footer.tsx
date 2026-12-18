'use client';

import { useRef, useState } from 'react';
import s from './site.module.css';

export default function SiteFooter() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [privacy, setPrivacy] = useState(false);

  function open(showPrivacy: boolean) {
    setPrivacy(showPrivacy);
    dialog.current?.showModal();
    dialog.current?.scrollTo(0, 0);
  }

  function backToTop() {
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
    document.querySelector('.enquete-viewport')?.scrollTo({ top: 0, behavior });
    window.scrollTo({ top: 0, behavior });
  }

  return <>
    <button type="button" className={s.backToTop} title="Retour en haut" aria-label="Retour en haut" onClick={backToTop}>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 20V4M5 11l7-7 7 7" />
      </svg>
    </button>
    <footer className={s.footer}>
    <div className={s.footerInner}>
      <div className={s.signature}>
        <p>Formation professionnelle <strong>CSE | SSCT | ECO | Harcèlement | RPS</strong></p>
        <nav aria-label="Pied de page">
          <button onClick={() => open(false)}>Mentions légales</button>
          <button onClick={() => open(true)}>Confidentialité</button>
        </nav>
      </div>
      <div className={s.credit}>
        <span>© {new Date().getFullYear()} Fabrice Avrila. Tous droits réservés.</span>
        <span>Site conçu et réalisé par Fabrice Avrila.</span>
      </div>
    </div>
    <dialog ref={dialog} aria-labelledby="notice-title" className={s.dialog}>
      <form method="dialog">
        <h2 id="notice-title">{privacy ? 'Confidentialité' : 'Mentions légales'}</h2>
        <button aria-label="Fermer">×</button>
      </form>
      {privacy ? <>
        <h3>Vos réponses aux ateliers 4 à 7</h3>
        <p>Ces ateliers enregistrent vos saisies dans le navigateur de cet appareil. Les réponses restent disponibles après la fermeture du navigateur, sauf en navigation privée ou si le stockage est désactivé. Le suivi de la vidéo reste limité à la session.</p>
        <h3>Sur un ordinateur partagé</h3>
        <p>Une autre personne utilisant le même profil peut retrouver vos réponses. Évitez les noms des salariés et les données médicales. Après avoir récupéré vos documents, effacez les données de ce site dans les réglages du navigateur pour supprimer toutes ses sauvegardes locales.</p>
        <h3>Documents et services externes</h3>
        <p>Les PDF sont créés sur votre appareil. Les fichiers téléchargés restent sur celui-ci même après effacement des données du navigateur. L’hébergeur peut traiter des données techniques de connexion. Les liens externes ouvrent des sites qui appliquent leurs propres règles de confidentialité.</p>
      </> : <>
        <h3>Édition et réalisation</h3>
        <p>Fabrice Avrila est propriétaire et éditeur du site « Les ateliers du CSE ». Il en assure la conception, la réalisation et la direction de la publication.</p>
        <h3>Propriété intellectuelle</h3>
        <p>Fabrice Avrila met ses contenus pédagogiques originaux, exercices et supports à la disposition des participants dans le cadre de ses formations.</p>
        <p>Leur reproduction, diffusion, adaptation ou exploitation en dehors de ce cadre nécessite son autorisation préalable, sous réserve des exceptions prévues par la loi. Les marques, illustrations et ressources de tiers restent la propriété de leurs titulaires respectifs.</p>
        <h3>Hébergement</h3>
        <p>Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis. <a href="https://vercel.com/contact" target="_blank" rel="noopener noreferrer">Contacter Vercel ↗</a></p>
      </>}
    </dialog>
    </footer>
  </>;
}
