import { sessionLabel } from '../lib/portal/session-label';
import Access from './access';
import { cookies } from 'next/headers';
import { read } from '../lib/portal/store';
import { auth } from '../lib/portal/auth';
import { active } from '../lib/portal/model';
export default async function Home() {
  const token = (await cookies()).get('tatwin-docs')?.value;
  const user = token ? auth(await read(), token, 'either') : null;
  if (!user) return <Access />;
  const resources = user === 'admin' || active(user);
  const workshops = user === 'admin' || active(user, undefined, true);

  return (
    <main className="clair" id="top">
      {user !== 'admin' && (
        <section className="welcomeSession">
          <p>Bienvenue dans votre espace de formation</p>
          <strong>{sessionLabel(user)}</strong>
        </section>
      )}
      {resources && (
        <a
          href="/ressources"
          className="panneau"
          style={!resources || !workshops ? { gridColumn: '1/-1' } : undefined}
        >
          <h1>Espace participants</h1>
          <p>Vos documents et votre calendrier CSE.</p>
          <span>Accéder aux ressources</span>
          <div className="objet dossier" aria-hidden>
            <i />
            <i />
            <i />
            <b />
          </div>
        </a>
      )}
      {workshops && (
        <a
          href="/ateliers"
          className="panneau"
          style={!resources || !workshops ? { gridColumn: '1/-1' } : undefined}
        >
          <h1>Espace ateliers</h1>
          <p>Des exercices pour pratiquer en équipe.</p>
          <span>Découvrir les ateliers</span>
          <div className="objet cartes" aria-hidden>
            <i />
            <i />
            <i>
              <svg
                viewBox="0 0 100 100"
                fill="none"
                stroke="white"
                strokeWidth="5"
              >
                {[0, 1, 2, 3].map((k) => (
                  <rect
                    key={k}
                    x={17 + (k % 2) * 38}
                    y={17 + Math.floor(k / 2) * 38}
                    width="27"
                    height="27"
                    rx="7"
                  />
                ))}
              </svg>
            </i>
          </div>
        </a>
      )}
    </main>
  );
}
