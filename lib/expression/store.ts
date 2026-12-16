import 'server-only';
import { randomBytes, randomUUID } from 'node:crypto';
import { documentStore } from '@/lib/quiz-1/store';
import { QuizError } from '@/lib/quiz-1/types';
import { courses } from './content';
import type { Participant, PathId, Answers } from './types';
type Board = {code:string; kind:'expression-v1'; expiresAt:number; participants:Participant[]};
const code = 'expression:v1';
export function newParticipant(path:PathId, name:string): Participant {
  return {id:randomUUID(),token:randomBytes(32).toString('hex'),path,name,answers:{},revision:0,generation:0,submittedAt:null,updatedAt:null};
}
export async function readBoard(create = false) {
  const db = await documentStore<Board>();
  let row = await db.get(code);
  if (!row && create) {
    await db.insert({code,kind:'expression-v1',expiresAt:Date.now()+180*86400000,participants:[newParticipant('bimer-services','Participant BIMer'),newParticipant('meda-manufacturing','Participant MEDA')]});
    row = await db.get(code);
  }
  if (!row || row.data.kind !== 'expression-v1' || row.data.expiresAt <= Date.now()) throw new QuizError(404,'Cet atelier n’est pas ouvert ou a expiré. Contactez le formateur.');
  return row;
}
export async function changeBoard(change:(board:Board)=>void) {
  const db = await documentStore<Board>();
  for(let i=0;i<30;i++) {
    const row = await readBoard(); change(row.data);
    if(await db.replace(code,row.revision,row.data)) return row.data;
    await new Promise(resolve=>setTimeout(resolve,10+i*3));
  }
  throw new QuizError(409,'Plusieurs modifications simultanées. Réessayez.');
}
export function participant(board:Board, token:string) {
  if(!/^[a-f0-9]{64}$/.test(token)) throw new QuizError(403,'Scannez votre QR code individuel pour ouvrir votre parcours.');
  const p=board.participants.find(p=>p.token===token);
  if(!p) throw new QuizError(403,'Ce lien individuel n’est plus valide. Demandez votre QR code au formateur.');
  return p;
}
export function answersOf(value:unknown,path:PathId): Answers {
  if(!value || typeof value!=='object' || Array.isArray(value)) throw new QuizError(400,'Réponses invalides.');
  const valid = new Set(courses[path].exercises.flatMap(e=>e.fields.map(f=>`${e.id}.${f.id}`)));
  const entries=Object.entries(value);
  if(entries.some(([k,v])=>!valid.has(k)||typeof v!=='string'||v.length>4000)) throw new QuizError(400,'Champ inconnu ou réponse trop longue (4 000 caractères maximum).');
  return Object.fromEntries(entries) as Answers;
}
export function publicView(p:Participant,expiresAt:number) {
  const {token: _token,...view}=p; void _token;
  return {...view,course:courses[p.path],expiresAt};
}
