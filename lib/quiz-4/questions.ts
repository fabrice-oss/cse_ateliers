// Banque serveur — support SSCT FORMОZ refondu, bloc RPS et compléments.
// Articles vérifiés le 7 octobre 2026. Les corrections restent masquées avant l’échéance.
import type { Question } from './types';
export const questions: Question[] = [
  {
    "id": 1,
    "theme": "Comprendre les RPS",
    "text": "Quelles situations font partie des risques psychosociaux ?",
    "choices": [
      "Seulement les conflits entre collègues",
      "Le stress et les violences internes ou externes",
      "Uniquement les accidents corporels",
      "Tous les désaccords, sans distinction"
    ],
    "correct": 1,
    "explanation": "Les RPS concernent des situations de travail pouvant porter atteinte à la santé. Le support distingue le stress, les violences entre personnes de l’entreprise et les violences venant de l’extérieur.",
    "slides": "428–431, 438",
    "sources": [
      {
        "label": "INRS — Risques psychosociaux",
        "url": "https://www.inrs.fr/risques/psychosociaux/ce-qu-il-faut-retenir.html"
      }
    ]
  },
  {
    "id": 2,
    "theme": "Stress au travail",
    "text": "Le stress apparaît notamment quand une personne perçoit…",
    "choices": [
      "Un manque de motivation chez ses collègues",
      "Une tâche nouvelle, même avec un bon accompagnement",
      "Un déséquilibre entre les contraintes et ses ressources",
      "Un emploi du temps comportant des pauses"
    ],
    "correct": 2,
    "explanation": "Le stress dépend du décalage perçu entre ce qui est demandé et les moyens disponibles pour y faire face. Examiner les délais, les compétences, les marges de manœuvre et le soutien aide à comprendre la situation.",
    "slides": "438",
    "sources": [
      {
        "label": "INRS — Stress au travail",
        "url": "https://www.inrs.fr/risques/stress/ce-qu-il-faut-retenir.html"
      }
    ]
  },
  {
    "id": 3,
    "theme": "Intensité et temps de travail",
    "text": "Des objectifs contradictoires et des délais impossibles relèvent d’abord de quelle famille ?",
    "choices": [
      "L’insécurité de l’emploi",
      "Les exigences émotionnelles",
      "Les conflits de valeurs uniquement",
      "L’intensité et le temps de travail"
    ],
    "correct": 3,
    "explanation": "La quantité demandée, le rythme et les consignes incohérentes peuvent mettre le travail sous tension. Le problème ne se résout pas simplement en demandant aux personnes d’aller plus vite.",
    "slides": "432",
    "sources": [
      {
        "label": "INRS — Les six familles de facteurs",
        "url": "https://www.inrs.fr/risques/psychosociaux/facteurs-risques.html"
      }
    ]
  },
  {
    "id": 4,
    "theme": "Exigences émotionnelles",
    "text": "Devoir rester souriant face à un public agressif mobilise surtout…",
    "choices": [
      "L’insécurité de l’emploi",
      "Les exigences émotionnelles",
      "L’autonomie dans le choix des horaires",
      "La reconnaissance professionnelle"
    ],
    "correct": 1,
    "explanation": "Devoir cacher ou maîtriser ses émotions, notamment face à l’agressivité ou à la souffrance, constitue une exigence émotionnelle. Cette exposition se prévient aussi par l’organisation et le soutien.",
    "slides": "433",
    "sources": [
      {
        "label": "INRS — Les six familles de facteurs",
        "url": "https://www.inrs.fr/risques/psychosociaux/facteurs-risques.html"
      }
    ]
  },
  {
    "id": 5,
    "theme": "Autonomie",
    "text": "Tout faire valider, sans pouvoir organiser ses tâches, illustre surtout…",
    "choices": [
      "Un conflit de valeurs",
      "Une reconnaissance insuffisante",
      "Un manque d’autonomie",
      "Une insécurité de l’emploi"
    ],
    "correct": 2,
    "explanation": "L’autonomie comprend les marges de manœuvre, la participation aux décisions sur son activité et l’utilisation de ses compétences. Elle ne signifie pas travailler sans règles ni objectifs.",
    "slides": "434",
    "sources": [
      {
        "label": "INRS — Les six familles de facteurs",
        "url": "https://www.inrs.fr/risques/psychosociaux/facteurs-risques.html"
      }
    ]
  },
  {
    "id": 6,
    "theme": "Rapports sociaux",
    "text": "Une équipe ne reçoit ni aide ni reconnaissance de sa hiérarchie. Quel facteur domine ?",
    "choices": [
      "Les rapports sociaux au travail dégradés",
      "Les horaires atypiques",
      "L’exposition au bruit",
      "L’insécurité du contrat"
    ],
    "correct": 0,
    "explanation": "Le soutien des collègues et de la hiérarchie, la reconnaissance et la qualité des relations font partie de cette famille. Leur dégradation peut fragiliser le collectif.",
    "slides": "435",
    "sources": [
      {
        "label": "INRS — Les six familles de facteurs",
        "url": "https://www.inrs.fr/risques/psychosociaux/facteurs-risques.html"
      }
    ]
  },
  {
    "id": 7,
    "theme": "Conflits de valeurs",
    "text": "Un professionnel doit bâcler un accompagnement qu’il juge essentiel. Quel facteur cela illustre-t-il ?",
    "choices": [
      "Un manque de compétences prouvé",
      "Un simple désaccord sur les horaires",
      "Une exigence émotionnelle uniquement",
      "Un conflit de valeurs"
    ],
    "correct": 3,
    "explanation": "Ne plus pouvoir réaliser un travail conforme à ses exigences professionnelles peut produire un conflit de valeurs. Le sentiment de travail empêché invite à examiner les moyens et les objectifs.",
    "slides": "436",
    "sources": [
      {
        "label": "INRS — Les six familles de facteurs",
        "url": "https://www.inrs.fr/risques/psychosociaux/facteurs-risques.html"
      }
    ]
  },
  {
    "id": 8,
    "theme": "Insécurité de la situation de travail",
    "text": "Des réorganisations continuelles sans visibilité sur son poste relèvent surtout…",
    "choices": [
      "Des exigences émotionnelles",
      "De l’insécurité de la situation de travail",
      "D’un excès d’autonomie",
      "De la reconnaissance au travail"
    ],
    "correct": 1,
    "explanation": "L’insécurité concerne l’emploi mais aussi les changements subis et l’incertitude sur le travail futur. Elle ne se limite pas aux contrats précaires.",
    "slides": "437",
    "sources": [
      {
        "label": "INRS — Les six familles de facteurs",
        "url": "https://www.inrs.fr/risques/psychosociaux/facteurs-risques.html"
      }
    ]
  },
  {
    "id": 9,
    "theme": "Violences externes",
    "text": "Un usager menace un salarié à l’accueil. Il s’agit d’abord…",
    "choices": [
      "D’un conflit privé sans lien avec le travail",
      "D’un harcèlement moral automatiquement établi",
      "D’une violence externe à prendre en charge",
      "D’une difficulté normale à supporter seul"
    ],
    "correct": 2,
    "explanation": "Une menace venant d’un usager relève des violences externes. La protection du salarié et la prévention de ces situations font partie des mesures de santé et de sécurité à organiser.",
    "slides": "428, 438, 441",
    "sources": [
      {
        "label": "Code du travail — article L. 4121-1",
        "url": "https://code.travail.gouv.fr/code-du-travail/l4121-1"
      }
    ]
  },
  {
    "id": 10,
    "theme": "Repérer les signaux",
    "text": "Retrait inhabituel, tensions et absences se multiplient dans une équipe. Quel réflexe est adapté ?",
    "choices": [
      "Analyser les situations de travail et croiser les informations",
      "Diagnostiquer un burn-out pour chaque personne",
      "Chercher immédiatement un coupable",
      "Attendre une preuve médicale collective"
    ],
    "correct": 0,
    "explanation": "Des signaux appellent une analyse, pas un diagnostic improvisé. Recueillir des faits, écouter les personnes et examiner les changements du travail permet d’orienter la prévention. Les professionnels de santé évaluent les atteintes à la santé.",
    "slides": "441, 596",
    "sources": [
      {
        "label": "INRS — Prévention des RPS",
        "url": "https://www.inrs.fr/risques/psychosociaux/prevention.html"
      }
    ]
  },
  {
    "id": 11,
    "theme": "Obligation de prévention",
    "text": "Qui doit organiser les mesures nécessaires pour protéger la santé physique et mentale des travailleurs ?",
    "choices": [
      "Le CSE, à la place de l’employeur",
      "Chaque salarié, sans moyen collectif",
      "Le médecin du travail uniquement",
      "L’employeur"
    ],
    "correct": 3,
    "explanation": "L’article L. 4121-1 impose à l’employeur des mesures de prévention, d’information et de formation, ainsi qu’une organisation et des moyens adaptés. Le CSE et le service de prévention et de santé au travail y contribuent dans leurs rôles respectifs.",
    "slides": "441",
    "sources": [
      {
        "label": "Code du travail — article L. 4121-1",
        "url": "https://code.travail.gouv.fr/code-du-travail/l4121-1"
      }
    ]
  },
  {
    "id": 12,
    "theme": "Prévention primaire",
    "text": "Face à une surcharge durable, quelle mesure agit directement sur les causes ?",
    "choices": [
      "Ajouter une affiche « Restons positifs »",
      "Ajuster les objectifs, la répartition du travail et les moyens",
      "Proposer seulement une séance de relaxation",
      "Demander de répondre aux courriels le week-end"
    ],
    "correct": 1,
    "explanation": "Agir sur la charge et les moyens relève de la prévention primaire. L’article L. 4121-2 demande notamment de combattre les risques à la source et d’intégrer l’organisation du travail à la prévention.",
    "slides": "441, 488–489",
    "sources": [
      {
        "label": "Code du travail — article L. 4121-2",
        "url": "https://code.travail.gouv.fr/code-du-travail/l4121-2"
      }
    ]
  },
  {
    "id": 13,
    "theme": "DUERP",
    "text": "Les RPS doivent-ils figurer dans le document unique ?",
    "choices": [
      "Seulement après une condamnation",
      "Seulement si les salariés en font la demande",
      "Non, le DUERP concerne seulement les dangers matériels",
      "Oui, dans l’évaluation de l’ensemble des risques professionnels"
    ],
    "correct": 3,
    "explanation": "Le DUERP doit intégrer les risques psychosociaux auxquels les travailleurs sont exposés. On y analyse des situations de travail, les expositions et les mesures de prévention ; ce n’est pas un dossier médical nominatif.",
    "slides": "441, 465, 576",
    "sources": [
      {
        "label": "Code du travail — article L. 4121-3-1",
        "url": "https://code.travail.gouv.fr/code-du-travail/l4121-3-1"
      },
      {
        "label": "Code du travail — article R. 4121-1",
        "url": "https://code.travail.gouv.fr/code-du-travail/r4121-1"
      }
    ]
  },
  {
    "id": 14,
    "theme": "PAPRIPACT",
    "text": "Dans une entreprise d’au moins 50 salariés, le plan annuel de prévention doit notamment préciser…",
    "choices": [
      "Seulement les bonnes intentions",
      "Les mesures, les moyens, le calendrier et les indicateurs de résultat",
      "Uniquement les actions de formation",
      "Les noms des salariés jugés les plus stressés"
    ],
    "correct": 1,
    "explanation": "L’article L. 4121-3-1 prévoit un programme annuel détaillé à partir de 50 salariés : conditions d’exécution, indicateurs de résultat, estimation des coûts, ressources et calendrier. Les actions RPS en font partie lorsqu’elles découlent de l’évaluation.",
    "slides": "465, 494, 576",
    "sources": [
      {
        "label": "Code du travail — article L. 4121-3-1",
        "url": "https://code.travail.gouv.fr/code-du-travail/l4121-3-1"
      }
    ]
  },
  {
    "id": 15,
    "theme": "Harcèlement moral",
    "text": "Quel élément figure dans la définition légale du harcèlement moral ?",
    "choices": [
      "Une dispute isolée suffit toujours",
      "Une intention de nuire doit toujours être prouvée",
      "Des agissements répétés dégradant les conditions de travail avec des atteintes possibles",
      "Une condamnation préalable de l’auteur"
    ],
    "correct": 2,
    "explanation": "L’article L. 1152-1 vise des agissements répétés dont l’objet ou l’effet dégrade les conditions de travail et peut atteindre les droits, la dignité, la santé ou l’avenir professionnel. Le repérage ne remplace pas l’examen des faits.",
    "slides": "442–444, 454",
    "sources": [
      {
        "label": "Code du travail — article L. 1152-1",
        "url": "https://code.travail.gouv.fr/code-du-travail/l1152-1"
      }
    ]
  },
  {
    "id": 16,
    "theme": "Harcèlement sexuel",
    "text": "Une pression grave pour obtenir un acte sexuel doit-elle être répétée pour être visée par le Code du travail ?",
    "choices": [
      "Oui, au moins trois fois",
      "Oui, et uniquement entre collègues",
      "Oui, sauf si elle est écrite",
      "Non, une pression grave unique peut suffire"
    ],
    "correct": 3,
    "explanation": "L’article L. 1153-1, 2°, vise aussi une pression grave, même unique, exercée pour obtenir réellement ou apparemment un acte sexuel. L’acte n’a pas à avoir été obtenu.",
    "slides": "445, 448, 454",
    "sources": [
      {
        "label": "Code du travail — article L. 1153-1",
        "url": "https://code.travail.gouv.fr/code-du-travail/l1153-1"
      }
    ]
  },
  {
    "id": 17,
    "theme": "Agissement sexiste",
    "text": "Un agissement lié au sexe, humiliant ou créant un environnement hostile, doit-il être répété pour être interdit ?",
    "choices": [
      "Non, un agissement sexiste isolé peut être interdit",
      "Oui, pendant plusieurs semaines",
      "Oui, sauf devant un témoin",
      "Oui, si son auteur dit vouloir plaisanter"
    ],
    "correct": 0,
    "explanation": "L’article L. 1142-2-1 ne pose pas de condition de répétition. Un agissement sexiste peut être isolé ; son objet ou son effet et le contexte doivent être examinés.",
    "slides": "453, 460",
    "sources": [
      {
        "label": "Code du travail — article L. 1142-2-1",
        "url": "https://code.travail.gouv.fr/code-du-travail/l1142-2-1"
      }
    ]
  },
  {
    "id": 18,
    "theme": "Recevoir une alerte",
    "text": "Une personne signale une situation de violence au travail. Quelle réaction privilégier ?",
    "choices": [
      "Organiser aussitôt une confrontation publique",
      "Attendre qu’elle prouve seule tous les faits",
      "Écouter, vérifier les besoins de protection et mobiliser les interlocuteurs adaptés",
      "Promettre qu’aucune information ne sera jamais transmise"
    ],
    "correct": 2,
    "explanation": "Le support recommande d’écouter sans minimiser, de protéger et d’orienter. La confidentialité doit être organisée, sans promesse de secret absolu incompatible avec la protection. Le CSE ne se substitue ni aux soignants ni aux autorités judiciaires.",
    "slides": "457, 464, 596",
    "sources": [
      {
        "label": "INRS — Prévention des violences internes",
        "url": "https://www.inrs.fr/risques/harcelements-violences-internes/prevention.html"
      }
    ]
  },
  {
    "id": 19,
    "theme": "Droit d’alerte du CSE",
    "text": "Un élu constate une atteinte injustifiée aux droits d’une personne ou à sa santé mentale. Quelle démarche prévoit L. 2312-59 ?",
    "choices": [
      "Saisir immédiatement l’employeur, qui enquête sans délai avec l’élu",
      "Attendre nécessairement la prochaine réunion ordinaire",
      "Prononcer lui-même une sanction",
      "Publier le signalement à tous les salariés"
    ],
    "correct": 0,
    "explanation": "L’article L. 2312-59 prévoit la saisine immédiate de l’employeur. Celui-ci enquête sans délai avec l’élu et prend les mesures nécessaires. En cas de carence ou de divergence, une voie de recours est prévue sous conditions.",
    "slides": "464",
    "sources": [
      {
        "label": "Code du travail — article L. 2312-59",
        "url": "https://code.travail.gouv.fr/code-du-travail/l2312-59"
      }
    ]
  },
  {
    "id": 20,
    "theme": "Référent du CSE",
    "text": "Le référent harcèlement sexuel et agissements sexistes du CSE est…",
    "choices": [
      "Désigné uniquement à partir de 250 salariés",
      "Obligatoirement le médecin du travail",
      "Choisi par l’employeur hors du comité",
      "Désigné par le CSE parmi ses membres"
    ],
    "correct": 3,
    "explanation": "L’article L. 2314-1 prévoit sa désignation parmi les membres du CSE. Il ne faut pas le confondre avec le référent désigné dans les entreprises d’au moins 250 salariés selon L. 1153-5-1.",
    "slides": "144–147, 464",
    "sources": [
      {
        "label": "Code du travail — article L. 2314-1",
        "url": "https://code.travail.gouv.fr/code-du-travail/l2314-1"
      },
      {
        "label": "Code du travail — article L. 1153-5-1",
        "url": "https://code.travail.gouv.fr/code-du-travail/l1153-5-1"
      }
    ]
  }
];
