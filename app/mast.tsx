import { sessionLabel } from '../lib/portal/session-label';
import HomeLink from './home-link';
import Image from 'next/image';
import { cookies } from 'next/headers';
import { auth } from '../lib/portal/auth';
import { read } from '../lib/portal/store';
import Logout from './logout';

export default async function Mast() {
  const token = (await cookies()).get('tatwin-docs')?.value;
  const user = token ? auth(await read(), token, 'either') : null;
  return (
    <header className="tatwinBar">
      <a href="/" aria-label="Les outils CSE — Accueil">
        <Image src="/tatwin.png" alt="" width={48} height={48} priority />
        <strong>Les outils CSE</strong>
      </a>
      {user && user !== 'admin' && (
        <span className="sessionName">{sessionLabel(user)}</span>
      )}
      <div>
        <HomeLink />
        {(!user || user === 'admin') && (
          <a href="/formateur">Administrateur</a>
        )}
        {user && <Logout />}
      </div>
    </header>
  );
}
