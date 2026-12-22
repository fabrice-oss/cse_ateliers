'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function HomeLink() {
  return usePathname() === '/' ? null : <Link href="/">Accueil</Link>;
}
