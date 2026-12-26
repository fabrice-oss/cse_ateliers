import 'server-only';
import { cookies } from 'next/headers';
import { auth } from '../portal/auth';
import { read } from '../portal/store';

export async function studioAdmin() {
  const token = (await cookies()).get('tatwin-docs')?.value;
  return !!token && auth(await read(), token, 'either') === 'admin';
}
export const privateHeaders = {
  'Cache-Control': 'private, no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
};
export const forbidden = () =>
  Response.json(
    { error: 'Accès réservé aux administrateurs.' },
    { status: 403, headers: privateHeaders },
  );
