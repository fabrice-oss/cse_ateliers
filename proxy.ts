import { NextRequest, NextResponse } from 'next/server';
import { availableWorkshops } from './lib/workshop-access';

export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname.replace(/\/$/, '');
  if (path.startsWith('/api/')) {
    return NextResponse.json({error: 'Activité verrouillée'}, {status: 403});
  }
  const accidentPath = availableWorkshops.has('/ateliers/accident-travail')
    && (path === '/ateliers/accident-travail/arbre-des-causes' || path === '/ateliers/enquete');
  const programmeVideo = path === '/ateliers/mon-cse-2027.mp4' && availableWorkshops.has('/ateliers/mon-cse-2027');
  if (programmeVideo || accidentPath || availableWorkshops.has(path) || path === '/ateliers/situations-de-travail.mp4'
    || path === '/ateliers/inspection-apres-vente.mp4'
    || path === '/ateliers/duerp-2027.mp4' || path.startsWith('/ateliers/chasse-aux-risques/')) {
    return NextResponse.next();
  }
  return NextResponse.redirect(new URL('/#ateliers', request.url));
}

export const config = {
  matcher: ['/ateliers/:path*', '/api/quiz-:id/:path*', '/api/expression/:path*'],
};
