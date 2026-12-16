import Link from 'next/link';
import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'Les trois niveaux de prévention — Les ateliers du CSE' };

export default function PreventionLevelsWorkshop() {
  return (
    <main className="embedded-workshop-page">
      <header className="site-header">
        <Link className="brand" href="/" aria-label="Retour à l’accueil des ateliers du CSE">
          <span className="brand-mark">CSE</span>
          <span>Les ateliers du CSE</span>
        </Link>
        <Link className="header-link" href="/">Tous les ateliers</Link>
      </header>

      <section className="embedded-intro">
        <div>
          <p className="eyebrow">Atelier 13 · Atelier interactif</p>
          <h1>Les trois niveaux de prévention</h1>
        </div>
        <div className="embedded-intro-copy">
          <p>Explorez les trois niveaux de prévention grâce à ce parcours interactif.</p>
          <a href="https://view.genially.com/673cd11cdbef71eedec13060" target="_blank" rel="noreferrer">Ouvrir en plein écran ↗</a>
        </div>
      </section>

      <section className="genially-section" aria-label="Atelier interactif Les trois niveaux de prévention">
        <iframe
          className="genially-frame"
          src="https://view.genially.com/673cd11cdbef71eedec13060"
          title="Les trois niveaux de prévention"
          allow="autoplay; fullscreen"
          allowFullScreen
        />
      </section>

      <footer className="footer compact-footer">
        <div className="brand"><span className="brand-mark">CSE</span><span>Les ateliers du CSE</span></div>
        <p>Atelier interactif intégré à votre espace de formation.</p>
        <Link href="/">Retour aux ateliers ↑</Link>
      </footer>
    </main>
  );
}
