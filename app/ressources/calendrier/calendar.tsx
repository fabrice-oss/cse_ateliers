'use client';
import { useState, useEffect } from 'react';
import Programme from '../../ateliers/mon-cse-2027/programme-ui';
export default function Calendar({ scope }: { scope: string }) {
  const [year, select] = useState(Math.max(2027, new Date().getFullYear()));
  useEffect(() => {
    async function check() {
      try {
        const r = await fetch(
          '/api/portail' + (scope === 'admin' ? '?admin' : '?session=' + scope),
          { cache: 'no-store' },
        );
        if (r.status === 401) location.replace('/ressources');
      } catch {}
    }
    const timer = setInterval(check, 60000);
    window.addEventListener('pageshow', check);
    return () => {
      clearInterval(timer);
      window.removeEventListener('pageshow', check);
    };
  }, [scope]);
  return <Programme key={year} scope={scope} year={year} selectYear={select} />;
}
