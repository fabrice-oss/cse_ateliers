import { availableWorkshops } from '../workshop-access';
import { auth, equal, workshopToken } from './auth';
import { active } from './model';
import { read } from './store';
export async function current(token = '', docs = '') {
  const state = docs.startsWith('admin.') ? await read() : null;
  if (state && auth(state, docs) === 'admin')
    return { workshops: Array.from(availableWorkshops) };
  const [id, end] = token.split('.');
  if (!id || !(Number(end) > Date.now())) return null;
  const s = (state ?? (await read())).sessions.find((x) => x.id === id);
  return s &&
    active(s, undefined, true) &&
    equal(token, workshopToken(s, Number(end)))
    ? s
    : null;
}
