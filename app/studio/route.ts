import { NextRequest, NextResponse } from 'next/server';
import { auth } from '../../lib/portal/auth';
import { read } from '../../lib/portal/store';

const studio = 'https://tatwin-studio-animations.fabrice-avrila.chatgpt.site/bd.html';

export async function GET(request: NextRequest) {
  const token = request.cookies.get('tatwin-docs')?.value;
  const headers = {
    'Cache-Control': 'private, no-store',
    'Referrer-Policy': 'no-referrer',
  };
  if (!token || auth(await read(), token, 'either') !== 'admin') {
    return new NextResponse('Accès réservé aux administrateurs.', {
      status: 403,
      headers,
    });
  }
  return NextResponse.redirect(studio, { status: 307, headers });
}
