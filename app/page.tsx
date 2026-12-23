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
      {user === 'admin' && (
        <a
          href="/studio"
          className="panneau studioCard"
          target="_blank"
          rel="noopener noreferrer"
        >
          <h1>TATWIN Studio</h1>
          <p>Créez et montez vos propres animations pédagogiques CSE-SSCT.</p>
          <span>Ouvrir la BD animée <b aria-hidden="true">↗</b></span>
          <div className="objet studioIcon" aria-hidden="true">
            <svg viewBox="0 0 160 126" fill="none">
              <defs>
                <linearGradient id="studioTint" x2=".4" y2="1">
                  <stop stopColor="#ff996d" />
                  <stop offset="1" stopColor="#ed385f" />
                </linearGradient>
              </defs>
              <rect x="23" y="38" width="114" height="80" rx="16" fill="#bb2753" />
              <rect x="23" y="34" width="114" height="80" rx="16" fill="url(#studioTint)" />
              <path d="M23 39q0-5 5-5h104q5 0 5 5v14H23Z" fill="#28324b" />
              <path d="M39 34h13l12 19H51Zm33 0h13l12 19H84Zm33 0h13l12 19h-13Z" fill="white" />
              <g className="studioClap">
                <rect x="23" y="14" width="114" height="18" rx="5" fill="#28324b" />
                <path d="M39 32h13l12-18H51Zm33 0h13l12-18H84Zm33 0h13l12-18h-13Z" fill="white" />
              </g>
              <path d="M70 68q0-5 5-2l23 14q5 3 0 6L75 100q-5 3-5-2Z" fill="white" />
            </svg>
          </div>
        </a>
      )}
    </main>
  );
}
