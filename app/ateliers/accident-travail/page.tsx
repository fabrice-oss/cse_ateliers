import Link from 'next/link';
import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'Accident de travail — Les ateliers du CSE', description: 'Comprendre l’arbre des causes puis conduire une enquête en huit étapes.' };
export default function AccidentWorkshop() {
  return <main><header className="site-header"><Link className="brand" href="/"><span className="brand-mark">CSE</span><span>Les ateliers du CSE</span></Link><Link className="header-link" href="/">Tous les ateliers</Link></header>
    <section className="home-hero compact-hero"><div><p className="eyebrow">Atelier 07 · Prévention</p><h1>Accident de travail</h1></div><p className="home-intro">Comprenez la méthode de l’arbre des causes, puis menez votre enquête à partir des faits.</p></section>
    <section className="workshop-library" aria-label="Les deux parcours"><div className="workshop-cards two-cards">
      <Link className="workshop-card blue" href="/ateliers/accident-travail/arbre-des-causes"><div className="workshop-card-top"><span className="workshop-number">01</span><span className="workshop-type">Comprendre la méthode</span></div><div className="workshop-card-body"><h2>Arbre des causes</h2><p>Découvrez la méthode grâce au parcours interactif avant de construire votre propre arbre.</p></div><div className="workshop-card-footer"><span>Explorer la méthode · Genially</span><strong aria-hidden="true">→</strong></div></Link>
      <Link className="workshop-card investigation" href="/ateliers/enquete"><div className="workshop-card-top"><span className="workshop-number">02</span><span className="workshop-type">Mettre en pratique</span></div><div className="workshop-card-body"><h2>Enquête</h2><p>Recueillez les faits, analysez les circonstances et construisez l’arbre des causes. La vidéo vous accompagne pendant les huit étapes.</p></div><div className="workshop-card-footer"><span>8 étapes · Vidéo · Rapport PowerPoint</span><strong aria-hidden="true">→</strong></div></Link>
    </div></section><footer className="footer"><p>Rechercher les causes pour prévenir de nouveaux accidents.</p><Link href="/">Retour aux ateliers ↑</Link></footer></main>;
}
