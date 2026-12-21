import {
  articles,
  questions,
  position,
  prompts,
  anomalies,
  decisions,
  forms,
  sections,
  type Answers,
} from './model';
import ui from './eco.module.css';
export function Cards({
  a,
  save,
  tab,
  i,
  go,
}: {
  a: Answers;
  save: (a: Answers) => void;
  tab: number;
  i: number;
  go: (t: number, i: number) => void;
}) {
  const put = (k: string, v: string) => save({ ...a, [k]: v });
  const field = (k: string, label: string, rows = 3) => (
    <label key={k}>
      {label}
      <textarea
        rows={rows}
        value={a[k] || ''}
        onChange={(e) => put(k, e.target.value)}
      />
    </label>
  );
  const choice = (k: string, choices: string[], label: string) => (
    <div role="group" aria-label={label} className={ui.choice}>
      {choices.map((v) => (
        <button key={v} aria-pressed={a[k] === v} onClick={() => put(k, v)}>
          {v}
        </button>
      ))}
    </div>
  );
  if (tab === 0)
    return (
      <>
        <small>Projet de règlement intérieur du CSE · Article {i + 1}</small>
        <h2>{articles[i][0]}</h2>
        <blockquote className={ui.quote}>{articles[i][1]}</blockquote>
        <details>
          <summary>Contexte de la négociation</summary>Le site compte 286
          salariés. Aucun accord ne précise le fonctionnement du CSE. Les élus
          ont ajouté la clause sur les repas sans en discuter avec l’employeur.
        </details>
        {choice('d' + i, decisions, 'Décision sur cet article')}
        {field('j' + i, 'Justifiez votre choix', 2)}
        {a['d' + i] === decisions[1] &&
          field('r' + i, 'Proposez une nouvelle rédaction', 2)}
      </>
    );
  if (tab === 1) {
    const count = Number(a.count) || 1;
    function remove(i: number) {
      const next: Answers = { ...a, count: String(count - 1) };
      for (let n = i; n < count; n++)
        anomalies.forEach((_, j) => {
          const key = 'm' + n + '-' + j;
          if (n === count - 1) delete next[key];
          else next[key] = a['m' + (n + 1) + '-' + j] || '';
        });
      save(next);
    }
    return (
      <>
        <small>Boîte de réception · Mardi 12 janvier 2027 à 18 h 42</small>
        <h2>Convocation du 14 janvier</h2>
        <div className={ui.mail}>
          <strong>Antoine Delmas, directeur général</strong>　→　Membres
          titulaires du CSE
          <p>Bonjour,</p>
          <p>
            Rendez-vous jeudi à 9 h, salle Paddock. J’ai arrêté seul l’ordre du
            jour ci-dessous. Vous découvrirez le dossier technique en séance.
          </p>
          <ol>
            <li>Approbation du procès-verbal de décembre</li>
            <li>
              Réorganisation de l’atelier composites pour les essais de février.
              Vote de l’avis du CSE.
            </li>
            <li>Adoption du règlement intérieur du CSE</li>
            <li>Questions diverses</li>
          </ol>
          <small>Aucune pièce jointe</small>
        </div>
        {Array.from({ length: count }, (_, n) => (
          <div className={ui.row} key={n}>
            <small>#{n + 1}</small>
            {anomalies.map((x, j) => field('m' + n + '-' + j, x))}
            {count > 1 && (
              <button
                aria-label={'Supprimer la ligne ' + (n + 1)}
                onClick={() => {
                  if (confirm('Supprimer cette observation ?')) remove(n);
                }}
              >
                ×
              </button>
            )}
          </div>
        ))}
        <button onClick={() => put('count', String(count + 1))}>
          ＋ Ajouter une anomalie
        </button>
      </>
    );
  }
  if (tab === 2)
    return (
      <>
        <small>Messagerie interne · 6 janvier 2027</small>
        <h2>Deux demandes en attente</h2>
        <div className={ui.thread}>
          <div>
            <strong>Sarah Lambert · Secrétaire du CSE</strong>
            <p>
              Je demande l’inscription de la consultation annuelle sur la
              politique sociale, absente depuis 2024, et d’une prise de position
              sur la suppression de la prime de déplacement.
            </p>
          </div>
          <div>
            <strong>Antoine Delmas · Président du CSE</strong>
            <p>
              La politique sociale attendra la fin de la saison. Pour la prime,
              vous aurez les questions diverses.
            </p>
          </div>
        </div>
        {field('q' + i, questions[i], 4)}
      </>
    );
  if (tab === 3)
    return (
      <>
        <small>Réunion du 14 janvier 2027 · Prime de déplacement</small>
        <h2>{position[i]}</h2>
        <blockquote className={ui.quote}>
          La direction prévoit de supprimer la prime de déplacement des
          techniciens qui accompagnent l’écurie sur les circuits dès le 1er
          février. Les élus veulent exprimer leur désaccord en séance.
        </blockquote>
        {i === 0 ? (
          <>
            {choice('form', forms, 'Forme de l’intervention')}
            {a.form === forms[3] && field('other', 'Précisez la démarche', 1)}
          </>
        ) : (
          <small>{a.form === forms[3] ? a.other : a.form}</small>
        )}
        {field('p' + i, prompts[i], 5)}
      </>
    );
  return (
    <>
      <small>Alpine Racing Technologies · Cas fictif</small>
      <h2>Restitution du groupe</h2>
      {sections(a).map((section, n) => (
        <details key={section.title} open={n === 10} className={ui.summary}>
          <summary>{section.title}</summary>
          <p>{section.prompt}</p>
          {section.fields.map((f, j) => (
            <div key={f}>
              <strong>{f}</strong>
              <p>{section.values[j] || 'Non renseigné'}</p>
            </div>
          ))}
          <button onClick={() => go(n < 8 ? 0 : n - 7, n < 8 ? n : 0)}>
            Modifier
          </button>
        </details>
      ))}
    </>
  );
}
