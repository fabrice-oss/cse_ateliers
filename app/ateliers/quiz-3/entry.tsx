'use client';
import { TrainerAccess } from '../components/trainer-access';
import Link from 'next/link';
import { errorMessage } from './client-errors';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
export default function Entry() {
  const router = useRouter();
  const [config, setConfig] = useState<{ ready: boolean; keyRequired: boolean; remembered: boolean; local: boolean } | null>(null);
  const [key, setKey] = useState('');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [previous, setPrevious] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/quiz-3/sessions', { signal: controller.signal, cache: 'no-store' }).then(r => { if (!r.ok) throw new Error(); return r.json(); }).then(setConfig).catch(e => { if (e.name !== 'AbortError') setError('Impossible de contacter le quiz. Rechargez la page pour réessayer.'); });
    const frame = requestAnimationFrame(() => {
      try { const code = localStorage.getItem('quiz3-host'); if (code && /^\d{6}$/.test(code)) setPrevious(code); } catch { /* Resuming also works via the current session URL. */ }
    });
    return () => { controller.abort(); cancelAnimationFrame(frame); };
  }, []);
  async function forget() {
    setBusy(true); setError('');
    try {
      const r = await fetch('/api/quiz-trainer', { method: 'DELETE', signal: AbortSignal.timeout(10000), headers: { 'Content-Type': 'application/json' }, body: '{}' });
      if (!r.ok) throw new Error('Impossible d’oublier cet appareil. Réessayez.');
      setConfig(c => c ? { ...c, remembered: false } : c); setKey('');
    } catch (e) { setError(errorMessage(e, 'Vérifiez votre connexion et réessayez.')); }
    finally { setBusy(false); }
  }
  async function create(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const r = await fetch('/api/quiz-3/sessions', { method: 'POST', signal: AbortSignal.timeout(10000), headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key, remember }) });
      const data = await r.json(); if (!r.ok) { if (r.status === 403) setConfig(c => c ? { ...c, remembered: false } : c); throw new Error(data.error); }
      try { localStorage.setItem('quiz3-host', data.code); } catch { /* Cookie remains available. */ }
      router.push(`/ateliers/quiz-3/animer/${data.code}`);
    } catch (e) { setError(errorMessage(e, 'La session n’a pas pu être créée. Vérifiez votre connexion et réessayez.')); setBusy(false); }
  }
  return <><section className="quiz-hero"><div><p className="eyebrow">Le CSE au quotidien · 20 secondes pour jouer</p><h1>Quiz 3</h1><p>Un écran partagé.<br />Une réponse sur chaque appareil.</p></div><div className="quiz-hero-meta"><strong>24</strong><span>questions pour faire le point</span><p>Réunions · Communication · PV<br />Local · Affichage · Budgets</p></div></section>
    <div className="quiz-entry"><section className="quiz-card"><p className="eyebrow">Vous participez</p><h2>À vous de jouer</h2><p>Scannez le QR code présenté par le formateur ou saisissez son code de session. Les questions apparaîtront automatiquement sur votre appareil.</p><Link className="button primary" href="/ateliers/quiz-3/rejoindre">Rejoindre une session →</Link><p className="quiz-small">Aucun compte, aucun nom. Une seule réponse par question, modifiable jusqu’à la fermeture des votes.</p></section>
    <section className="quiz-card"><p className="eyebrow">Vous animez</p><h2>Gardez le rythme</h2><p>Affichez le QR code et lancez une question : chacun dispose de 20 secondes. À zéro, les réponses se ferment et le corrigé apparaît automatiquement. Vous lancez la suite après les échanges.</p><form onSubmit={create}>{config?.keyRequired && <TrainerAccess remembered={config.remembered} keyValue={key} remember={remember} busy={busy} onKey={setKey} onRemember={setRemember} onForget={forget} />}<button className="button primary" disabled={!config?.ready || busy}>{busy ? 'Création…' : 'Créer une session'}</button></form>{previous && <p><Link href={`/ateliers/quiz-3/animer/${previous}`}>Reprendre ma dernière session ({previous})</Link></p>}{config && !config.ready && <p role="status" className="quiz-notice">Le mode collectif doit être configuré sur cet hébergement avant de créer une session.</p>}{config?.local && <p className="quiz-small">Aperçu local : les essais fonctionnent entre navigateurs sur cet ordinateur. L’accès à distance nécessite la publication du quiz.</p>}<p role="alert" className="quiz-error">{error}</p></section></div>
    <details className="quiz-context"><summary>Déroulement et contenu du quiz</summary><p>24 questions, quatre propositions et une seule bonne réponse. Chaque question reste ouverte 20 secondes, même si tout le monde a déjà répondu. Le compte à rebours est commun au groupe : rejoindre ou recharger la page ne le relance pas. À zéro, les votes sont fermés et la bonne réponse s’affiche avec son explication.</p><p>Réunions du CSE, ordre du jour, préparation, communication avec les salariés, procès-verbal, local, affichage et budgets de fonctionnement et des activités sociales et culturelles (ASC). Les exemples incluent les associations employeuses.</p><p>Cadre : CSE d’au moins 50 salariés, sauf précision contraire. Les corrigés citent les sources officielles et signalent les règles dépendant d’un accord. Un peu d’humour dans les situations, des repères sérieux dans les réponses.</p></details>
  </>;
}
