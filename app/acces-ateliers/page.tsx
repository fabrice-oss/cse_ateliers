'use client';
import { useState } from 'react';
import Mast from '../mast';
import '../ressources/portal.css';
export default function Access() {
  const [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  return (
    <main id="top">
      <Mast back />
      <div className="portal">
        <section>
          <form
            className="gate"
            onSubmit={async (e) => {
              e.preventDefault();
              const code = new FormData(e.currentTarget).get('code');
              setBusy(true);
              setError('');
              try {
                const r = await fetch('/api/portail', {
                  method: 'POST',
                  headers: {
                    'X-Tatwin': '1',
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({ op: 'workshops', code }),
                });
                if (!r.ok) {
                  setError((await r.json()).error);
                  return;
                }
                const dest =
                  new URLSearchParams(location.search).get('retour') ||
                  '/ateliers';
                location.replace(
                  /^\/ateliers(?:[/?]|$)/.test(dest) ? dest : '/ateliers',
                );
              } catch {
                setError('Connexion impossible. Réessayez.');
              } finally {
                setBusy(false);
              }
            }}
          >
            <small>Accès réservé</small>
            <h1>Espace ateliers</h1>
            <label>
              Code ateliers transmis par votre formateur
              <input
                required
                name="code"
                type="password"
                autoComplete="off"
                maxLength={16}
              />
            </label>
            {error && <p role="alert">{error}</p>}
            <button disabled={busy} className="primary">
              {busy ? 'Vérification…' : 'Accéder aux ateliers →'}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
