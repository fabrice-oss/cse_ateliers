'use client';
import { useState } from 'react';

export default function Logout() {
  const [pending, setPending] = useState(false);
  async function logout() {
    setPending(true);
    try {
      const result = await fetch('/api/portail', {
        method: 'POST',
        headers: { 'X-Tatwin': '1', 'Content-Type': 'application/json' },
        body: JSON.stringify({ op: 'logout' }),
      });
      if (!result.ok) throw Error();
      window.location.replace('/');
    } catch {
      setPending(false);
      window.alert('Déconnexion impossible. Veuillez réessayer.');
    }
  }
  return (
    <button disabled={pending} onClick={logout}>
      Déconnexion
    </button>
  );
}
