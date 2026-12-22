'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { Suspense, useLayoutEffect, useRef } from 'react';
import styles from './progress.module.css';

function NavigationEvents() {
  const pathname = usePathname();
  const search = useSearchParams();
  const committed = useRef('');

  useLayoutEffect(() => {
    committed.current = location.pathname + location.search;
    document.body.removeAttribute('data-navigating');
  }, [pathname, search]);

  useLayoutEffect(() => {
    const stop = () => document.body.removeAttribute('data-navigating');
    const start = () => document.body.setAttribute('data-navigating', '');
    const navigate = (event: Event) => {
      const url = new URL((event as CustomEvent<string>).detail, location.href);
      if (url.pathname + url.search === committed.current) stop();
      else start();
    };
    window.addEventListener('cse:navigation', navigate);
    window.addEventListener('beforeunload', start);
    window.addEventListener('pageshow', stop);
    return () => {
      window.removeEventListener('cse:navigation', navigate);
      window.removeEventListener('beforeunload', start);
      window.removeEventListener('pageshow', stop);
      stop();
    };
  }, []);

  return null;
}

export default function PageTransitionLoader() {
  return (
    <>
      <div className={styles.bar} role="progressbar" aria-label="Chargement en cours" />
      <Suspense fallback={null}><NavigationEvents /></Suspense>
    </>
  );
}
