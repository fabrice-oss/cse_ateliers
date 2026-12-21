import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { current } from '../../../lib/portal/current';
import { ecoPath } from '../../../lib/workshop-access';
import Study from './study';
export default async function Page() {
  const jar = await cookies();
  const session = await current(
    jar.get('tatwin-ateliers')?.value,
    jar.get('tatwin-docs')?.value,
  );
  if (!session?.workshops.includes(ecoPath)) redirect('/ateliers');
  return (
    <Study
      scope={'id' in session ? session.id : 'admin'}
      guided={'id' in session ? !!session.guidedEco : true}
    />
  );
}
