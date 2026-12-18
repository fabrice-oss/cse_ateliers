import { equal, workshopToken } from './auth';
import { active } from './model';
import { read } from './store';
export async function current(token = '') {
  const [id, end] = token.split('.');
  if (!id || !(Number(end) > Date.now())) return null;
  const s = (await read()).sessions.find((x) => x.id === id);
  return s && active(s) && equal(token, workshopToken(s, Number(end)))
    ? s
    : null;
}
