import { redirect } from 'next/navigation';
import { studioAdmin } from '@/lib/studio/access';
import { catalog } from '@/lib/studio/catalog.mjs';
import Gallery from './gallery';
export const metadata = { title: 'TATWIN Studio · Les outils CSE' };
export default async function Studio() {
  if (!(await studioAdmin())) redirect('/formateur');
  return (
    <Gallery
      initial={await catalog()}
      local={process.env.NODE_ENV === 'development'}
    />
  );
}
