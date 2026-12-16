import type { Metadata } from 'next';
import Link from 'next/link';
import '../quiz-1/quiz.css';
import './timer.css';
export const metadata: Metadata = { title: 'Quiz 5 — Les ateliers du CSE', description: '15 questions sur les harcèlements moral et sexuel, 30 secondes par question et correction automatique. Rejoignez la session de votre formateur sur votre appareil.', openGraph: { title: 'Quiz 5', images: [] }, twitter: { title: 'Quiz 5', images: [] }, robots: { index: false, follow: false } };
export default function QuizLayout({ children }: { children: React.ReactNode }) {
  return <main className="quiz-page"><header className="site-header"><Link className="brand" href="/"><span className="brand-mark">CSE</span><span>Les ateliers du CSE</span></Link><Link className="header-link" href="/ateliers/quiz-5">Quiz 5</Link></header>{children}<footer className="quiz-footer"><p>Prévenir les harcèlements · CSE et référents · Sources officielles</p><p>Sans nom ni classement. Les réponses sont partagées avec le formateur sous forme de résultats collectifs. Une session reste accessible 24 h ; le formateur peut la supprimer avant ce délai.</p></footer></main>;
}
