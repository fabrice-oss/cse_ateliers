import 'server-only';
import { cookies } from 'next/headers';
import type { NextResponse } from 'next/server';
import { createTrainerToken, trainerLifetime, validTrainerToken } from './trainer-token';
const name = 'quiz_trainer_v1';
export async function trainerRemembered() {
  return validTrainerToken((await cookies()).get(name)?.value || '', process.env.QUIZ_HOST_KEY || '');
}
export function rememberTrainer(response: NextResponse, remember: boolean) {
  response.cookies.set(name, remember ? createTrainerToken(process.env.QUIZ_HOST_KEY!) : '', {
    httpOnly: true, secure: process.env.NODE_ENV === 'production' && process.env.QUIZ_ALLOW_LOCAL !== '1',
    sameSite: 'strict', path: '/api', maxAge: remember ? trainerLifetime : 0,
  });
  return response;
}
