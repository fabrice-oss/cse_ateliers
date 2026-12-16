'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import type { ParticipantView, Answers } from '@/lib/expression/types';
import {api,ApiError,message} from '../client-api';
export default function ParticipantPage(){
  const [view,setView]=useState<ParticipantView|null>(null);
  const [recovery,setRecovery]=useState<{name:string;answers:Answers}|null>(null);
  const [error,setError]=useState('');const [status,setStatus]=useState('Chargement de votre parcours…');
  const [step,setStep]=useState(0);const [review,setReview]=useState(false);const [submitting,setSubmitting]=useState(false);
  const current=useRef<ParticipantView|null>(null);const token=useRef('');const dirty=useRef(false);const locked=useRef(false);const inFlight=useRef<Promise<boolean>|null>(null);
  const cacheKey=()=>`expression-draft:${token.current}`;
  const update=useCallback((p:ParticipantView)=>{current.current=p;setView(p);},[]);
  const cache=useCallback((p:ParticipantView)=>{try{localStorage.setItem(cacheKey(),JSON.stringify({name:p.name,answers:p.answers,revision:p.revision,generation:p.generation}));}catch{ /* Server autosave remains available when local storage is disabled. */ }},[]);
  const load=useCallback(async(discard=false)=>{
    try{
      const p=await api<ParticipantView>('participant',undefined,token.current);
      let draft=null;try{draft=JSON.parse(localStorage.getItem(cacheKey())||'null');}catch{}
      dirty.current=false;locked.current=false;setRecovery(null);setError('');
      if(!discard&&!p.submittedAt&&draft&&draft.generation===p.generation&&draft.revision===p.revision){p.answers=draft.answers;p.name=draft.name;dirty.current=true;setStatus('Brouillon retrouvé, synchronisation en cours…');}
      else if(!discard&&!p.submittedAt&&draft&&draft.generation===p.generation&&draft.answers&&typeof draft.answers==='object'){setRecovery({name:draft.name,answers:draft.answers});setStatus('Les réponses du serveur sont affichées. Un autre brouillon est disponible.');}
      else{try{localStorage.removeItem(cacheKey());}catch{}setStatus(p.submittedAt?'Recherche validée et transmise.':'Toutes les réponses sont sauvegardées.');}
      update(p);
    }catch(e){setError(message(e));setStatus('Parcours indisponible.');}
  },[update]);
  const save=useCallback(async(final=false):Promise<boolean>=>{
    if(inFlight.current){const ok=await inFlight.current;if(!ok)return false;}
    const p=current.current;if(!p||p.submittedAt||locked.current)return false;
    if(!dirty.current&&!final)return true;
    const task=(async()=>{
      try{
        setStatus(final?'Validation en cours…':'Sauvegarde en cours…');
        const response=await api<ParticipantView>('participant',{action:final?'submit':'save',name:p.name,answers:p.answers,revision:p.revision,generation:p.generation},token.current);
        const latest=current.current!;
        const changed=latest.name!==p.name||JSON.stringify(latest.answers)!==JSON.stringify(p.answers);
        const next=changed&&!final?{...response,name:latest.name,answers:latest.answers}:response;
        dirty.current=changed&&!final;update(next);cache(next);setError('');
        setStatus(final?'Recherche validée et transmise au formateur.':dirty.current?'Modifications en attente…':'Toutes les réponses sont sauvegardées.');
        if(final){try{localStorage.removeItem(cacheKey());}catch{}}
        return true;
      }catch(e){
        if(e instanceof ApiError&&e.status===409)locked.current=true;
        setError(message(e));setStatus('Brouillon conservé sur cet appareil. Sauvegarde serveur à réessayer.');return false;
      }finally{inFlight.current=null;}
    })();inFlight.current=task;return task;
  },[update,cache]);
  useEffect(()=>{
    token.current=window.location.hash.slice(1);
    if(!/^[a-f0-9]{64}$/.test(token.current)){setError('Scannez le QR code individuel donné par votre formateur.');setStatus('Lien individuel nécessaire.');return;}
    void load();
    const timer=setInterval(()=>{if(dirty.current&&!inFlight.current&&!locked.current)void save();},1500);
    const leave=(e:BeforeUnloadEvent)=>{if(dirty.current){e.preventDefault();e.returnValue='';}};
    window.addEventListener('beforeunload',leave);
    return()=>{clearInterval(timer);window.removeEventListener('beforeunload',leave);};
  },[load,save]);
  function edit(field:string,value:string){const p=current.current;if(!p||p.submittedAt||submitting||locked.current)return;const next=field==='name'?{...p,name:value}:{...p,answers:{...p.answers,[field]:value}};dirty.current=true;update(next);cache(next);setStatus('Modifications en attente…');}
  async function submit(){setSubmitting(true);if(await save(true))setReview(false);setSubmitting(false);}
  return <main><div className="expression-status" role="status">{status}</div><div className="expression-wrap expression-participant"><p className="eyebrow">Formation CSE–SSCT · Enquête juridique</p><h1>Retrouvez les droits des salariés.</h1>{error&&<div role="alert" className="quiz-error"><p>{error}</p>{view&&<><button className="button" onClick={()=>void save()}>Réessayer la sauvegarde</button> <button className="button" onClick={()=>{if(confirm('Remplacer le brouillon de cet appareil par les réponses du serveur ?'))void load(true);}}>Recharger les réponses du serveur</button></>}</div>}{view&&<>
    {recovery&&<section className="quiz-notice"><h2>Un brouillon différent a été retrouvé</h2><p>Les réponses ci-dessous viennent du serveur. Votre brouillon local n’a pas été effacé.</p><details><summary>Relire le brouillon local</summary>{Object.entries(recovery.answers).map(([k,v])=><p key={k} className="expression-answer">{k} : {v}</p>)}</details><button className="button" onClick={()=>{if(confirm('Remplacer les réponses du serveur par ce brouillon local ?')){const next={...view,...recovery};dirty.current=true;update(next);cache(next);setRecovery(null);void save();}}}>Restaurer ce brouillon</button> <button className="button" onClick={()=>{setRecovery(null);cache(view);}}>Garder les réponses du serveur</button></section>}
    <p className="eyebrow">{view.course.name} · {view.course.size}</p><p>Vous êtes élu du CSE. Un salarié vous interpelle : recherchez les textes et préparez une réponse argumentée. Les situations sont fictives.</p>
    <label>Votre prénom ou pseudonyme<input type="text" maxLength={60} value={view.name} disabled={!!view.submittedAt||submitting} onChange={e=>edit('name',e.target.value)}/></label>
    <p className="quiz-small">Votre lien est personnel : conservez-le pour reprendre vos recherches. Vos réponses sont visibles par le formateur et conservées jusqu’au {new Date(view.expiresAt).toLocaleDateString('fr-FR')}. Utilisez des situations anonymisées.</p>
    <nav aria-label="Les deux exercices">{view.course.exercises.map((e,i)=><button key={e.id} className="button" aria-current={step===i?'step':undefined} onClick={()=>{setStep(i);setReview(false);void save();}}>{i===0?'1. Mon cas individuel':'2. Le DUERP'}</button>)}</nav>
    {(()=>{const exercise=view.course.exercises[step];return <article className="quiz-card"><p className="eyebrow">{exercise.level}</p><h2>{exercise.title}</h2><h3>La situation</h3><blockquote>{exercise.situation}</blockquote><p>{exercise.mission}</p><h3>Mes questions</h3><ol className="expression-questions">{exercise.questions.map(q=><li key={q}>{q}</li>)}</ol><h3>Mes documents</h3><div className="expression-docs">{view.course.documents.map(d=><a key={d.label} href={d.url} target="_blank" rel="noopener noreferrer">{d.label} ↗<span className="expression-field-note"> · Nouvel onglet</span></a>)}</div><div className="quiz-notice"><strong>Votre défi juridique</strong><p>{exercise.challenge}</p></div><h3>Mes recherches</h3>{exercise.fields.map(f=><label key={f.id}>{f.label}<textarea maxLength={4000} value={view.answers[`${exercise.id}.${f.id}`]||''} onChange={e=>edit(`${exercise.id}.${f.id}`,e.target.value)} disabled={!!view.submittedAt||submitting}/><span className="expression-field-note">{(view.answers[`${exercise.id}.${f.id}`]||'').length} / 4 000 caractères</span></label>)}</article>})()}
    <div className="quiz-notice"><strong>La restitution à deux · 10 min</strong><p>Présentez votre conclusion et une différence entre le Code du travail et l’accord collectif. Votre camarade vous demande : « Montre-moi précisément le texte qui justifie ta réponse. » Le formateur consacre ensuite 10 minutes au débriefing.</p></div>
    {view.submittedAt?<section className="quiz-card"><h2>Votre recherche est terminée.</h2><p>Vos réponses ont été transmises. Vous pouvez les relire et les présenter à votre camarade. Le formateur dispose du corrigé et peut rouvrir votre travail.</p><button className="button" onClick={()=>void load(true)}>Vérifier si le formateur a rouvert le parcours</button></section>:<>
      <button className="button primary" disabled={submitting} onClick={()=>setReview(true)}>J’ai terminé ma recherche</button>
      {review&&<section className="quiz-card"><h2>Relisez avant de valider</h2>{view.course.exercises.map(e=><div key={e.id}><h3>{e.title}</h3>{e.fields.map(f=><div key={f.id}><strong>{f.label}</strong><p className="expression-answer">{view.answers[`${e.id}.${f.id}`]||'À compléter'}</p></div>)}</div>)}<p>La validation finale transmet vos deux exercices et ferme la saisie. Jusqu’ici, vos réponses restent modifiables.</p><div className="quiz-actions"><button className="button" onClick={()=>setReview(false)} disabled={submitting}>Continuer à modifier</button><button className="button primary" disabled={submitting} onClick={()=>void submit()}>Valider définitivement mes réponses</button></div></section>}
    </>}
  </>}</div></main>;
}
