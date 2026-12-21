import type source from './dossier.json';
import { prepare, type Answers } from './model';
import s from '../reclassement/style.module.css';
import ui from '../lescar-2029/lescar.module.css';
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
  d: typeof source;
  a: Answers;
  save: (a: Answers) => void;
  tab: number;
  i: number;
  go: (t: number, i?: number) => void;
  download: () => void;
  busy: boolean;
}) {
  const { questions, grid, parts, agenda, points } = prepare(d, a);
  if (tab === 0)
    return (
      <>
        <small>Étude de cas · 1 h · Groupes de 3 ou 4</small>
        <h2>Des consultations qui n’arrivent jamais</h2>
        {d.context.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <aside>
          Lecture · 10 min — Analyse · 25 min — Rédaction · 10 min — Restitution
          et débriefing · 15 min
        </aside>
      </>
    );
  if (tab === 1) {
    if (i < 2)
      return (
        <>
          <h2>{d.docs[i].name}</h2>
          <div className={s.paper}>
            {d.docs[i].body.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </>
      );
    return (
      <>
        <h2>Suivi des réunions 2026</h2>
        <small>Tableau tenu par la secrétaire</small>
        <div className={ui.table}>
          <table>
            <thead>
              <tr>
                {[
                  'Réunion',
                  'Ordre du jour reçu le',
                  'Points inscrits',
                  'SSCT',
                  'Observations des élus',
                ].map((x) => (
                  <th key={x}>{x}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {d.rows.map((row) => (
                <tr key={row[0]}>
                  {row.map((x, j) => (
                    <td key={j}>{x}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>
    );
  }
  if (tab === 5)
    return (
      <>
        <div className={s.paper}>
          <small>{agenda.prompt}</small>
          <h2>{agenda.title}</h2>
          {agenda.fields.map((x, j) => (
            <div key={x}>
              <h3>{x}</h3>
              <p style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                {agenda.values[j] || 'Non renseigné'}
              </p>
            </div>
          ))}
        </div>
        <div className={ui.tools}>
          <button onClick={() => go(4, 0)}>Modifier l’ordre du jour</button>
          <button className={s.primary} disabled={busy} onClick={download}>
            Exporter l’ordre du jour seul · PDF paysage
          </button>
        </div>
      </>
    );
  const n = points.length;
  const point = tab === 4 && i > 0 && i <= n;
  const item = tab === 2 ? questions[i] : tab === 3 ? grid[i] : parts[i];
  const prefix =
    tab === 2
      ? 'q' + i
      : tab === 3
        ? 'g' + i
        : i === 0
          ? 'head'
          : point
            ? 'p' + (i - 1)
            : 'end';
  function update(list: string[][], target: number) {
    const next: Answers = { ...a, count: String(list.length) };
    for (const k of Object.keys(next)) if (/^p\d+-/.test(k)) delete next[k];
    list.forEach((row, j) =>
      row.forEach((v, k) => (next['p' + j + '-' + k] = v)),
    );
    save(next);
    go(4, target);
  }
  function shift(delta: number) {
    const rows = points.map((p) => p.values);
    const [row] = rows.splice(i - 1, 1);
    rows.splice(i - 1 + delta, 0, row);
    update(rows, i + delta);
  }
  return (
    <>
      {tab === 4 && <small>Ordre du jour · Réunion du 15 décembre 2026</small>}
      <h2>{tab === 3 ? item.prompt : item.title}</h2>
      {tab === 2 && <p>{item.prompt}</p>}
      {item.fields.map((label, j) => (
        <label key={label}>
          {label}
          <textarea
            rows={item.fields.length === 1 ? 6 : 2}
            value={item.values[j]}
            onChange={(e) => save({ ...a, [prefix + '-' + j]: e.target.value })}
          />
        </label>
      ))}
      {tab === 2 && i === 3 && (
        <button onClick={() => go(4, 0)}>Rédiger l’ordre du jour →</button>
      )}
      {point && (
        <div className={ui.tools}>
          <button
            className={s.primary}
            onClick={() => update([...points.map((p) => p.values), []], n + 1)}
          >
            + Ajouter un point
          </button>
          <button disabled={i === 1} onClick={() => shift(-1)}>
            Avancer ce point
          </button>
          <button disabled={i === n} onClick={() => shift(1)}>
            Reculer ce point
          </button>
          {n > 1 && (
            <button
              onClick={() => {
                if (confirm('Supprimer ce point ?'))
                  update(
                    points.filter((_, j) => j !== i - 1).map((p) => p.values),
                    Math.min(i, n - 1),
                  );
              }}
            >
              Supprimer ce point
            </button>
          )}
        </div>
      )}
    </>
  );
}
