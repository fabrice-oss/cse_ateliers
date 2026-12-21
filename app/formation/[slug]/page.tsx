import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { read } from '../../../lib/portal/store';
import { auth } from '../../../lib/portal/auth';
import Access from '../../access';
import Portal from '../../ressources/portal';
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const token = (await cookies()).get('tatwin-docs')?.value;
  const user = token ? auth(await read(), token, 'either') : null;
  if (user === 'admin') return <Portal slug={slug} />;
  if (user?.id === slug) redirect('/');
  return <Access slug={slug} />;
}
