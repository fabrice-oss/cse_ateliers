import { meeting, subject, steps, opinionData, type Answers } from './opinion';
import s from './style.module.css';
export default function OpinionCards({
  index,
  a,
  change,
  download,
  busy,
  go,
}: {
  index: number;
  a: Answers;
  change: (id: string, value: string) => void;
  download: () => void;
  busy: boolean;
  go: (i: number) => void;
}) {
  const negative = a.decision === 'Défavorable';
  const { blocks, title, missing } = opinionData(a);
  function field(
    id: string,
    label: string,
    example: string,
    rows = 3,
    required = false,
  ) {
    return (
      <label>
        {label}
        {required ? ' *' : ''}
        <textarea
          required={required}
          rows={rows}
          value={a[id] || ''}
          placeholder={example}
          onChange={(e) => change(id, e.target.value)}
        />
      </label>
    );
  }
  return (
    <>
      <small>{index === 3 ? 'Échange avec le salarié' : meeting}</small>
      <h2>{index === 4 ? title : steps[index]}</h2>
      {index === 0 && (
        <>
          <p>{subject}</p>
          <fieldset className={s.decision}>
            <legend>
              Quel avis le CSE rend-il sur les possibilités présentées par la
              direction ? *
            </legend>
            {['Favorable', 'Défavorable'].map((choice) => (
              <label key={choice}>
                <input
                  type="radio"
                  name="decision"
                  value={choice}
                  checked={a.decision === choice}
                  onChange={() => change('decision', choice)}
                />
                {choice}
              </label>
            ))}
          </fieldset>
          {field(
            '5-0',
            'Éléments examinés',
            'Indiquez les documents étudiés, les postes envisagés et les éventuelles informations manquantes.',
          )}
        </>
      )}
      {index === 1 && (
        <>
          <p>
            Expliquez ce qui justifie votre avis
            {a.decision ? ' ' + a.decision.toLowerCase() : ''}. Appuyez-vous sur
            les tâches réelles, les indications du médecin du travail et les
            démarches de la direction.
          </p>
          {field(
            '6-0',
            'Motifs de l’avis',
            'Pour chaque constat, précisez son effet sur les possibilités de reclassement.',
            7,
            true,
          )}
          <aside>
            Concentrez-vous sur les capacités de travail et les aménagements
            possibles. Ne reprenez pas le diagnostic médical.
          </aside>
        </>
      )}
      {index === 2 && (
        <>
          {field(
            'proposals',
            negative
              ? 'Quelles alternatives le CSE propose-t-il ?'
              : 'Propositions et conditions de mise en œuvre',
            'Précisez le poste ou l’aménagement proposé, les moyens nécessaires et les raisons de cette proposition.',
            4,
            negative,
          )}
          {field(
            'followup',
            'Suites demandées à la direction',
            'Quelle réponse attendez-vous, de qui et pour quelle échéance ?',
          )}
          {field(
            'vote',
            'Résultat du vote sur le texte de l’avis (facultatif)',
            'Voix pour le texte, voix contre le texte et abstentions',
            1,
          )}
          {field(
            'signatory',
            'Pour le CSE (facultatif)',
            'Nom et fonction du signataire',
            1,
          )}
        </>
      )}
      {index === 3 && (
        <>
          <p>
            Cette réponse figure dans le rapport de l’atelier, séparément de
            l’avis adressé à la direction.
          </p>
          {field(
            '7-0',
            'Que répondez-vous à M. A. ?',
            'Expliquez la position des élus et les prochaines démarches.',
            6,
          )}
        </>
      )}
      {index === 4 && (
        <>
          <div className={s.paper}>
            {blocks.map(([label, value]) => (
              <div key={label}>
                <h3>{label}</h3>
                <p>{value}</p>
              </div>
            ))}
          </div>
          {missing.length > 0 && (
            <aside role="status">
              Pour finaliser l’avis, complétez {missing.join(', ')}.
            </aside>
          )}
          <div className={s.review}>
            {steps.slice(0, 3).map((step, i) => (
              <button key={step} onClick={() => go(i)}>
                {step}
              </button>
            ))}
            <button
              disabled={busy || missing.length > 0}
              className={s.primary}
              onClick={download}
            >
              Télécharger l’avis seul en PDF
            </button>
          </div>
        </>
      )}
    </>
  );
}
