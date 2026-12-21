'use client';
import { useState } from 'react';
import './ressources/portal.css';
export default function Access({
  slug = '',
  workshops = false,
}: {
  slug?: string;
  workshops?: boolean;
}) {
  const [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  return (
    <main id="top">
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
                  body: JSON.stringify({ op: 'login', id: slug, code }),
                });
                if (!r.ok) {
                  setError((await r.json()).error);
                  return;
                }
                const { workshopAccess } = await r.json();
                const dest =
                  new URLSearchParams(location.search).get('retour') || '/';
                location.replace(
                  workshops &&
                    workshopAccess &&
                    /^\/ateliers(?:[/?]|$)/.test(dest)
                    ? dest
                    : '/',
                );
              } catch {
                setError('Connexion impossible. Réessayez.');
              } finally {
                setBusy(false);
              }
            }}
          >
            <small>Accès participant</small>
            <h1>Accéder à ma formation</h1>
            <label>
              Code de session transmis par votre formateur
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
              {busy ? 'Vérification…' : 'Continuer →'}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
