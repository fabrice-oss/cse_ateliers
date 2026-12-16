import Link from 'next/link';
import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'Arbre des causes — Comprendre la méthode' };
export default function CauseMethod() {
  return <main className="embedded-workshop-page"><header className="site-header"><Link className="brand" href="/"><span className="brand-mark">CSE</span><span>Les ateliers du CSE</span></Link><Link className="header-link" href="/ateliers/accident-travail">← Accident de travail</Link></header>
    <section className="embedded-intro"><div><p className="eyebrow">01 · Comprendre la méthode</p><h1>Arbre des causes</h1></div><div className="embedded-intro-copy"><p>Explorez le parcours interactif, puis passez à l’enquête pour mettre la méthode en pratique.</p><a href="https://view.genially.com/69b1d65ba2ed5d1823af8b1e" target="_blank" rel="noreferrer">Ouvrir le parcours dans un nouvel onglet ↗</a></div></section>
    <section className="genially-section" aria-label="Comprendre la méthode de l’arbre des causes"><iframe className="genially-frame" src="https://view.genially.com/69b1d65ba2ed5d1823af8b1e" title="Arbre des causes — comprendre la méthode" allow="autoplay; fullscreen" allowFullScreen /></section>
    <footer className="footer compact-footer"><Link href="/ateliers/accident-travail">← Les deux parcours</Link><Link className="button primary" href="/ateliers/enquete">Passer à l’enquête →</Link></footer></main>;
}
