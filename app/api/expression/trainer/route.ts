import QRCode from 'qrcode';
import { authCookie, requireTrainer } from '@/lib/expression/auth';
import { courses } from '@/lib/expression/content';
import { corrections } from '@/lib/expression/corrections';
import { changeBoard, newParticipant, readBoard } from '@/lib/expression/store';
import { secretMatches } from '@/lib/quiz-1/engine';
import { bodyOf, json, failure, rateLimit, originOf } from '@/lib/quiz-1/http';
import { QuizError } from '@/lib/quiz-1/types';
import { rememberTrainer, trainerRemembered } from '@/lib/quiz-core/trainer-auth';
import { createTrainerToken } from '@/lib/quiz-core/trainer-token';
export const runtime='nodejs';
export const dynamic='force-dynamic';
async function view(request:Request) {
  const {data}=await readBoard(true);
  const participants=await Promise.all(data.participants.map(async p=>{
    const url=`${originOf(request)}/ateliers/expression-collective-individuelle/participer#${p.token}`;
    return {...p,url,qr:await QRCode.toDataURL(url,{width:360,margin:3,errorCorrectionLevel:'M'})};
  }));
  return {participants,courses:Object.values(courses),corrections,expiresAt:data.expiresAt};
}
export async function GET(request:Request) {
  try{await requireTrainer();return json(await view(request));}catch(error){return failure(error);}
}
export async function POST(request:Request) {
  try {
    const body=await bodyOf(request);
    if(body.action==='login') {
      await rateLimit(request,'create');
      const key=process.env.QUIZ_HOST_KEY;
      if(!key) throw new QuizError(503,'L’accès formateur doit être configuré.');
      if(!await trainerRemembered()&&!secretMatches(String(body.key||''),key)) throw new QuizError(403,'La clé formateur est incorrecte.');
      const response=json(await view(request));
      response.cookies.set(authCookie,createTrainerToken(key),{httpOnly:true,sameSite:'strict',secure:process.env.NODE_ENV==='production'&&process.env.QUIZ_ALLOW_LOCAL!=='1',path:'/api/expression'});
      if(body.remember===true) rememberTrainer(response,true);
      return response;
    }
    await requireTrainer();
    if(body.action==='logout') {
      const response=rememberTrainer(json({ok:true}),false);
      response.cookies.set(authCookie,'',{path:'/api/expression',maxAge:0});return response;
    }
    await changeBoard(board=>{
      if(body.action==='add') {
        if(body.path!=='bimer-services'&&body.path!=='meda-manufacturing') throw new QuizError(400,'Choisissez un parcours.');
        if(board.participants.length>=40) throw new QuizError(400,'40 participants maximum. Supprimez les anciens parcours pour en ajouter.');
        const name=String(body.name||'').trim();
        if(!name||name.length>60) throw new QuizError(400,'Indiquez un prénom ou un pseudonyme (60 caractères maximum).');
        board.participants.push(newParticipant(body.path,name));return;
      }
      const p=board.participants.find(p=>p.id===body.id);
      if(!p) throw new QuizError(404,'Participant introuvable.');
      if(body.action==='reset') {p.answers={};p.submittedAt=null;p.updatedAt=null;p.revision++;p.generation++;}
      else if(body.action==='reopen') {p.submittedAt=null;p.revision++;}
      else if(body.action==='delete') board.participants=board.participants.filter(x=>x.id!==p.id);
      else throw new QuizError(400,'Action inconnue.');
    });
    return json(await view(request));
  }catch(error){return failure(error);}
}
