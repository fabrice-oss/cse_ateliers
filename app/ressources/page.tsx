import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { read } from '../../lib/portal/store';
import { auth } from '../../lib/portal/auth';
import { active } from '../../lib/portal/model';
import Access from '../access';
import Portal from './portal';
export default async function Page() {
  const token = (await cookies()).get('tatwin-docs')?.value;
  const user = token ? auth(await read(), token, 'either') : null;
  if (!user) return <Access />;
  if (user !== 'admin' && !active(user)) redirect('/');
  return <Portal />;
}
