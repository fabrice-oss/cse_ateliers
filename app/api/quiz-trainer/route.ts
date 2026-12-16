import { bodyOf, failure, json } from '@/lib/quiz-1/http';
import { rememberTrainer } from '@/lib/quiz-core/trainer-auth';
export const runtime = 'nodejs';
export async function DELETE(request: Request) {
  try { await bodyOf(request); return rememberTrainer(json({ forgotten: true }), false); }
  catch (error) { return failure(error); }
}
