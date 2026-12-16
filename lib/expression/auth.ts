import 'server-only';
import { cookies } from 'next/headers';
import { trainerRemembered } from '@/lib/quiz-core/trainer-auth';
import { validTrainerToken } from '@/lib/quiz-core/trainer-token';
import { QuizError } from '@/lib/quiz-1/types';
export const authCookie='expression_trainer_v1';
export async function requireTrainer() {
  const key=process.env.QUIZ_HOST_KEY || '';
  if(!key) throw new QuizError(503,'L’accès formateur doit être configuré.');
  if(!await trainerRemembered() && !validTrainerToken((await cookies()).get(authCookie)?.value||'',key)) throw new QuizError(403,'Ouvrez votre espace avec la clé formateur habituelle.');
}
