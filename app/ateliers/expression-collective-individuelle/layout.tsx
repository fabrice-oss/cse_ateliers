import Link from 'next/link';
import type { Metadata } from 'next';
import '../quiz-1/quiz.css';
import './expression.css';
export const metadata:Metadata={title:'Expression collective/individuelle — Les ateliers du CSE',referrer:'no-referrer',robots:{index:false,follow:false}};
export default function Layout({children}:{children:React.ReactNode}) {return <div className="quiz-page expression-page"><header className="site-header"><Link className="brand" href="/"><span className="brand-mark">CSE</span><span>Les ateliers du CSE</span></Link><Link className="header-link" href="/ateliers/expression-collective-individuelle">L’atelier</Link></header>{children}</div>;}
