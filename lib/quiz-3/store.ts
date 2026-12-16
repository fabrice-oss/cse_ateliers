import { readSession as read, mutateSession as mutate } from '../quiz-1/store';
import { expire } from './engine';
import type { Session } from './types';
export { store, storageConfigured } from '../quiz-1/store';
export async function readSession(code: string) {
  const row = await read(code, 'quiz-3');
  if (expire(row.data)) return mutate(code, session => { expire(session); }, 'quiz-3');
  return row;
}
export const mutateSession = (code: string, change: (s: Session) => void) => mutate(code, session => { expire(session); change(session); }, 'quiz-3');
