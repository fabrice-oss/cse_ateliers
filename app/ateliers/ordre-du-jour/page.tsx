import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { current } from '../../../lib/portal/current';
import dossier from './dossier.json';
import Study from './study';

export default async function Page() {
  const jar = await cookies();
  const session = await current(
    jar.get('tatwin-ateliers')?.value,
    jar.get('tatwin-docs')?.value,
  );
  if (!session?.workshops.includes('/ateliers/ordre-du-jour'))
    redirect('/ateliers');
  return (
    <Study dossier={dossier} scope={'id' in session ? session.id : 'admin'} />
  );
}
