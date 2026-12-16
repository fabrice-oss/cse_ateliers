import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
export const trainerLifetime = 90 * 24 * 60 * 60;
function signature(value: string, key: string) {
  return createHmac('sha256', key).update(`quiz-trainer-v1:${value}`).digest('hex');
}
export function createTrainerToken(key: string, now = Date.now()) {
  const value = `${now + trainerLifetime * 1000}.${randomBytes(24).toString('hex')}`;
  return `${value}.${signature(value, key)}`;
}
export function validTrainerToken(token: string, key: string, now = Date.now()) {
  if (!key || !/^\d{13}\.[a-f0-9]{48}\.[a-f0-9]{64}$/.test(token)) return false;
  const [expires, nonce, mac] = token.split('.');
  if (Number(expires) <= now || Number(expires) > now + trainerLifetime * 1000) return false;
  return timingSafeEqual(Buffer.from(mac, 'hex'), Buffer.from(signature(`${expires}.${nonce}`, key), 'hex'));
}
