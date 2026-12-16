// Questions fournies par le formateur ; corrigés et références vérifiés le 29 octobre 2026.
import type { Question } from "./types";
export const questions: Question[] = [
  {
    "id": 1,
    "theme": "Harcèlement moral · Définition",
    "text": "Quels éléments caractérisent le harcèlement moral au travail ?",
    "choices": [
      "Toute situation de stress ou de désaccord avec un responsable.",
      "Des agissements répétés dégradant les conditions de travail, susceptibles de porter atteinte aux droits et à la dignité, à la santé ou à l’avenir professionnel.",
      "Uniquement des insultes répétées devant témoins."
    ],
    "correct": 1,
    "explanation": "Le harcèlement moral suppose des agissements répétés et une dégradation des conditions de travail susceptible de produire les atteintes prévues par la loi. Un simple désaccord ne suffit pas à le caractériser.",
    "slides": "",
    "sources": [
      {
        "label": "Code du travail — article L. 1152-1",
        "url": "https://code.travail.gouv.fr/code-du-travail/l1152-1"
      }
    ]
  },
  {
    "id": 2,
    "theme": "Harcèlement moral · Intention",
    "text": "Un manager affirme : « Mon intention était de motiver cette personne, pas de lui nuire. » Cette explication exclut-elle le harcèlement moral ?",
    "choices": [
      "Oui, l’intention de nuire est indispensable.",
      "Oui, si le manager cherchait à améliorer les résultats.",
      "Non, l’absence d’intention de nuire ne suffit pas à exclure le harcèlement moral en droit du travail."
    ],
    "correct": 2,
    "explanation": "En droit du travail, le harcèlement moral peut être établi sans intention de nuire. Les faits répétés et leurs effets doivent être examinés : un objectif de performance ne justifie pas des pratiques humiliantes. La Cour de cassation l’a rappelé le 10 novembre 2009 (n° 08-41.497).",
    "slides": "",
    "sources": [
      {
        "label": "Code du travail — article L. 1152-1",
        "url": "https://code.travail.gouv.fr/code-du-travail/l1152-1"
      },
      {
        "label": "Cass. soc., 10 novembre 2009, n° 08-41.497",
        "url": "https://www.legifrance.gouv.fr/juri/id/JURITEXT000021270373/"
      }
    ]
  },
  {
    "id": 3,
    "theme": "Harcèlement moral · Santé",
    "text": "Une salariée est régulièrement humiliée et privée d’informations nécessaires à son travail. Elle n’a jamais été en arrêt maladie. Quelle analyse est correcte ?",
    "choices": [
      "L’absence d’arrêt maladie n’exclut pas un harcèlement moral.",
      "Il faut attendre un arrêt maladie pour traiter son signalement.",
      "Le harcèlement moral suppose obligatoirement une dépression diagnostiquée."
    ],
    "correct": 0,
    "explanation": "La loi vise des atteintes possibles, pas uniquement une maladie déjà diagnostiquée. Il faut examiner les faits et protéger la personne sans attendre un arrêt maladie.",
    "slides": "",
    "sources": [
      {
        "label": "Code du travail — article L. 1152-1",
        "url": "https://code.travail.gouv.fr/code-du-travail/l1152-1"
      }
    ]
  },
  {
    "id": 4,
    "theme": "Harcèlement moral · Recadrage",
    "text": "Un responsable demande, en entretien individuel et sans humiliation, la correction d’erreurs vérifiables. Est-ce nécessairement du harcèlement moral ?",
    "choices": [
      "Oui, si le salarié vit mal la critique.",
      "Non, une demande professionnelle justifiée et respectueuse ne constitue pas, à elle seule, du harcèlement moral.",
      "Oui, si plusieurs corrections sont demandées."
    ],
    "correct": 1,
    "explanation": "Un recadrage factuel, justifié et respectueux relève de l’exercice normal du pouvoir de direction. Il faut toutefois examiner l’ensemble du contexte : des reproches abusifs et répétés peuvent changer l’analyse.",
    "slides": "",
    "sources": [
      {
        "label": "Code du travail — article L. 1152-1",
        "url": "https://code.travail.gouv.fr/code-du-travail/l1152-1"
      }
    ]
  },
  {
    "id": 5,
    "theme": "Harcèlement moral · Organisation",
    "text": "Des salariés reçoivent régulièrement des consignes incompatibles de deux responsables, puis se voient reprocher de ne pas les avoir respectées. Quelle action de prévention est la plus adaptée ?",
    "choices": [
      "Leur demander de mieux gérer leur stress.",
      "Leur laisser choisir seuls quelle consigne appliquer.",
      "Clarifier les responsabilités et désigner la personne chargée d’arbitrer les priorités."
    ],
    "correct": 2,
    "explanation": "Des consignes contradictoires appellent une réponse sur l’organisation : rôles clairs, priorités explicites et arbitrage identifié. Faire porter toute la solution sur les salariés laisse le risque en place.",
    "slides": "",
    "sources": [
      {
        "label": "Code du travail — article L. 4121-2",
        "url": "https://code.travail.gouv.fr/code-du-travail/l4121-2"
      },
      {
        "label": "INRS — Prévention du harcèlement moral",
        "url": "https://www.inrs.fr/risques/harcelements-violences-internes/prevention.html"
      }
    ]
  },
  {
    "id": 6,
    "theme": "Harcèlement moral · Management",
    "text": "Quelle formation des managers contribue le plus directement à prévenir les comportements pouvant conduire au harcèlement moral ?",
    "choices": [
      "Des mises en situation pour apprendre à recadrer sans humilier, réguler la charge de travail et traiter les difficultés de l’équipe.",
      "Une formation uniquement consacrée à l’augmentation de la productivité.",
      "La simple signature d’un document rappelant que le harcèlement est interdit."
    ],
    "correct": 0,
    "explanation": "Former à des pratiques concrètes de management aide à prévenir les humiliations et les situations de surcharge. La formation doit s’accompagner de moyens et d’une organisation cohérente.",
    "slides": "",
    "sources": [
      {
        "label": "Code du travail — article L. 1152-4",
        "url": "https://code.travail.gouv.fr/code-du-travail/l1152-4"
      },
      {
        "label": "INRS — Prévention du harcèlement moral",
        "url": "https://www.inrs.fr/risques/harcelements-violences-internes/prevention.html"
      }
    ]
  },
  {
    "id": 7,
    "theme": "Harcèlement moral · Signaux",
    "text": "Dans un service, les départs, demandes de mutation et signalements de tensions augmentent. Que doit proposer le CSE ?",
    "choices": [
      "Désigner immédiatement le responsable comme auteur de harcèlement.",
      "Analyser ces signaux avec l’employeur et examiner les conditions de travail, sans considérer qu’ils prouvent à eux seuls un harcèlement.",
      "Attendre une plainte pénale avant d’aborder le sujet."
    ],
    "correct": 1,
    "explanation": "Ces indicateurs justifient une analyse collective du travail. Ils ne désignent pas à eux seuls un auteur et ne prouvent pas un harcèlement : recueillir les faits permet de choisir les mesures adaptées.",
    "slides": "",
    "sources": [
      {
        "label": "Code du travail — article L. 4121-2",
        "url": "https://code.travail.gouv.fr/code-du-travail/l4121-2"
      },
      {
        "label": "INRS — Prévention du harcèlement moral",
        "url": "https://www.inrs.fr/risques/harcelements-violences-internes/prevention.html"
      }
    ]
  },
  {
    "id": 8,
    "theme": "Harcèlement moral · Signalement",
    "text": "Quelle procédure de signalement est la plus protectrice ?",
    "choices": [
      "Une procédure obligeant le salarié à passer exclusivement par son supérieur direct.",
      "Une procédure réservée aux personnes disposant déjà de preuves écrites incontestables.",
      "Une procédure connue, accessible et permettant de contacter un autre interlocuteur si le supérieur est mis en cause."
    ],
    "correct": 2,
    "explanation": "Le salarié doit pouvoir être entendu même si sa hiérarchie est mise en cause. La procédure précise les interlocuteurs, le traitement des alertes et une confidentialité limitée aux personnes qui ont besoin des informations.",
    "slides": "",
    "sources": [
      {
        "label": "Code du travail — article L. 1152-4",
        "url": "https://code.travail.gouv.fr/code-du-travail/l1152-4"
      },
      {
        "label": "INRS — Prévention du harcèlement moral",
        "url": "https://www.inrs.fr/risques/harcelements-violences-internes/prevention.html"
      }
    ]
  },
  {
    "id": 9,
    "theme": "Harcèlement moral · Écoute",
    "text": "Un salarié vous confie : « Depuis plusieurs semaines, mon responsable me rabaisse. Je n’ai pas conservé de messages. » Quelle est la meilleure première réaction ?",
    "choices": [
      "L’écouter, préciser les faits et leur fréquence, identifier les éventuels témoins et examiner les besoins de protection et les relais adaptés.",
      "Lui demander de revenir lorsqu’il aura suffisamment de preuves.",
      "Organiser immédiatement une confrontation avec son responsable."
    ],
    "correct": 0,
    "explanation": "Accueillir le signalement sans le minimiser : écouter, dater les faits, rechercher les témoins et évaluer les besoins immédiats de protection. Ne pas imposer une confrontation. Le référent oriente vers les relais compétents, sans se substituer au juge.",
    "slides": "",
    "sources": [
      {
        "label": "Code du travail — article L. 1152-4",
        "url": "https://code.travail.gouv.fr/code-du-travail/l1152-4"
      },
      {
        "label": "INRS — Prévention du harcèlement moral",
        "url": "https://www.inrs.fr/risques/harcelements-violences-internes/prevention.html"
      }
    ]
  },
  {
    "id": 10,
    "theme": "Harcèlement moral · Suivi",
    "text": "Après le traitement d’une situation de harcèlement moral, quelle mesure contribue à éviter sa réapparition ?",
    "choices": [
      "Considérer le dossier clos dès qu’une sanction est prononcée.",
      "Corriger les facteurs organisationnels identifiés et vérifier dans la durée l’absence de récidive ou de représailles.",
      "Demander uniquement au salarié concerné de suivre une formation à la gestion du stress."
    ],
    "correct": 1,
    "explanation": "Le suivi ne s’arrête pas à une sanction : vérifier les conditions de travail, l’efficacité des mesures et l’absence de représailles. Corriger les causes identifiées contribue à éviter une nouvelle situation.",
    "slides": "",
    "sources": [
      {
        "label": "Code du travail — article L. 1152-4",
        "url": "https://code.travail.gouv.fr/code-du-travail/l1152-4"
      },
      {
        "label": "INRS — Prévention du harcèlement moral",
        "url": "https://www.inrs.fr/risques/harcelements-violences-internes/prevention.html"
      }
    ]
  },
  {
    "id": 11,
    "theme": "Harcèlement sexuel · Pression grave",
    "text": "Un responsable conditionne une promotion à l’acceptation d’une relation sexuelle. Il ne formule cette exigence qu’une fois. Quelle réponse est correcte ?",
    "choices": [
      "Sans répétition, il ne peut pas s’agir de harcèlement sexuel.",
      "Un contact physique est nécessaire pour caractériser le harcèlement sexuel.",
      "Une pression grave visant à obtenir un acte de nature sexuelle peut être assimilée à du harcèlement sexuel, même sans répétition."
    ],
    "correct": 2,
    "explanation": "Une pression grave visant à obtenir un acte de nature sexuelle peut suffire, même unique et même si l’acte n’a pas eu lieu. Le chantage à la promotion entre dans cette analyse.",
    "slides": "",
    "sources": [
      {
        "label": "Code du travail — article L. 1153-1",
        "url": "https://code.travail.gouv.fr/code-du-travail/l1153-1"
      }
    ]
  },
  {
    "id": 12,
    "theme": "Harcèlement sexuel · Propos",
    "text": "Un salarié adresse régulièrement à une collègue des commentaires sexuels humiliants en disant : « C’est seulement de l’humour. » Que faut-il retenir ?",
    "choices": [
      "Présenter les propos comme une plaisanterie ne suffit pas à exclure un harcèlement sexuel.",
      "Les propos sont acceptables tant qu’ils font rire d’autres collègues.",
      "Il ne peut pas y avoir de harcèlement sexuel entre collègues de même niveau hiérarchique."
    ],
    "correct": 0,
    "explanation": "Des propos sexuels répétés, humiliants ou dégradants peuvent constituer un harcèlement sexuel. L’étiquette « humour » ne les neutralise pas, et aucun lien hiérarchique n’est exigé.",
    "slides": "",
    "sources": [
      {
        "label": "Code du travail — article L. 1153-1",
        "url": "https://code.travail.gouv.fr/code-du-travail/l1153-1"
      }
    ]
  },
  {
    "id": 13,
    "theme": "Agissements sexistes · Prévention",
    "text": "Quelle action constitue une prévention concrète des agissements sexistes et du harcèlement sexuel ?",
    "choices": [
      "Demander aux salariés susceptibles d’être visés d’éviter les moments de convivialité.",
      "Définir les comportements interdits, former les équipes et apprendre aux témoins comment réagir et signaler les faits.",
      "Attendre un premier incident pour expliquer les règles."
    ],
    "correct": 1,
    "explanation": "La prévention associe règles connues, formation et modalités concrètes de réaction et de signalement. Un agissement sexiste peut être interdit même isolé ; le distinguer du harcèlement sexuel aide à agir tôt.",
    "slides": "",
    "sources": [
      {
        "label": "Code du travail — article L. 1142-2-1",
        "url": "https://code.travail.gouv.fr/code-du-travail/l1142-2-1"
      }
    ]
  },
  {
    "id": 14,
    "theme": "Harcèlement sexuel · Séminaire",
    "text": "L’entreprise organise un séminaire avec une soirée. Quelle mesure de prévention est la plus adaptée ?",
    "choices": [
      "Considérer que les règles professionnelles ne s’appliquent plus après les réunions.",
      "Faire signer une décharge aux participants.",
      "Rappeler les règles de comportement, identifier un interlocuteur joignable et prévoir comment traiter rapidement un incident."
    ],
    "correct": 2,
    "explanation": "Un événement organisé dans le cadre du travail nécessite aussi une prévention adaptée : règles rappelées, interlocuteur accessible et réaction rapide. Une décharge ne remplace pas les mesures de protection.",
    "slides": "",
    "sources": [
      {
        "label": "Code du travail — article L. 1153-5",
        "url": "https://code.travail.gouv.fr/code-du-travail/l1153-5"
      }
    ]
  },
  {
    "id": 15,
    "theme": "Prévention durable",
    "text": "Quelle proposition le CSE peut-il présenter pour prévenir durablement les harcèlements moral et sexuel ?",
    "choices": [
      "Un plan d’action avec des mesures concrètes, des responsables identifiés, des échéances et une évaluation régulière.",
      "Une affiche annuelle, sans autre action ni suivi.",
      "Une boîte de signalement dont personne n’est chargé de relever le contenu."
    ],
    "correct": 0,
    "explanation": "Un plan suivi permet de passer des intentions aux actions : responsables, moyens, calendrier et évaluation. Il associe prévention des situations de harcèlement et amélioration de l’organisation du travail.",
    "slides": "",
    "sources": [
      {
        "label": "Code du travail — article L. 4121-2",
        "url": "https://code.travail.gouv.fr/code-du-travail/l4121-2"
      }
    ]
  }
];
