import { availableWorkshops } from '../workshop-access';
import { auth } from './auth';
import { read } from './store';
export async function current(token = '') {
  if (!token) return null;
  const user = auth(await read(), token, 'workshops');
  return user === 'admin'
    ? { workshops: Array.from(availableWorkshops) }
    : user;
}
