import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { auth } from '../../../lib/portal/auth';
import { read } from '../../../lib/portal/store';
import Calendar from './calendar';
export default async function Page() {
  const token = (await cookies()).get('tatwin-docs')?.value;
  if (!token) redirect('/ressources');
  const user = auth(await read(), token);
  if (!user) redirect('/ressources');
  return <Calendar scope={user === 'admin' ? 'admin' : user.id} />;
}
