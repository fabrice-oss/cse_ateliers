import { interLabel, type Session } from './model';

export function sessionLabel(session: Session) {
  if (session.kind === 'inter')
    return interLabel(session.from).replace(' · ', ' – ');
  return session.company.trim() || session.title || 'Votre formation';
}
