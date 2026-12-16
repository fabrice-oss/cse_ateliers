// Banque serveur : aucune correction envoyée avant la fin des 20 secondes.
import type { Question } from './types';
export const questions: Question[] = [
  {
    "id": 1,
    "theme": "Réunions du CSE",
    "text": "Dans une structure de 80 salariés, sans accord aménageant la fréquence, le CSE se réunit au minimum…",
    "choices": [
      "Une fois par trimestre",
      "Une fois tous les deux mois",
      "Une fois par an, entre deux cafés",
      "Chaque semaine"
    ],
    "correct": 1,
    "explanation": "Entre 50 et 299 salariés, à défaut d’accord, une réunion a lieu au moins tous les deux mois. À partir de 300 salariés, la fréquence de référence est mensuelle. Un accord peut aménager le calendrier dans les limites légales.",
    "slides": "",
    "sources": [
      {
        "label": "Code du travail — L2315-28",
        "url": "https://code.travail.gouv.fr/code-du-travail/l2315-28"
      }
    ]
  },
  {
    "id": 2,
    "theme": "Réunions du CSE",
    "text": "La santé et la sécurité au travail méritent mieux que « divers ». Combien de réunions les abordent au minimum par an ?",
    "choices": [
      "Une",
      "Deux",
      "Quatre, en tout ou partie",
      "Seulement après un accident"
    ],
    "correct": 2,
    "explanation": "Au moins quatre réunions annuelles abordent tout ou partie des questions de santé, sécurité et conditions de travail. Les besoins et les événements graves peuvent imposer des réunions supplémentaires.",
    "slides": "",
    "sources": [
      {
        "label": "Code du travail — L2315-27",
        "url": "https://code.travail.gouv.fr/code-du-travail/l2315-27"
      }
    ]
  },
  {
    "id": 3,
    "theme": "Réunions du CSE",
    "text": "Qui préside la réunion officielle du CSE ? Le café ne compte pas comme candidat.",
    "choices": [
      "L’employeur ou son représentant",
      "Le secrétaire du CSE",
      "Le trésorier",
      "L’élu arrivé le premier"
    ],
    "correct": 0,
    "explanation": "L’employeur ou son représentant préside le CSE. Le secrétaire et le trésorier sont désignés parmi les élus titulaires : leurs fonctions sont différentes.",
    "slides": "",
    "sources": [
      {
        "label": "Code du travail — L2315-23",
        "url": "https://code.travail.gouv.fr/code-du-travail/l2315-23"
      }
    ]
  },
  {
    "id": 4,
    "theme": "Ordre du jour",
    "text": "Qui prépare l’ordre du jour officiel ?",
    "choices": [
      "Le président, seul",
      "Le secrétaire, seul",
      "Le groupe WhatsApp, à main levée",
      "Le président et le secrétaire"
    ],
    "correct": 3,
    "explanation": "L’ordre du jour est établi conjointement par le président et le secrétaire. Une consultation légalement ou conventionnellement obligatoire peut être inscrite de plein droit par l’un ou l’autre.",
    "slides": "",
    "sources": [
      {
        "label": "Code du travail — L2315-29",
        "url": "https://code.travail.gouv.fr/code-du-travail/l2315-29"
      }
    ]
  },
  {
    "id": 5,
    "theme": "Ordre du jour",
    "text": "L’ordre du jour arrive avec les croissants le matin même. Quel délai minimal est normalement prévu pour un CSE d’entreprise ?",
    "choices": [
      "La veille",
      "Trois jours avant la réunion",
      "Une heure avant",
      "Après la réunion, pour éviter les surprises"
    ],
    "correct": 1,
    "explanation": "Le président communique l’ordre du jour au moins trois jours avant la réunion aux destinataires prévus par le Code du travail. Attention : le CSE central relève d’un délai spécifique.",
    "slides": "",
    "sources": [
      {
        "label": "Code du travail — L2315-30",
        "url": "https://code.travail.gouv.fr/code-du-travail/l2315-30"
      }
    ]
  },
  {
    "id": 6,
    "theme": "Ordre du jour",
    "text": "Quel intitulé aide vraiment à préparer un échange sur les horaires ?",
    "choices": [
      "Divers, surprises et autres mystères",
      "Organisation",
      "Projet de nouveaux horaires : impacts et questions des salariés",
      "À voir sur place"
    ],
    "correct": 2,
    "explanation": "Bonne pratique : préciser le sujet et l’objectif de l’échange permet aux élus de recueillir les questions et d’étudier les documents. Un intitulé vague ne facilite pas la préparation d’une consultation.",
    "slides": "",
    "sources": [
      {
        "label": "Code du travail — L2315-29",
        "url": "https://code.travail.gouv.fr/code-du-travail/l2315-29"
      }
    ]
  },
  {
    "id": 7,
    "theme": "Réunions préparatoires",
    "text": "La réunion préparatoire entre élus sert surtout à…",
    "choices": [
      "Partager les informations et préparer les questions",
      "Remplacer la réunion avec l’employeur",
      "Adopter discrètement le PV officiel",
      "Élire le meilleur fournisseur de biscuits"
    ],
    "correct": 0,
    "explanation": "La préparation entre élus aide à confronter les remontées du terrain, analyser les documents et répartir les interventions. Elle ne remplace ni la réunion officielle ni une consultation du CSE. Il s’agit ici d’une bonne pratique.",
    "slides": "",
    "sources": [
      {
        "label": "Code du travail — L2315-29",
        "url": "https://code.travail.gouv.fr/code-du-travail/l2315-29"
      }
    ]
  },
  {
    "id": 8,
    "theme": "Réunions préparatoires",
    "text": "Une préparation entre élus, hors réunion convoquée par l’employeur, est-elle automatiquement payée hors crédit d’heures ?",
    "choices": [
      "Oui, dès qu’il y a un ordre du jour",
      "Oui, si elle dure moins d’une heure",
      "Oui, si le café est fourni",
      "Non : en principe, elle utilise les heures de délégation"
    ],
    "correct": 3,
    "explanation": "Les réunions préparatoires entre élus sont en principe prises sur les heures de délégation. Un accord ou des dispositions plus favorables peuvent prévoir un autre régime. Ne pas les confondre avec les réunions du CSE avec l’employeur.",
    "slides": "",
    "sources": [
      {
        "label": "Code du travail — L2315-11",
        "url": "https://code.travail.gouv.fr/code-du-travail/l2315-11"
      }
    ]
  },
  {
    "id": 9,
    "theme": "Communication avec les salariés",
    "text": "Pour toucher les équipes de jour, de nuit et à distance, le CSE gagne à…",
    "choices": [
      "Tout miser sur le panneau près de la machine à café",
      "Combiner affichage, permanences et outils numériques accessibles",
      "N’utiliser qu’un réseau social public",
      "Attendre que chacun passe au local"
    ],
    "correct": 1,
    "explanation": "Bonne pratique : croiser plusieurs canaux limite les salariés oubliés. Panneau, permanences, rencontres, lettre d’information, site du CSE ou outils numériques peuvent se compléter, selon leurs conditions d’utilisation et d’accès.",
    "slides": "",
    "sources": [
      {
        "label": "Code du travail — L2315-15",
        "url": "https://code.travail.gouv.fr/code-du-travail/l2315-15"
      }
    ]
  },
  {
    "id": 10,
    "theme": "Communication avec les salariés",
    "text": "Le CSE peut communiquer sur…",
    "choices": [
      "Uniquement les chèques cadeaux",
      "Uniquement la date de la prochaine réunion",
      "Ses actions, les conditions de travail, les avis et les ASC",
      "La vie privée du collègue, rubrique feuilleton"
    ],
    "correct": 2,
    "explanation": "La communication peut rendre compte des missions et actions du CSE, des suites apportées aux demandes, des avis et des prestations ASC. Elle doit respecter la vie privée, les données personnelles et les informations protégées.",
    "slides": "",
    "sources": [
      {
        "label": "Code du travail — L2315-3",
        "url": "https://code.travail.gouv.fr/code-du-travail/l2315-3"
      },
      {
        "label": "CNIL — Instances représentatives du personnel",
        "url": "https://www.cnil.fr/fr/instances-representatives-du-personnel"
      }
    ]
  },
  {
    "id": 11,
    "theme": "Communication avec les salariés",
    "text": "Pour utiliser la messagerie ou l’intranet de l’employeur, le bon réflexe est…",
    "choices": [
      "Vérifier les modalités d’accès et les règles applicables",
      "Envoyer à toutes les adresses trouvées, sans vérifier",
      "Exiger le mot de passe de la direction",
      "Supposer que le droit d’affichage autorise tout"
    ],
    "correct": 0,
    "explanation": "Les outils numériques de l’employeur ne se déduisent pas automatiquement du droit d’affichage. Il faut vérifier les accords et modalités d’accès, ainsi que la protection des données. Une lettre d’information du CSE doit avoir un cadre adapté.",
    "slides": "",
    "sources": [
      {
        "label": "Code du travail — L2315-24",
        "url": "https://code.travail.gouv.fr/code-du-travail/l2315-24"
      },
      {
        "label": "CNIL — Instances représentatives du personnel",
        "url": "https://www.cnil.fr/fr/instances-representatives-du-personnel"
      }
    ]
  },
  {
    "id": 12,
    "theme": "Communication avec les salariés",
    "text": "Un salarié confie une difficulté personnelle à un élu. Le panneau d’affichage attend-il son nom ?",
    "choices": [
      "Oui, pour prouver que le CSE travaille",
      "Oui, si le message est en petits caractères",
      "Oui, avec sa photo pour être précis",
      "Non : protéger son identité et adapter le traitement"
    ],
    "correct": 3,
    "explanation": "Une remontée individuelle ne devient pas une information publique. On clarifie avec la personne les démarches utiles et les informations à transmettre ; une communication collective doit éviter de l’identifier.",
    "slides": "",
    "sources": [
      {
        "label": "Code du travail — L2315-3",
        "url": "https://code.travail.gouv.fr/code-du-travail/l2315-3"
      },
      {
        "label": "CNIL — Instances représentatives du personnel",
        "url": "https://www.cnil.fr/fr/instances-representatives-du-personnel"
      }
    ]
  },
  {
    "id": 13,
    "theme": "Procès-verbal",
    "text": "Qui établit le procès-verbal de la réunion ?",
    "choices": [
      "Le président uniquement",
      "Le secrétaire du CSE",
      "Le salarié le plus rapide au clavier",
      "Tous les participants, chacun sa version"
    ],
    "correct": 1,
    "explanation": "Le secrétaire établit le procès-verbal. Il retrace les délibérations du comité. Le délai et les modalités peuvent être fixés par accord ; à défaut, les règles réglementaires s’appliquent.",
    "slides": "",
    "sources": [
      {
        "label": "Code du travail — L2315-34",
        "url": "https://code.travail.gouv.fr/code-du-travail/l2315-34"
      }
    ]
  },
  {
    "id": 14,
    "theme": "Procès-verbal",
    "text": "Le PV peut-il être affiché ou diffusé dans l’entreprise ?",
    "choices": [
      "Jamais : il vit dans un coffre-fort",
      "Dès le premier brouillon, sans contrôle",
      "Après adoption, par le secrétaire, selon le règlement intérieur",
      "Uniquement si chaque salarié le signe"
    ],
    "correct": 2,
    "explanation": "Après adoption, le secrétaire peut afficher ou diffuser le PV selon les modalités du règlement intérieur du CSE. La diffusion respecte les obligations de confidentialité et la protection des personnes.",
    "slides": "",
    "sources": [
      {
        "label": "Code du travail — L2315-35",
        "url": "https://code.travail.gouv.fr/code-du-travail/l2315-35"
      },
      {
        "label": "CNIL — Instances représentatives du personnel",
        "url": "https://www.cnil.fr/fr/instances-representatives-du-personnel"
      }
    ]
  },
  {
    "id": 15,
    "theme": "Procès-verbal",
    "text": "Un bon PV ressemble plutôt à…",
    "choices": [
      "Une trace fidèle des échanges, délibérations et décisions",
      "Un palmarès des meilleures répliques",
      "Un résumé réécrit pour faire disparaître les désaccords",
      "Une liste des présents sans aucun contenu"
    ],
    "correct": 0,
    "explanation": "Le PV garde une trace des délibérations et des déclarations. Il doit permettre de comprendre les décisions et les positions exprimées. Une synthèse d’information aux salariés ne remplace pas ce document.",
    "slides": "",
    "sources": [
      {
        "label": "Code du travail — L2315-34",
        "url": "https://code.travail.gouv.fr/code-du-travail/l2315-34"
      }
    ]
  },
  {
    "id": 16,
    "theme": "Local du CSE",
    "text": "Dans une structure d’au moins 50 salariés, le local du CSE est…",
    "choices": [
      "Une option si le budget ASC le permet",
      "Un placard, du moment qu’il ferme",
      "À louer obligatoirement par les élus",
      "Un local aménagé fourni par l’employeur, avec le matériel nécessaire"
    ],
    "correct": 3,
    "explanation": "L’employeur met à disposition un local aménagé et le matériel nécessaire aux fonctions du CSE. Cette obligation ne dépend pas de la vente de billets de tombola.",
    "slides": "",
    "sources": [
      {
        "label": "Code du travail — L2315-25",
        "url": "https://code.travail.gouv.fr/code-du-travail/l2315-25"
      }
    ]
  },
  {
    "id": 17,
    "theme": "Local du CSE",
    "text": "Une réunion d’information du personnel dans le local du CSE se tient en principe…",
    "choices": [
      "Obligatoirement pendant le travail de tous",
      "Hors temps de travail des participants ; les élus peuvent utiliser leur délégation",
      "Uniquement pendant les congés annuels",
      "À toute heure, sans aucune règle"
    ],
    "correct": 1,
    "explanation": "Le CSE peut organiser dans son local des réunions d’information internes au personnel. Elles ont lieu hors temps de travail des participants ; les élus peuvent se réunir sur leur temps de délégation.",
    "slides": "",
    "sources": [
      {
        "label": "Code du travail — L2315-26",
        "url": "https://code.travail.gouv.fr/code-du-travail/l2315-26"
      }
    ]
  },
  {
    "id": 18,
    "theme": "Panneau d’affichage",
    "text": "Le panneau du CSE sera le plus utile avec…",
    "choices": [
      "Des documents vieux de cinq ans, ambiance musée",
      "Les dossiers médicaux des salariés",
      "Des contacts, permanences, informations et actions à jour",
      "Uniquement une affiche « CSE »"
    ],
    "correct": 2,
    "explanation": "Bonne pratique : afficher les contacts, rendez-vous et informations utiles, puis les actualiser. Le droit d’affichage porte sur les renseignements relevant du rôle des élus ; il ne permet pas de publier des informations personnelles protégées.",
    "slides": "",
    "sources": [
      {
        "label": "Code du travail — L2315-15",
        "url": "https://code.travail.gouv.fr/code-du-travail/l2315-15"
      },
      {
        "label": "CNIL — Instances représentatives du personnel",
        "url": "https://www.cnil.fr/fr/instances-representatives-du-personnel"
      }
    ]
  },
  {
    "id": 19,
    "theme": "Budget de fonctionnement",
    "text": "Un guide juridique destiné aux élus pour exercer leur mandat relève normalement…",
    "choices": [
      "Du budget de fonctionnement",
      "Du budget ASC",
      "Du budget vacances du secrétaire",
      "D’aucun budget du CSE"
    ],
    "correct": 0,
    "explanation": "Le budget de fonctionnement finance l’exercice des missions du CSE, par exemple sa documentation juridique. Les prestations sociales et culturelles destinées aux bénéficiaires relèvent du budget ASC.",
    "slides": "",
    "sources": [
      {
        "label": "Code du travail — L2315-61",
        "url": "https://code.travail.gouv.fr/code-du-travail/l2315-61"
      }
    ]
  },
  {
    "id": 20,
    "theme": "Budget de fonctionnement",
    "text": "Pour une structure de 120 salariés, le taux légal de référence du budget de fonctionnement est…",
    "choices": [
      "2 % du chiffre d’affaires",
      "0,20 % du budget ASC",
      "Le prix du café multiplié par les élus",
      "0,20 % de la masse salariale brute"
    ],
    "correct": 3,
    "explanation": "Le taux est de 0,20 % de la masse salariale brute de 50 à 1 999 salariés, et de 0,22 % à partir de 2 000. Des dispositions plus favorables ou des moyens équivalents prévus par la loi peuvent influer sur le versement.",
    "slides": "",
    "sources": [
      {
        "label": "Code du travail — L2315-61",
        "url": "https://code.travail.gouv.fr/code-du-travail/l2315-61"
      }
    ]
  },
  {
    "id": 21,
    "theme": "Activités sociales et culturelles",
    "text": "Des places de cinéma proposées aux salariés relèvent en principe…",
    "choices": [
      "Du budget de fonctionnement, car le projecteur fonctionne",
      "Du budget des activités sociales et culturelles (ASC)",
      "Du compte personnel du trésorier",
      "Du budget de prévention des incendies"
    ],
    "correct": 1,
    "explanation": "Une prestation culturelle destinée aux salariés relève des ASC. Il faut aussi définir les conditions d’accès et vérifier le traitement social applicable aux prestations : une dépense ASC n’est pas automatiquement exonérée de cotisations.",
    "slides": "",
    "sources": [
      {
        "label": "Code du travail — R2312-35",
        "url": "https://code.travail.gouv.fr/code-du-travail/r2312-35"
      }
    ]
  },
  {
    "id": 22,
    "theme": "Activités sociales et culturelles",
    "text": "Le budget ASC est-il toujours fixé à 1 % de la masse salariale ?",
    "choices": [
      "Oui, dans toutes les structures",
      "Oui, mais seulement les années bissextiles",
      "Non : il faut vérifier les accords et les règles applicables",
      "Non : son montant est tiré au sort"
    ],
    "correct": 2,
    "explanation": "Il n’existe pas de taux légal universel de 1 %. La contribution est fixée par accord d’entreprise. À défaut, son rapport à la masse salariale ne peut être inférieur à celui de l’année précédente. Vérifier aussi les dispositions conventionnelles applicables.",
    "slides": "",
    "sources": [
      {
        "label": "Code du travail — L2312-81",
        "url": "https://code.travail.gouv.fr/code-du-travail/l2312-81"
      }
    ]
  },
  {
    "id": 23,
    "theme": "CSE dans une association",
    "text": "Une association employeuse d’au moins 50 salariés peut-elle écarter le budget de fonctionnement parce qu’elle est « sans but lucratif » ?",
    "choices": [
      "Non : le statut associatif ne supprime pas à lui seul les obligations du CSE",
      "Oui, toutes les associations sont dispensées",
      "Oui, si les bénévoles sont nombreux",
      "Oui, avec un mot d’excuse du président"
    ],
    "correct": 0,
    "explanation": "Une association employeuse de droit privé relève des règles du CSE dans les conditions légales. Ses comptes propres et les budgets du CSE sont distincts ; sa convention collective peut prévoir des moyens plus favorables.",
    "slides": "",
    "sources": [
      {
        "label": "Code du travail — L2311-1",
        "url": "https://code.travail.gouv.fr/code-du-travail/l2311-1"
      }
    ]
  },
  {
    "id": 24,
    "theme": "Les deux budgets du CSE",
    "text": "Le budget ASC est à sec. Peut-on payer directement la sortie au parc avec le budget de fonctionnement ?",
    "choices": [
      "Oui, si les élus promettent de travailler dans le bus",
      "Oui, les deux budgets sont interchangeables",
      "Oui, avec une facture intitulée « réunion »",
      "Non : respecter l’affectation et les règles des éventuels transferts"
    ],
    "correct": 3,
    "explanation": "Les deux budgets ont des finalités distinctes. Des transferts d’excédents annuels sont possibles sous conditions, après délibération, avec des plafonds et des restrictions. Cela n’autorise pas à imputer librement une dépense ASC au fonctionnement.",
    "slides": "",
    "sources": [
      {
        "label": "Code du travail — L2315-61",
        "url": "https://code.travail.gouv.fr/code-du-travail/l2315-61"
      }
    ]
  }
];
