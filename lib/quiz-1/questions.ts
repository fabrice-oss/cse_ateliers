// Support CNFCE : diapositives 1 à 136. Références vérifiées le 12 octobre 2026.
import type { Question } from './types';
export const QUIZ_VERSION = 2;
export const questions: Question[] = [
  {
    "id": 1,
    "theme": "Mise en place et missions du CSE",
    "slides": "14–20, 29",
    "text": "Une entreprise compte 35 salariés depuis deux ans. La direction affirme : « Le CSE, oui ; la santé au travail, à partir de 50 ! » Quelle réponse est juste ?",
    "choices": [
      "Le CSE existe, mais ses missions se limitent aux réclamations salariales avant 50 salariés.",
      "Le CSE doit être mis en place et contribue déjà à la santé, à la sécurité et aux conditions de travail.",
      "Le CSE devient obligatoire à 50 salariés ; avant, sa création dépend d’un accord.",
      "Le CSE exerce à 35 salariés toutes les consultations économiques prévues à partir de 50."
    ],
    "correct": 1,
    "explanation": "Le seuil de mise en place est de 11 salariés pendant 12 mois consécutifs. Dans les entreprises de 11 à 49 salariés, le CSE présente les réclamations, contribue à la prévention et réalise des enquêtes AT/MP. Ses attributions diffèrent de celles des entreprises d’au moins 50 salariés. La santé au travail n’attend donc pas le cinquantième badge ! La formule du support limitant les missions aux seules réclamations doit être nuancée.",
    "sources": [
      {
        "label": "Code du travail · L. 2311-2",
        "url": "https://code.travail.gouv.fr/code-du-travail/l2311-2"
      },
      {
        "label": "Code du travail · L. 2312-5",
        "url": "https://code.travail.gouv.fr/code-du-travail/l2312-5"
      }
    ]
  },
  {
    "id": 2,
    "theme": "CSE et CSSCT",
    "slides": "20–23",
    "text": "Dans une entreprise de 180 salariés, hors établissement à risques particuliers, aucun accord ni décision de l’inspection n’impose de CSSCT. Qui traite les questions SSCT ?",
    "choices": [
      "Le CSE attend la création d’une CSSCT avant de mener toute action SSCT.",
      "La CSSCT est automatiquement obligatoire dès 50 salariés, même sans accord.",
      "Le service de prévention et de santé au travail reprend toutes les missions des élus.",
      "Le CSE exerce ses attributions SSCT ; l’absence de commission ne les supprime pas."
    ],
    "correct": 3,
    "explanation": "La CSSCT est obligatoire notamment à partir de 300 salariés et dans certains établissements à risques. En dessous de ce seuil, elle peut être instituée par accord ou imposée par l’inspecteur du travail. Le CSE conserve ses attributions en santé, sécurité et conditions de travail. La commission est un mode d’organisation du travail des élus, pas un permis de s’intéresser à la prévention.",
    "sources": [
      {
        "label": "Code du travail · L. 2315-36",
        "url": "https://code.travail.gouv.fr/code-du-travail/l2315-36"
      },
      {
        "label": "Code du travail · L. 2315-37",
        "url": "https://code.travail.gouv.fr/code-du-travail/l2315-37"
      },
      {
        "label": "Code du travail · L. 2312-8",
        "url": "https://code.travail.gouv.fr/code-du-travail/l2312-8"
      }
    ]
  },
  {
    "id": 3,
    "theme": "Représentants de proximité",
    "slides": "25–30",
    "text": "Une entreprise multisite souhaite des représentants de proximité. La direction propose de leur donner un titre et de « voir les moyens plus tard ». Quel cadre faut-il rechercher ?",
    "choices": [
      "Un accord d’entreprise précisant leur nombre, leurs missions, leur désignation et leurs moyens de fonctionnement.",
      "Une note de service fixant seulement leur nom, les moyens étant automatiquement identiques à ceux des élus titulaires.",
      "Une élection indépendante du CSE, renouvelée tous les ans dans chaque site.",
      "Le règlement intérieur du CSE suffit, même si aucun accord d’entreprise ne les prévoit."
    ],
    "correct": 0,
    "explanation": "L’article L. 2313-7 prévoit leur mise en place par accord d’entreprise. Celui-ci définit les attributions, les modalités de désignation et de fonctionnement, notamment les heures de délégation. Ils sont membres du CSE ou désignés par lui et leur mandat se termine avec celui des élus. Un titre sur une signature électronique ne crée ni mission précise ni moyens pour l’exercer.",
    "sources": [
      {
        "label": "Code du travail · L. 2313-7",
        "url": "https://code.travail.gouv.fr/code-du-travail/l2313-7"
      }
    ]
  },
  {
    "id": 4,
    "theme": "Les cinq enjeux de la prévention",
    "slides": "37–39, 63–70",
    "text": "Après des agressions, une équipe souffre, les remplacements se multiplient et l’accueil du public se dégrade. Quel raisonnement le CSE doit-il privilégier ?",
    "choices": [
      "Limiter le dossier aux arrêts de travail, seuls effets objectivement mesurables.",
      "Choisir un enjeu unique pour éviter de mélanger santé, organisation et finances.",
      "Croiser les conséquences humaines, sociales, économiques, juridiques et sociétales pour argumenter la prévention.",
      "Traiter uniquement la réputation de la structure, qui résume les autres conséquences."
    ],
    "correct": 2,
    "explanation": "Les cinq enjeux se complètent. La souffrance relève de l’humain, les tensions du collectif du social, les remplacements de l’économique et les effets sur le public du sociétal. Le respect des obligations constitue l’enjeu juridique. Le CSE gagne à relier les conséquences à des mesures concrètes. Un tableau Excel peut aider à chiffrer ; il ne mesure pas à lui seul la santé d’une équipe.",
    "sources": [
      {
        "label": "Code du travail · L. 4121-1",
        "url": "https://code.travail.gouv.fr/code-du-travail/l4121-1"
      }
    ]
  },
  {
    "id": 5,
    "theme": "Coûts et indicateurs",
    "slides": "35, 40–48",
    "text": "Le tableau de bord n’affiche aucun accident avec arrêt cette année. Pourtant, les presque-accidents et les remplacements augmentent. Quelle conclusion est la plus solide ?",
    "choices": [
      "La prévention fonctionne : l’absence d’arrêt suffit à démontrer l’absence de risque.",
      "Il faut croiser les accidents, les signaux du terrain et les coûts de désorganisation avant de conclure.",
      "Les coûts indirects peuvent être ignorés puisque les cotisations financent tous les effets des accidents.",
      "Les presque-accidents doivent être retirés du bilan pour ne pas fausser les statistiques AT/MP."
    ],
    "correct": 1,
    "explanation": "Un indicateur de résultat ne décrit pas toute l’exposition au risque. Les alertes, presque-accidents, retards et temps de réorganisation éclairent le travail réel. Le CSE peut demander une analyse par activité et vérifier les actions engagées. Les coûts indirects existent même sans nouvelle cotisation immédiatement visible. Le voyant « zéro accident » est utile, mais ce n’est pas un certificat d’invulnérabilité.",
    "sources": []
  },
  {
    "id": 6,
    "theme": "Tarification AT/MP",
    "slides": "40, 46–48",
    "text": "Une entreprise de 80 salariés, au régime général hors Alsace-Moselle et sans tarification particulière, veut comprendre son taux AT/MP. Quel principe s’applique ?",
    "choices": [
      "Un taux mixte, combinant une part collective et une part liée à la sinistralité de l’entreprise.",
      "Un taux individuel fondé exclusivement sur ses propres sinistres.",
      "Un taux collectif identique pour toutes les entreprises françaises, quelle que soit leur activité.",
      "Un taux fixé par le CSE chaque année selon son budget de fonctionnement."
    ],
    "correct": 0,
    "explanation": "Dans le cas général, les entreprises de 20 à 149 salariés relèvent de la tarification mixte. La part individuelle augmente avec l’effectif. La prévention a donc un intérêt humain et économique, mais une baisse des accidents ne se traduit pas nécessairement par une baisse immédiate et équivalente du taux. Des règles particulières existent : il faut vérifier la situation de l’entreprise, pas seulement compter les chaises.",
    "sources": [
      {
        "label": "Assurance Maladie · Tarification mixte",
        "url": "https://www.ameli.fr/entreprise/votre-entreprise/cotisation-atmp/calcul-taux-atmp-moins-150-salaries"
      }
    ]
  },
  {
    "id": 7,
    "theme": "Accident de mission ou de trajet",
    "slides": "50–57",
    "text": "À 9 h, Léa chute à vélo en livrant un dossier pour son employeur. La veille, elle avait chuté sur son trajet habituel domicile-travail. Quelles qualifications faut-il envisager ?",
    "choices": [
      "Deux accidents de trajet, car tous deux se produisent hors des locaux.",
      "Deux accidents privés, car le vélo appartient à Léa.",
      "Accident de trajet pour la livraison ; accident du travail pour le déplacement domicile-travail.",
      "Accident du travail pour la livraison ; accident de trajet pour le déplacement domicile-travail, sous réserve des conditions de reconnaissance."
    ],
    "correct": 3,
    "explanation": "La finalité du déplacement compte davantage que le véhicule ou l’adresse de l’accident. La livraison répond à une mission professionnelle ; le trajet habituel domicile-travail relève du régime de l’accident de trajet lorsque ses conditions sont réunies. La caisse examine la reconnaissance. Un vélo n’est pas un critère juridique : il peut transporter aussi bien une mission qu’un retour à la maison.",
    "sources": [
      {
        "label": "Assurance Maladie · Travail, trajet et mission",
        "url": "https://www.ameli.fr/entreprise/vos-salaries/accident-travail-trajet/definition"
      }
    ]
  },
  {
    "id": 8,
    "theme": "Presque-accidents et travail réel",
    "slides": "50–52",
    "text": "Une charge tombe à quelques centimètres d’un salarié. Personne n’est blessé. Le responsable conclut : « Dossier clos, la chance a bien travaillé. » Quelle démarche est pertinente ?",
    "choices": [
      "Attendre un dommage corporel pour disposer d’un événement analysable.",
      "Exiger la reconnaissance d’un accident avec arrêt avant de proposer des mesures.",
      "Recueillir les faits, examiner manutention et organisation, puis suivre les mesures empêchant la répétition.",
      "Rappeler au salarié d’être attentif, sans examiner le matériel ni les contraintes de travail."
    ],
    "correct": 2,
    "explanation": "Ce presque-accident renseigne sur un scénario qui aurait pu causer un dommage grave. Il faut regarder les conditions de stockage, les équipements, les gestes possibles et les contraintes de l’activité, puis vérifier l’efficacité des mesures. L’absence de blessure ne dispense pas de prévenir. La chance a rendu service cette fois-ci ; elle n’a pas signé de contrat de maintenance.",
    "sources": [
      {
        "label": "Code du travail · L. 4121-2",
        "url": "https://code.travail.gouv.fr/code-du-travail/l4121-2"
      }
    ]
  },
  {
    "id": 9,
    "theme": "Maladies professionnelles",
    "slides": "59–62",
    "text": "Une maladie figure dans un tableau, mais une condition du tableau n’est pas remplie. Un élu affirme que « le dossier est automatiquement perdu ». Que répondre ?",
    "choices": [
      "La reconnaissance est impossible dès qu’une seule condition manque.",
      "Une reconnaissance complémentaire reste possible après avis du CRRMP si le lien direct avec le travail habituel est établi.",
      "Le médecin du travail peut accorder seul la reconnaissance en remplaçant la condition manquante.",
      "Le CSE peut voter une reconnaissance qui s’imposera ensuite à la CPAM."
    ],
    "correct": 1,
    "explanation": "Si toutes les conditions du tableau sont réunies, la maladie bénéficie d’une présomption d’origine professionnelle. Si une condition manque, le CRRMP peut être saisi dans la procédure complémentaire pour apprécier le lien direct avec le travail habituel. La caisse notifie la décision. Ne pas confondre cette situation avec une maladie hors tableau, soumise à d’autres conditions, notamment de gravité.",
    "sources": [
      {
        "label": "Assurance Maladie · Reconnaissance des maladies professionnelles",
        "url": "https://www.ameli.fr/assure/droits-demarches/maladie-accident-hospitalisation/maladie-professionnelle/maladie-professionnelle"
      }
    ]
  },
  {
    "id": 10,
    "theme": "Sources du droit",
    "slides": "24, 75, 77–81",
    "text": "Un accord d’entreprise diffère de la convention de branche. Deux élus s’opposent : « Le plus favorable gagne toujours ! » et « L’entreprise décide toujours ! » Quelle méthode adopter ?",
    "choices": [
      "Appliquer systématiquement le texte le plus ancien.",
      "Appliquer systématiquement le texte signé au niveau le plus proche du salarié.",
      "Identifier le sujet, les règles d’ordre public et le domaine de primauté applicable avant de comparer les garanties.",
      "Laisser le règlement intérieur de l’entreprise départager les deux textes."
    ],
    "correct": 2,
    "explanation": "L’articulation dépend de la matière. Certains domaines donnent priorité à la branche sous conditions, tandis que, dans les autres matières, l’accord d’entreprise peut prévaloir. Les règles d’ordre public restent à respecter. Les deux slogans sont donc trop généraux. Pour les élus, le bon réflexe est de vérifier le texte applicable, son champ et sa version avant de conclure.",
    "sources": [
      {
        "label": "Code du travail · L. 2253-1",
        "url": "https://code.travail.gouv.fr/code-du-travail/l2253-1"
      },
      {
        "label": "Code du travail · L. 2253-2",
        "url": "https://code.travail.gouv.fr/code-du-travail/l2253-2"
      },
      {
        "label": "Code du travail · L. 2253-3",
        "url": "https://code.travail.gouv.fr/code-du-travail/l2253-3"
      }
    ]
  },
  {
    "id": 11,
    "theme": "Prévention avant et après une alerte",
    "slides": "64–69, 88–91, 100–103",
    "text": "Après une alerte de harcèlement, l’employeur organise une enquête et une médiation. Il affirme avoir ainsi rempli toute son obligation de sécurité. Quel point le CSE doit-il examiner aussi ?",
    "choices": [
      "La prévention organisée avant l’alerte et les mesures immédiates réellement adaptées pour protéger les personnes.",
      "Le seul nombre de réunions de médiation : trois réunions suffisent à établir la conformité.",
      "La signature d’une décharge par les salariés, qui remplace la prévention collective.",
      "L’existence d’un arrêt maladie : sans arrêt, l’obligation de prévention ne s’applique pas."
    ],
    "correct": 0,
    "explanation": "L’arrêt Finimétal du 1er juin 2016 rappelle l’importance de vérifier à la fois la prévention préalable et la réaction immédiate adaptée. Information, formation, organisation et protection doivent être effectives. Une enquête ou une médiation ne prouve pas, à elle seule, que l’ensemble des obligations a été respecté. Le CSE peut demander quelles mesures ont été prises, à quelles dates et avec quel suivi.",
    "sources": [
      {
        "label": "Code du travail · L. 4121-1",
        "url": "https://code.travail.gouv.fr/code-du-travail/l4121-1"
      },
      {
        "label": "Cass. soc., 1er juin 2016, n° 14-19.702",
        "url": "https://www.legifrance.gouv.fr/juri/id/JURITEXT000032636211"
      }
    ]
  },
  {
    "id": 12,
    "theme": "Principes généraux de prévention",
    "slides": "89, 92–93",
    "text": "Un procédé expose à des vapeurs nocives. La direction propose uniquement de nouveaux masques, alors qu’un produit moins dangereux et un captage sont envisageables. Quelle priorité défendre ?",
    "choices": [
      "Conserver le procédé et demander aux salariés de signer une consigne supplémentaire.",
      "Choisir les masques les plus confortables : leur distribution clôt l’évaluation des risques.",
      "Remettre tout changement à plus tard jusqu’à la reconnaissance d’une maladie professionnelle.",
      "Étudier la suppression ou la réduction du danger à la source, puis la protection collective, avec les EPI nécessaires en complément."
    ],
    "correct": 3,
    "explanation": "Les principes généraux orientent vers l’évitement, la réduction à la source et le remplacement de ce qui est dangereux. Les protections collectives sont prioritaires sur les protections individuelles. Les EPI restent nécessaires selon les risques résiduels ou pendant la mise en place des mesures. Le masque n’est pas une gomme magique qui efface le risque du DUERP.",
    "sources": [
      {
        "label": "Code du travail · L. 4121-2",
        "url": "https://code.travail.gouv.fr/code-du-travail/l4121-2"
      }
    ]
  },
  {
    "id": 13,
    "theme": "DUERP et action de prévention",
    "slides": "70, 93",
    "text": "Un DUERP est soigneusement rangé, mais un nouveau procédé n’a pas été évalué et aucune action n’est suivie. Que doit demander le CSE pour en faire un outil utile ?",
    "choices": [
      "Un nouveau modèle de document, sans remettre en discussion les risques déjà décrits.",
      "La signature individuelle des salariés pour transférer la responsabilité de l’évaluation.",
      "Une évaluation actualisée du travail réel, la consultation du CSE sur le DUERP et ses mises à jour, puis des actions suivies.",
      "La validation préalable de chaque ligne par l’inspection du travail avant toute mesure."
    ],
    "correct": 2,
    "explanation": "Le document unique consigne les résultats de l’évaluation. Il doit accompagner les changements et déboucher sur des mesures concrètes. Le CSE contribue à l’évaluation et est consulté sur le DUERP et ses mises à jour ; il ne remplace pas l’employeur dans sa responsabilité. L’enjeu est de relier exposition, action, responsable et suivi. Un classeur parfaitement rangé peut encore contenir des risques mal traités.",
    "sources": [
      {
        "label": "Code du travail · L. 4121-3",
        "url": "https://code.travail.gouv.fr/code-du-travail/l4121-3"
      },
      {
        "label": "Code du travail · R. 4121-1",
        "url": "https://code.travail.gouv.fr/code-du-travail/r4121-1"
      }
    ]
  },
  {
    "id": 14,
    "theme": "Réorganisation et rôle du CSE",
    "slides": "33–34, 68, 95, 105–106",
    "text": "Une réorganisation prévoit des interventions isolées avec une assistance insuffisante. Le CSE rend un avis négatif. Quelle est la portée correcte de cet avis ?",
    "choices": [
      "Il doit documenter les risques et les mesures demandées ; une suspension judiciaire repose sur ses conditions propres, pas sur un veto du CSE.",
      "Il annule automatiquement le projet, comme un veto.",
      "Il transfère au CSE la responsabilité des risques si l’employeur poursuit le projet.",
      "Il ne peut porter que sur les effectifs, jamais sur les modalités de travail."
    ],
    "correct": 0,
    "explanation": "Le CSE doit étayer son analyse : situations d’isolement, délais d’assistance, moyens et conséquences sur la santé. Dans l’affaire Snecma, la suspension de l’organisation reposait sur les risques établis, non sur le seul avis négatif des représentants. L’employeur reste tenu de protéger les salariés. Un avis argumenté peut peser dans le dossier ; il ne constitue pas une télécommande d’arrêt automatique du projet.",
    "sources": [
      {
        "label": "Code du travail · L. 2312-8",
        "url": "https://code.travail.gouv.fr/code-du-travail/l2312-8"
      },
      {
        "label": "Cass. soc., 5 mars 2008, n° 06-45.888",
        "url": "https://www.legifrance.gouv.fr/juri/id/JURITEXT000018234005/"
      }
    ]
  },
  {
    "id": 15,
    "theme": "Faute inexcusable",
    "slides": "100–110",
    "text": "Un salarié est victime d’un accident du travail. Le danger était connu, mais les mesures nécessaires n’avaient pas été prises. Quel raisonnement correspond à la faute inexcusable de l’employeur ?",
    "choices": [
      "Déduire automatiquement la faute inexcusable de la seule gravité des blessures.",
      "Exiger la preuve que l’employeur souhaitait personnellement provoquer l’accident.",
      "Exclure cette faute dès qu’une consigne écrite existait, quelle que soit sa mise en œuvre.",
      "Rechercher la conscience effective ou attendue du danger et l’absence de mesures nécessaires pour en préserver le salarié."
    ],
    "correct": 3,
    "explanation": "La faute inexcusable ne se confond ni avec une intention de nuire ni avec la seule survenue d’un accident. Il faut examiner si l’employeur avait, ou aurait dû avoir, conscience du danger et s’il a pris les mesures nécessaires. Alertes, évaluation des risques et moyens réels sont des éléments utiles. Sa reconnaissance relève de la procédure compétente et peut ouvrir une indemnisation complémentaire.",
    "sources": [
      {
        "label": "INRS · La faute inexcusable de l’employeur",
        "url": "https://www.inrs.fr/media.html?refINRS=TS881page46"
      }
    ]
  },
  {
    "id": 16,
    "theme": "Responsabilités civile et pénale",
    "slides": "76, 87, 94, 104–110",
    "text": "Après un accident, la victime demande réparation et une infraction est recherchée. Un collègue pense qu’il faut « choisir un seul tribunal comme au restaurant ». Quelle distinction est correcte ?",
    "choices": [
      "La responsabilité civile sanctionne l’infraction ; la responsabilité pénale indemnise seulement la victime.",
      "La responsabilité civile vise la réparation ; la responsabilité pénale sanctionne une infraction, selon des conditions distinctes.",
      "Une indemnisation interdit ensuite toute recherche d’infraction pénale.",
      "Le CSE choisit par vote la responsabilité applicable à l’employeur."
    ],
    "correct": 1,
    "explanation": "Réparation du préjudice et sanction d’une infraction répondent à deux finalités différentes. Les deux dimensions peuvent concerner les mêmes faits sans obéir aux mêmes conditions. En AT/MP, la réparation relève d’un régime spécifique, avec notamment la possibilité d’une faute inexcusable. Un accident n’entraîne pas mécaniquement une condamnation pénale : les éléments de l’infraction doivent être établis.",
    "sources": [
      {
        "label": "INRS · Faute inexcusable et contentieux pénal",
        "url": "https://www.inrs.fr/media.html?refINRS=TS881page46"
      }
    ]
  },
  {
    "id": 17,
    "theme": "Délit d’entrave",
    "slides": "86, 112–120",
    "text": "La direction refuse volontairement de convoquer une réunion légalement obligatoire du CSE, malgré les rappels. Quelle analyse les élus doivent-ils retenir ?",
    "choices": [
      "Les faits peuvent caractériser une entrave au fonctionnement ; il faut établir les éléments légal, matériel et intentionnel.",
      "Tout désaccord entre élus et direction est automatiquement un délit d’entrave.",
      "Une entrave n’existe que si les élus prouvent une perte financière personnelle.",
      "Le refus est licite dès lors que la direction considère l’ordre du jour peu utile."
    ],
    "correct": 0,
    "explanation": "Une atteinte volontaire au fonctionnement régulier du CSE peut relever de l’article L. 2317-1. Les élus doivent conserver convocations, demandes et réponses pour établir les faits ; la qualification pénale appartient aux autorités compétentes. Il faut distinguer l’entrave à la constitution ou à la libre désignation des membres de l’entrave au fonctionnement, dont les peines prévues par cet article diffèrent.",
    "sources": [
      {
        "label": "Code du travail · L. 2317-1",
        "url": "https://code.travail.gouv.fr/code-du-travail/l2317-1"
      }
    ]
  },
  {
    "id": 18,
    "theme": "Heures de délégation",
    "slides": "118–119",
    "text": "Une procédure impose à un élu titulaire de faire autoriser chaque utilisation de son crédit d’heures par son responsable. Quelle réponse est la plus juste ?",
    "choices": [
      "L’autorisation est normale, puisque l’employeur paie les heures.",
      "L’employeur peut refuser toutes les heures utilisées pendant une période chargée.",
      "Une information peut organiser les absences, mais elle ne doit pas devenir une autorisation préalable ; la contestation relève du juge.",
      "L’élu n’a jamais aucune information à donner et l’employeur ne peut jamais contester l’utilisation des heures."
    ],
    "correct": 2,
    "explanation": "Les heures de délégation sont du temps de travail payé à l’échéance normale. L’employeur qui souhaite en contester l’usage saisit le juge judiciaire. Un dispositif d’information peut faciliter l’organisation, mais ne doit pas permettre de bloquer l’exercice du mandat. Un bon de délégation sert à informer, pas à demander un visa de sortie du bureau.",
    "sources": [
      {
        "label": "Code du travail · L. 2315-10",
        "url": "https://code.travail.gouv.fr/code-du-travail/l2315-10"
      }
    ]
  },
  {
    "id": 19,
    "theme": "Obligations des salariés",
    "slides": "97–99, 111, 126–130",
    "text": "Un salarié formé ignore une consigne de sécurité adaptée. La direction conclut que cela la décharge de toute obligation. Quelle analyse doit garder le CSE ?",
    "choices": [
      "La signature de la consigne transfère définitivement toute la responsabilité au salarié.",
      "Le salarié ne peut avoir aucune responsabilité puisqu’il travaille sous l’autorité de l’employeur.",
      "Tout manquement impose automatiquement un licenciement pour faute grave.",
      "Le salarié doit prendre soin de sa sécurité et de celle d’autrui ; son manquement ne supprime pas les obligations de l’employeur."
    ],
    "correct": 3,
    "explanation": "Le salarié agit selon sa formation, ses possibilités et les instructions reçues. Un manquement peut justifier une sanction proportionnée, appréciée dans son contexte. L’employeur doit néanmoins examiner formation, matériel, moyens et organisation ; l’article L. 4122-1 maintient le principe de sa responsabilité. Une signature atteste éventuellement une information, elle ne remplace pas des conditions permettant de travailler en sécurité.",
    "sources": [
      {
        "label": "Code du travail · L. 4122-1",
        "url": "https://code.travail.gouv.fr/code-du-travail/l4122-1"
      }
    ]
  },
  {
    "id": 20,
    "theme": "Droit de retrait",
    "slides": "131–136",
    "text": "Un salarié a un motif raisonnable de penser qu’une machine défectueuse présente un danger grave et imminent. Son responsable exige d’attendre l’accord du CSE. Que peut-il faire ?",
    "choices": [
      "Attendre le vote du CSE, obligatoire avant tout retrait individuel.",
      "Alerter immédiatement l’employeur et se retirer, sans autorisation préalable, en évitant de créer un nouveau danger grave et imminent pour autrui.",
      "Quitter son poste sans alerter, même si cela crée un nouveau danger grave pour ses collègues.",
      "Exercer le retrait uniquement après un premier accident démontrant la réalité du danger."
    ],
    "correct": 1,
    "explanation": "Le droit de retrait repose sur un motif raisonnable, apprécié au regard des circonstances ; il n’exige ni accident préalable ni certitude absolue. Le travailleur alerte immédiatement l’employeur. Il peut solliciter les élus, mais leur vote n’est pas une condition. Le retrait peut être individuel ou collectif et ne doit pas créer un nouveau danger grave et imminent pour autrui. Aucun formulaire ne doit devenir une salle d’attente face au danger.",
    "sources": [
      {
        "label": "Code du travail · L. 4131-1",
        "url": "https://code.travail.gouv.fr/code-du-travail/l4131-1"
      },
      {
        "label": "Code du travail · L. 4132-1",
        "url": "https://code.travail.gouv.fr/code-du-travail/l4132-1"
      }
    ]
  }
];
