import {
  labels,
  meeting,
  steps,
  votes,
  prepare,
  type Answers,
  type Case,
} from './model';
import styles from '../reclassement/style.module.css';
import s from './lescar.module.css';

function Table({ rows }: { rows: string[][] }) {
  return (
    <div className={s.table} tabIndex={0}>
      <table>
        <thead>
          <tr>
            {rows[0].map((c) => (
              <th key={c}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.slice(1).map((row) => (
            <tr key={row[0]}>
              <th scope="row">{row[0]}</th>
              {row.slice(1).map((c, j) => (
                <td key={j}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function Cards({
  d,
  a,
  save,
  tab,
  i,
  go,
  download,
  busy,
}: {
  d: Case;
  a: Answers;
  save: (a: Answers) => void;
  tab: number;
  i: number;
  go: (t: number, i?: number) => void;
  download: () => void;
  busy: boolean;
}) {
  const { questions, axes, requests, complete, analysed, opinion, missing } =
    prepare(d, a);
  function field(key: string, label: string, rows = 3, hint = '') {
    return (
      <label key={key}>
        {label}
        <textarea
          rows={rows}
          placeholder={hint}
          value={a[key] || ''}
          onChange={(e) => save({ ...a, [key]: e.target.value })}
        />
      </label>
    );
  }
  const paragraphs = (lines: string[]) =>
    lines.map((line, j) => <p key={j}>{line}</p>);
  if (tab === 0)
    return (
      <>
        <small>1 h 30 · Groupes de 3 ou 4 élus</small>
        <h2>Le plan « Lescar 2029 »</h2>
        {paragraphs(d.context)}
        <aside>
          {d.group}
          <br />
          {d.timing}
        </aside>
      </>
    );
  if (tab === 1)
    return (
      <>
        <small>Lescar · Dossier de consultation</small>
        <h2>
          {
            [
              'Convocation et note de la direction',
              'Les sept axes du plan',
              'Effectifs et prévisions de la BDESE',
              'Propos de la direction en réunion',
              'Trame de l’avis motivé',
              'Grille d’analyse du plan',
            ][i]
          }
        </h2>
        {i === 0 && paragraphs(d.invitation)}
        {i === 1 && <Table rows={d.plan} />}
        {i === 2 && (
          <>
            <Table rows={d.bdese} />
            <p>{d.note}</p>
          </>
        )}
        {i === 3 && paragraphs(d.meeting)}
        {i === 4 && (
          <>
            {paragraphs(d.outline)}
            <button onClick={() => go(5, 0)}>Rédiger l’avis →</button>
          </>
        )}
        {i === 5 && (
          <>
            <Table
              rows={[
                d.grid,
                ...axes.map((row) => [
                  row.title,
                  ...row.values.map((v) => v || '—'),
                ]),
              ]}
            />
            <button onClick={() => go(3, 0)}>
              Remplir la grille par axe →
            </button>
          </>
        )}
      </>
    );
  if (tab === 2)
    return (
      <>
        <h2>{questions[i].title}</h2>
        <p>{questions[i].prompt}</p>
        {field(
          'q' + i,
          [
            'Votre réponse',
            'Votre réponse',
            'Informations manquantes et synthèse',
            'Priorités du groupe',
            'Participation au vote, transmission et suites',
          ][i],
          5,
        )}
        {i >= 2 && (
          <button onClick={() => go(i + 1)}>
            {
              ['Ouvrir la grille', 'Préparer la réunion', 'Rédiger l’avis'][
                i - 2
              ]
            }{' '}
            →
          </button>
        )}
      </>
    );
  if (tab === 3)
    return (
      <>
        <small>
          {d.plan[i + 1][2]} · {analysed} axes renseignés sur 7
        </small>
        <h2>{axes[i].title}</h2>
        <p>{axes[i].prompt}</p>
        <details>
          <summary>Consulter les prévisions de la BDESE</summary>
          <Table rows={d.bdese} />
        </details>
        <div className={s.grid}>
          {axes[i].fields.map((label, j) =>
            field('axis' + i + '-' + j, label, 3),
          )}
        </div>
        <button onClick={() => go(1, 5)}>Voir toute la grille</button>
      </>
    );
  if (tab === 4) {
    function reorder(to: number) {
      const next = { ...a };
      labels.forEach((_, j) => {
        const x = 'ask' + i + '-' + j,
          y = 'ask' + to + '-' + j;
        next[x] = a[y] || '';
        next[y] = a[x] || '';
      });
      save(next);
      go(4, to);
    }
    return (
      <>
        <small>{complete} questions préparées · 8 minimum</small>
        <h2>Priorité {i + 1}</h2>
        <div className={s.tools}>
          <button disabled={!i} onClick={() => reorder(i - 1)}>
            ↑ Monter
          </button>
          <button
            disabled={i === requests.length - 1}
            onClick={() => reorder(i + 1)}
          >
            ↓ Descendre
          </button>
          <button
            onClick={() => {
              save({ ...a, count: String(requests.length + 1) });
              go(4, requests.length);
            }}
          >
            + Ajouter une question
          </button>
        </div>
        <details>
          <summary>
            Retrouver les questions de la grille et les propos de la direction
          </summary>
          {axes.map(
            (row) =>
              row.values[3] && (
                <p key={row.title}>
                  <strong>{row.title}</strong> — {row.values[3]}{' '}
                  <button
                    onClick={() => {
                      const key = 'ask' + i + '-0';
                      save({
                        ...a,
                        [key]: [a[key], row.values[3]]
                          .filter(Boolean)
                          .join('\n'),
                      });
                    }}
                  >
                    Ajouter à la question {i + 1}
                  </button>
                </p>
              ),
          )}
          {paragraphs(d.meeting)}
        </details>
        <div className={s.grid}>
          {labels.map((label, j) => field('ask' + i + '-' + j, label, 4))}
        </div>
      </>
    );
  }
  return (
    <>
      <small>{meeting}</small>
      <h2>{i === 6 ? opinion.title : steps[i]}</h2>
      {i < 6 && <p>{d.outline[i].replace(/^\d+\.\s*/, '')}</p>}
      {i === 0 && (
        <>
          <aside>
            La réunion de décembre a eu lieu et la BDESE a été complétée.
            Distinguez les informations du dossier des précisions données en
            séance.
          </aside>
          {field('procedure', 'Déroulement de la consultation', 5)}
        </>
      )}
      {i === 1 && (
        <>
          <details>
            <summary>Relire les échanges avec la direction</summary>
            {requests.map(
              (row, k) =>
                row.values[0] && (
                  <p key={k}>
                    {k + 1}. {row.values[0]} —{' '}
                    {row.values[3] || 'Réponse non renseignée'}
                    <br />
                    {row.values[2]}
                  </p>
                ),
            )}
          </details>
          {field('information', 'Appréciation du CSE', 5)}
        </>
      )}
      {i === 2 && (
        <>
          <p>
            Les analyses saisies dans la grille sont reprises dans l’avis.
            Sélectionnez un axe pour le modifier.
          </p>
          <div className={s.tools}>
            {axes.map((row, k) => (
              <button key={k} onClick={() => go(3, k)}>
                {row.title} {row.values.slice(0, 3).some(Boolean) ? '✓' : ''}
              </button>
            ))}
          </div>
          {field('impact', 'Synthèse des conséquences pour les salariés', 4)}
        </>
      )}
      {i === 3 && (
        <>
          {field('alt1', 'Première orientation alternative', 3)}
          {field('alt2', 'Deuxième orientation alternative', 3)}
          {field('more', 'Autres propositions (facultatif)', 2)}
        </>
      )}
      {i === 4 &&
        field('follow', 'Engagements, échéances et indicateurs de suivi', 6)}
      {i === 5 && (
        <>
          <fieldset className={styles.decision}>
            <legend>Sens de l’avis</legend>
            {['Favorable', 'Défavorable', 'Favorable avec réserves'].map(
              (v) => (
                <label key={v}>
                  <input
                    type="radio"
                    name="decision"
                    checked={v === a.decision}
                    onChange={() => save({ ...a, decision: v })}
                  />
                  {v}
                </label>
              ),
            )}
          </fieldset>
          {field('reason', 'Motivation de l’avis', 4)}
          {a.decision === 'Favorable avec réserves' &&
            field('conditions', 'Réserves à lever')}
          <div className={s.vote}>
            {votes.map((v, j) => (
              <label key={v}>
                {v}
                <input
                  type="number"
                  min={0}
                  step={1}
                  value={a['vote' + j] || ''}
                  onChange={(e) => {
                    if (/^\d*$/.test(e.target.value))
                      save({ ...a, ['vote' + j]: e.target.value });
                  }}
                />
              </label>
            ))}
          </div>
          {field(
            'signature',
            'Date de la séance et signataire (facultatif)',
            1,
          )}
        </>
      )}
      {i === 6 && (
        <>
          <div className={styles.paper}>
            {opinion.fields.map((label, j) => (
              <div key={label}>
                <h3>{label}</h3>
                <p>{opinion.values[j] || 'À compléter'}</p>
              </div>
            ))}
          </div>
          {missing.length > 0 && (
            <aside>
              À compléter pour finaliser l’avis — {missing.join(', ')}.
            </aside>
          )}
          {complete < 8 && (
            <p>
              Préparation de la réunion · {complete} questions complètes sur 8
              demandées.
            </p>
          )}
          <div className={styles.review}>
            {steps.slice(0, 6).map((label, k) => (
              <button key={label} onClick={() => go(5, k)}>
                {label}
              </button>
            ))}
            <button
              disabled={busy || !!missing.length}
              className={styles.primary}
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
