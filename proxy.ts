import { current } from './lib/portal/current';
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
  if (path === '/acces-ateliers') {
    const admin = await current('', request.cookies.get('tatwin-docs')?.value);
    return admin ? redirect('/ateliers') : NextResponse.next();
  }
  if (!catalog && !availableWorkshops.has(owner)) return redirect('/ateliers');
  const session = await current(
    request.cookies.get('tatwin-ateliers')?.value,
    request.cookies.get('tatwin-docs')?.value,
  );
  if (!session) {
    if (media) return new NextResponse(null, { status: 401 });
    return redirect(
      '/acces-ateliers?retour=' +
        encodeURIComponent(path + request.nextUrl.search),
    );
  }
  if (!catalog && !session.workshops.includes(owner))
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
