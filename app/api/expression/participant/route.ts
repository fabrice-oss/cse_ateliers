import { courses } from '@/lib/expression/content';
import { answersOf,changeBoard,participant,publicView,readBoard } from '@/lib/expression/store';
import { bodyOf,json,failure,rateLimit } from '@/lib/quiz-1/http';
import { QuizError } from '@/lib/quiz-1/types';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const token=(request:Request)=>request.headers.get('authorization')?.replace(/^Bearer /,'')||'';
export async function GET(request:Request) {
  try {const {data}=await readBoard();return json(publicView(participant(data,token(request)),data.expiresAt));}
  catch(error){return failure(error);}
}
export async function POST(request:Request) {
  try {
    const body=await bodyOf(request,180000);
    await rateLimit(request,'join');
    const data=await changeBoard(board=>{
      const p=participant(board,token(request));
      if(p.revision!==body.revision || p.generation!==body.generation) throw new QuizError(409,'Le parcours a changé sur un autre appareil ou a été réinitialisé. Rechargez les réponses du serveur avant de continuer.');
      if(p.submittedAt) throw new QuizError(409,'Votre recherche est déjà validée. Le formateur peut la rouvrir.');
      if(body.action!=='save'&&body.action!=='submit') throw new QuizError(400,'Action inconnue.');
      const answers=answersOf(body.answers,p.path);
      const name=String(body.name||'').trim();
      if(!name||name.length>60) throw new QuizError(400,'Indiquez votre prénom ou pseudonyme (60 caractères maximum).');
      if(body.action==='submit' && courses[p.path].exercises.some(e=>e.fields.some(f=>!answers[`${e.id}.${f.id}`]?.trim()))) throw new QuizError(400,'Complétez les champs de vos deux exercices avant la validation finale.');
      p.answers=answers;p.name=name;p.updatedAt=Date.now();p.revision++;
      if(body.action==='submit') p.submittedAt=Date.now();
    });
    return json(publicView(participant(data,token(request)),data.expiresAt));
  }catch(error){return failure(error);}
}
