import Mast from './mast';
import SiteFooter from './site-footer';
import type { Metadata } from 'next';
import './globals.css';
import './lumiere.css';
import PageTransitionLoader from './page-transition-loader';

export const metadata: Metadata = {
  applicationName: 'Tatwin',
  manifest: '/manifest.webmanifest?v=2',
  appleWebApp: { capable: true, title: 'Tatwin' },
  icons: {
    icon: [16, 32, 48].map(size => ({
      url: '/tatwin-' + size + '.png?v=3', sizes: size + 'x' + size, type: 'image/png',
    })),
    shortcut: '/favicon.ico?v=3',
    apple: { url: '/apple-touch-icon.png?v=2', sizes: '180x180', type: 'image/png' },
  },
  title: 'Les outils CSE | Tatwin',
  description: 'Des ateliers pédagogiques en ligne pour analyser des situations de travail et accompagner les élus du CSE.',
  openGraph: { title: 'Les outils CSE | Tatwin', description: 'Des cas pratiques et des activités interactives pour les élus du CSE.', type: 'website', images: [{ url: '/og.png', width: 1760, height: 920, alt: 'Les ateliers du CSE — Construire un avis clair et argumenté' }] },
  twitter: { card: 'summary_large_image', title: 'Les outils CSE | Tatwin', description: 'Des cas pratiques et des activités interactives pour les élus du CSE.', images: ['/og.png'] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body><PageTransitionLoader /><Mast />{children}<SiteFooter /></body></html>;
}
