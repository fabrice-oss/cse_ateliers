import Link from 'next/link';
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
    <main className={user === 'admin' ? 'clair adminHome' : 'clair'} id="top">
      {user !== 'admin' && (
        <section className="welcomeSession">
          <p>Bienvenue dans votre espace de formation</p>
          <strong>{sessionLabel(user)}</strong>
        </section>
      )}
      {resources && (
        <Link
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
        </Link>
      )}
      {workshops && (
        <Link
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
        </Link>
      )}
      {user === 'admin' && (
        <Link href="/formateur" className="panneau">
          <h1>Espace administrateur</h1>
          <p>Vos sessions, documents et accès.</p>
          <span>Gérer les sessions</span>
          <div className="objet adminIcon" aria-hidden>
            <svg viewBox="0 0 160 126" fill="none">
              <rect x="24" y="10" width="112" height="102" rx="24" fill="#098476" transform="rotate(-7 80 61)" />
              <rect x="25" y="12" width="114" height="102" rx="24" fill="url(#adminTint)" />
              <defs><linearGradient id="adminTint" x2="0.4" y2="1"><stop stopColor="#63e6c6"/><stop offset="1" stopColor="#008a81"/></linearGradient></defs>
              <g stroke="white" strokeWidth="5" strokeLinecap="round">
                <path d="M51 42h62M51 63h62M51 84h62"/>
                <g fill="#15aa98"><circle cx="71" cy="42" r="7"/><circle cx="96" cy="63" r="7"/><circle cx="65" cy="84" r="7"/></g>
              </g>
            </svg>
          </div>
        </Link>
      )}
    </main>
  );
}
