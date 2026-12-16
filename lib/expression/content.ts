import 'server-only';
import type { Course, Exercise, PathId } from './types';
const common: Exercise = {
  id: 'duerp', title: 'Le DUERP n’a pas été mis à jour depuis trois ans', level: 'Intermédiaire à avancé · 10 min',
  situation: '« Bonjour, j’aimerais comprendre comment notre entreprise évalue les risques professionnels. J’ai entendu parler du DUERP, mais je n’ai jamais pu le consulter. La direction explique qu’il existe, mais qu’il n’a pas été actualisé depuis trois ans : pas d’accident du travail important, donc pas besoin de le modifier, selon elle. Pourtant, notre organisation et certaines situations de travail ont changé. Puis-je consulter ce document ? Doit-il être mis à jour ? Quel rôle joue le CSE et comment faire prendre en compte les risques observés sur le terrain ? »',
  mission: 'Déterminez les obligations de votre employeur. Préparez ensuite une comparaison entre une entreprise de 18 salariés et une entreprise d’au moins 50 salariés.',
  questions: [
    'Qui peut consulter le DUERP ? L’employeur peut-il en réserver l’accès à certaines catégories de salariés ?',
    'À quelle fréquence doit-il être actualisé dans votre entreprise ? Quels événements imposent une mise à jour supplémentaire ?',
    'Le CSE doit-il être consulté sur le DUERP et ses mises à jour ? Cette obligation dépend-elle de l’effectif ?',
    'Quelle différence entre une liste d’actions de prévention et un programme annuel de prévention ? Lequel s’applique à votre entreprise ?',
    'Comment signaler un risque absent du DUERP ? Comment le CSE peut-il contribuer à son évaluation ?',
    'Inscrire un risque dans le DUERP suffit-il ? Comment vérifier que les actions sont réellement mises en œuvre ?'
  ],
  challenge: 'Retrouvez les règles sur l’évaluation des risques, l’accès au DUERP, son actualisation et la participation du CSE. Recherchez aussi les documents internes : DUERP, versions précédentes, suivi des actions et programme annuel s’il existe. Ils n’ont pas été fournis pour cet atelier.',
  fields: [{id:'articles',label:'Quels textes et numéros exacts d’articles avez-vous trouvés ?'}, {id:'obligations',label:'Quelles obligations s’appliquent à votre entreprise ?'}, {id:'actions',label:'Comment le CSE peut-il intervenir ?'}, {id:'conclusion',label:'Ma conclusion : que répondre au salarié ?'}]
};
export const courses: Record<PathId, Course> = {
  'bimer-services': {
    id:'bimer-services',name:'BIMer Services',size:'18 salariés · Effectif retenu pour l’exercice',
    documents:[
      {label:'Convention collective Syntec — IDCC 1486',url:'https://www.legifrance.gouv.fr/conv_coll/id/KALICONT000005635173'},
      {label:'Accord de branche du 13 décembre 2022 — Organisation hybride du travail',url:'https://www.legifrance.gouv.fr/conv_coll/id/KALITEXT000047348328/'},
      {label:'Accord travail hybride — Version PDF publiée par Syntec Ingénierie',url:'https://www.syntec-ingenierie.fr/app/uploads/2024/04/accord-du-13-decembre-2022-organisation-hybride-du-travail.pdf'},
      {label:'Dispositions conventionnelles — Suivi du temps et de la charge de travail',url:'https://www.legifrance.gouv.fr/conv_coll/article/KALIARTI000047348391'}
    ],
    exercises:[{
      id:'surveillance',title:'Mon responsable veut contrôler mon ordinateur',level:'Intermédiaire · 15 min',
      situation:'« Bonjour, j’ai besoin de ton avis en tant qu’élu du CSE. Je travaille régulièrement depuis mon domicile sur des projets de modélisation numérique. La direction souhaite installer un logiciel mesurant le temps de connexion, les périodes d’inactivité et le temps passé sur chaque projet, pour suivre notre productivité. Nous n’avons reçu aucune information précise sur les données collectées, leur utilisation ou leur durée de conservation. Peut-elle le faire sans notre accord ? Le CSE doit-il être consulté, même avec 18 salariés ? Mes droits changent-ils lorsque je travaille de chez moi ? »',
      mission:'Vous êtes élu du CSE de BIMer Services. Recherchez les règles applicables et préparez une réponse compréhensible pour le salarié.',
      questions:[
        'L’employeur peut-il contrôler l’activité professionnelle avec un outil informatique ? Quelles limites doit-il respecter ?',
        'Doit-il informer les salariés avant l’installation ? Leur accord individuel est-il nécessaire ?',
        'À 18 salariés, une consultation du CSE est-elle obligatoire ? Une disposition conventionnelle mentionnant sa consultation change-t-elle la réponse ? Vérifiez les conditions d’application de l’accord et recherchez la charte de télétravail éventuelle.',
        'Le télétravail modifie-t-il les droits du salarié face au contrôle de son activité ?',
        'Quelles questions adresser à la direction ? Comment faire remonter les préoccupations du salarié ?'
      ],
      challenge:'Retrouvez les dispositions sur les libertés individuelles, la collecte d’informations et les compétences du CSE. Comparez le Code et l’accord collectif : ne supposez pas que tous les CSE ont les mêmes attributions.',
      fields:[{id:'articles',label:'Quels textes et numéros exacts d’articles avez-vous trouvés ?'}, {id:'actions',label:'Que feriez-vous concrètement en tant qu’élu CSE ?'}, {id:'difference',label:'Quelle différence entre le Code du travail et l’accord collectif ?'}, {id:'conclusion',label:'Ma conclusion : quelle réponse au salarié ?'}]
    }, common]
  },
  'meda-manufacturing': {
    id:'meda-manufacturing',name:'MEDA MANUFACTURING',size:'Au moins 50 salariés · Hypothèse pédagogique',
    documents:[
      {label:'Accord CSE de MEDA MANUFACTURING — 11 septembre 2024',url:'https://www.maitredata.com/app/accords-entreprise/meda-manufacturing/307416'},
      {label:'Convention collective de l’industrie pharmaceutique — IDCC 176',url:'https://www.legifrance.gouv.fr/conv_coll/id/KALICONT000005635184'},
      {label:'Autres accords MEDA — ouvrir « accords de la société » sur cette page',url:'https://www.maitredata.com/app/accords-entreprise/meda-manufacturing/307416'}
    ],
    exercises:[{
      id:'cssct',title:'Nos cadences augmentent, mais qui peut agir ?',level:'Avancé · 15 min',
      situation:'« Bonjour, les cadences ont augmenté sur notre ligne de production. Plusieurs collègues ont mal aux poignets, aux épaules et au dos et craignent des troubles musculosquelettiques. Le responsable répond que les objectifs doivent être respectés. Nous souhaitons une analyse de nos postes par la CSSCT. On nous dit qu’elle ne peut organiser d’inspection sans autorisation de la direction, ni prendre d’initiative. Est-ce vrai ? Peut-elle demander une étude ergonomique ? Décider de faire intervenir un expert extérieur ? Et si les cadences changent durablement, quel rôle doit jouer le CSE ? »',
      mission:'Vous êtes élu depuis deux ans. Distinguez les missions de la CSSCT, les attributions réservées au CSE, les obligations de prévention de l’employeur et les moyens prévus par votre accord.',
      questions:[
        'Quelles missions l’accord confie-t-il à la CSSCT ? Peut-elle analyser les risques et étudier les situations de travail ?',
        'Comment organiser une inspection et qui y participe ? Distinguez la loi, l’accord et le règlement intérieur du CSE.',
        'Quels crédits d’heures supplémentaires pour les membres titulaires et suppléants de la CSSCT ? Sont-ils reportables ?',
        'La CSSCT peut-elle décider seule de recourir à un expert habilité ? Qui dispose de cette compétence ?',
        'Quand une modification des cadences ou de l’organisation nécessite-t-elle une consultation ? La CSSCT peut-elle rendre l’avis à la place du CSE ?',
        'Quelle stratégie face aux douleurs et gestes répétitifs ? Quelles informations demander, comment obtenir une analyse ergonomique et utiliser les moyens de l’accord ?'
      ],
      challenge:'Question de niveau expert : un accord d’entreprise peut-il donner à la CSSCT une compétence que la loi réserve expressément au CSE ? Justifiez à partir des textes.',
      fields:[{id:'accord',label:'Quelles dispositions de l’accord avez-vous trouvées ?'}, {id:'articles',label:'Quels numéros exacts d’articles du Code complètent la recherche ?'}, {id:'actions',label:'Quelles actions concrètes proposez-vous ?'}, {id:'limites',label:'Quelles limites aux pouvoirs de la CSSCT ?'}, {id:'difference',label:'Quelle différence entre le Code du travail et l’accord collectif ?'}, {id:'conclusion',label:'Ma conclusion : quelle réponse au salarié ?'}]
    }, common]
  }
};
