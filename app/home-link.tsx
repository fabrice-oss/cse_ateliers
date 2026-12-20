'use client';

import { usePathname } from 'next/navigation';

export default function HomeLink() {
  return usePathname() === '/' ? null : <a href="/">Accueil</a>;
}
