import 'server-only';
import { createHmac, timingSafeEqual, pbkdf2, randomBytes } from 'node:crypto';
import { active, type State } from './model';
export const password = () =>
  process.env.DOCS_ADMIN_PASSWORD ||
  (process.env.NODE_ENV !== 'production'
    ? process.env.QUIZ_HOST_KEY
    : undefined);
export function equal(a: string, b: string) {
  const x = Buffer.from(a),
    y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
export function sign(
  id: string,
  code: string,
  expires = Date.now() + 8 * 3600000,
) {
  const key = password();
  if (!key || key.length < 12) throw Error();
  const payload = id + '.' + expires;
  return (
    payload +
    '.' +
    createHmac('sha256', key)
      .update('documents:' + payload + ':' + code)
      .digest('hex')
  );
}
export function auth(
  state: State,
  token = '',
  access: 'resources' | 'workshops' | 'either' = 'resources',
) {
  const [id, end] = token.split('.');
  const s = state.sessions.find((s) => s.id === id);
  if (
    !(Number(end) > Date.now()) ||
    !equal(
      token,
      sign(
        id,
        id === 'admin' ? state.admin_hash || '' : s?.code || '',
        Number(end),
      ),
    )
  )
    return null;
  if (id === 'admin') return 'admin';
  if (!s) return null;
  const resources = access !== 'workshops' && active(s);
  const workshops = access !== 'resources' && active(s, undefined, true);
  return resources || workshops ? s : null;
}

import { promisify } from 'node:util';
const derive = promisify(pbkdf2);
export async function hashPassword(
  input: string,
  salt = randomBytes(16).toString('hex'),
) {
  const result = await derive(input, salt, 600000, 32, 'sha256');
  return salt + ':' + result.toString('hex');
}
export async function verifyPassword(state: State, input: unknown) {
  if (typeof input !== 'string' || !input || input.length > 128) return false;
  if (!state.admin_hash) return !!password() && equal(input, password()!);
  return equal(
    await hashPassword(input, state.admin_hash.split(':')[0]),
    state.admin_hash,
  );
}
