import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { active, type Session, type State } from './model';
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
export function auth(state: State, token = '') {
  const [id, end] = token.split('.');
  const s = state.sessions.find((s) => s.id === id);
  if (
    !(Number(end) > Date.now()) ||
    !equal(token, sign(id, s?.code || '', Number(end)))
  )
    return null;
  return id === 'admin' ? 'admin' : s && active(s) ? s : null;
}

export function workshopCode(s: Session) {
  if (s.workshopCode) return s.workshopCode;
  return createHmac('sha256', password()!)
    .update('atelier-code:' + s.id)
    .digest('hex')
    .slice(0, 8)
    .toUpperCase();
}
export function workshopToken(s: Session, end = Date.now() + 8 * 3600000) {
  return sign(s.id, 'ateliers:' + workshopCode(s), end);
}
