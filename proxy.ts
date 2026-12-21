import { auth } from './lib/portal/auth';
import { active } from './lib/portal/model';
import { read } from './lib/portal/store';
import { NextRequest, NextResponse } from 'next/server';
import { availableWorkshops } from './lib/workshop-access';
export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname.replace(/\/$/, '');
  if (path.startsWith('/api/'))
    return NextResponse.json(
      { error: 'Activité verrouillée' },
      { status: 403 },
    );
  const media =
    path.endsWith('.mp4') || path.startsWith('/ateliers/chasse-aux-risques/');
  const owner =
    path === '/ateliers/enquete' ||
    path === '/ateliers/accident-travail/arbre-des-causes'
      ? '/ateliers/accident-travail'
      : path.startsWith('/ateliers/chasse-aux-risques/')
        ? '/ateliers/chasse-aux-risques'
        : path.replace(/\.mp4$/, '');
  const catalog = path === '/ateliers';
  const redirect = (to: string) => {
    const r = NextResponse.redirect(new URL(to, request.url));
    r.headers.set('Cache-Control', 'private, no-store');
    return r;
  };
  const token = request.cookies.get('tatwin-docs')?.value;
  const session = token ? auth(await read(), token, 'either') : null;
  if (path === '/acces-ateliers') {
    if (!session) return NextResponse.next();
    return redirect(
      session === 'admin' || active(session, undefined, true)
        ? '/ateliers'
        : '/',
    );
  }
  if (!catalog && !availableWorkshops.has(owner)) return redirect('/ateliers');
  if (!session) {
    if (media) return new NextResponse(null, { status: 401 });
    return redirect(
      '/acces-ateliers?retour=' +
        encodeURIComponent(path + request.nextUrl.search),
    );
  }
  if (session !== 'admin' && !active(session, undefined, true))
    return media ? new NextResponse(null, { status: 403 }) : redirect('/');
  if (!catalog && session !== 'admin' && !session.workshops.includes(owner))
    return media
      ? new NextResponse(null, { status: 403 })
      : redirect('/ateliers');
  const response = NextResponse.next();
  response.headers.set('Cache-Control', 'private, no-store');
  return response;
}
export const config = {
  matcher: [
    '/acces-ateliers',
    '/ateliers/:path*',
    '/api/quiz-:id/:path*',
    '/api/expression/:path*',
  ],
};
