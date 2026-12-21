import { useState } from 'react';
import {
  type Answers,
  dates,
  financial,
  social,
  inventory,
  fmt,
  chosen,
  ratios,
  opinion,
  votes,
  sections,
  result,
  review,
} from './model';
import s from '../eco-01/eco.module.css';
import ui from './finance.module.css';
import styles from '../reclassement/style.module.css';
function Numbers({ rows }: { rows: typeof financial }) {
  return (
    <div className={ui.table}>
      <table>
        <thead>
          <tr>
            <th>Indicateur</th>
            <th>2024</th>
            <th>2025</th>
            <th>2026</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, ...values]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              {values.map((v, k) => (
                <td key={k}>{fmt(v)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function Cards({
  a,
  save,
  tab,
  i,
  go,
  download,
  busy,
}: {
  a: Answers;
  save: (next: Answers) => void;
  tab: number;
  i: number;
  go: (t: number, i?: number) => void;
  download: () => void;
  busy: boolean;
}) {
  const [focus, setFocus] = useState(0);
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
  const analysis = sections(a);
  const notes = (n: number) => (
    <details className={s.summary}>
      <summary>Revoir mes notes · {analysis[n].title}</summary>
      {analysis[n].fields.map((x, j) => (
        <p key={x}>
          <strong>{x}</strong>
          <br />
          {analysis[n].values[j] || 'Non renseigné'}
        </p>
      ))}
    </details>
  );
  if (tab === 0)
    return (
      <>
        <small>Consultation annuelle · 286 salariés · Site unique</small>
        <h2>
          {i ? 'Faut-il attendre le 12 juillet ?' : 'Le courriel de la DRH'}
        </h2>
        <div className={s.mail}>
          <strong>Claire Vasseur　·　Mercredi 9 juin 2027</strong>
          <p>
            Les comptes 2026 sont disponibles dans la BDESE. Je considère la
            consultation ouverte ce jour. Nous vous proposons de rendre votre
            avis le lundi 12 juillet, avant la décision du groupe sur le
            simulateur.
          </p>
        </div>
        <p>
          Nous sommes le 15 juin. Aucun accord ne fixe les délais de
          consultation ni le contenu de la BDESE. Le comité envisage une
          expertise.
        </p>
        {!i ? (
          <>
            <div className={ui.dates}>
              {dates.map((v, k) => (
                <label key={v}>
                  {v}
                  <input
                    type="date"
                    value={a['date' + k] || ''}
                    onChange={(e) => put('date' + k, e.target.value)}
                  />
                </label>
              ))}
            </div>
            <aside>
              Pour ce premier calcul, retenez l’hypothèse de la DRH. Vous
              examinerez ensuite le contenu de la base.
            </aside>
          </>
        ) : (
          <>
            {notes(0)}
            {field(
              'risk',
              'Quel risque présente la date proposée pour rendre l’avis ?',
            )}
            {field(
              'actions',
              'L’ordre du jour de la réunion du 22 juin sera arrêté le 18. Que demandez-vous avant cette date ?',
            )}
          </>
        )}
      </>
    );
  if (tab === 1)
    return !i ? (
      <>
        <small>
          Base de données économiques, sociales et environnementales
        </small>
        <h2>Que manque-t-il au dossier ?</h2>
        <p>
          Ouvrez une rubrique pour préciser les compléments utiles. La direction
          a classé tous les documents confidentiels sans indiquer de durée.
        </p>
        {inventory.map(([name, desc], k) => (
          <details className={s.summary} key={name}>
            <summary>
              {name}
              {a['need' + k]?.trim() ? ' ✓' : ''}
            </summary>
            <p>{desc}</p>
            {field('need' + k, 'Informations à demander et justification', 2)}
          </details>
        ))}
      </>
    ) : (
      <>
        <h2>Écrire à la direction</h2>
        <div className={ui.memo}>
          {review(a) || 'Aucun complément noté dans les rubriques.'}
        </div>
        {field(
          'delay',
          'Le délai a-t-il commencé à courir ? Expliquez votre analyse.',
        )}
        {field('letter', 'Votre courriel à Claire Vasseur', 5)}
        {field(
          'recours',
          'Quelle démarche engager si la direction ne répond pas ?',
          2,
        )}
      </>
    );
  if (tab === 2) {
    const selected = chosen(a);
    const table = (
      <Numbers
        rows={selected.map(([name, , v]) => [name + ' (%)', v[0], v[1], v[2]])}
      />
    );
    if (i < 2)
      return (
        <>
          <small>Relevé de Julien Moreau · Trésorier du CSE</small>
          <h2>
            {i ? 'Emploi et conditions de travail' : 'Les comptes de l’écurie'}
          </h2>
          <p>
            {i
              ? 'Les effectifs moyens sont en équivalents temps plein (ETP). Les heures supplémentaires incluent les week-ends de course.'
              : 'Montants en milliers d’euros. Le nouveau simulateur coûterait 4 800 k€. Les redevances sont déjà comptabilisées en charges.'}
          </p>
          <Numbers rows={i ? social : financial} />
        </>
      );
    if (i === 2)
      return (
        <>
          <h2>Quels ratios retenir ?</h2>
          <p>
            Sélectionnez au moins trois ratios. Comparez leur évolution sur
            trois ans.
          </p>
          <div className={ui.picks}>
            {ratios.map(([name, formula], k) => (
              <label key={name}>
                <input
                  type="checkbox"
                  checked={!!a['ratio' + k]}
                  onChange={(e) =>
                    put('ratio' + k, e.target.checked ? 'yes' : '')
                  }
                />
                {name}
                <small>{formula} × 100</small>
              </label>
            ))}
          </div>
          <p aria-live="polite">{selected.length} sur 5 sélectionnés</p>
          {!!selected.length && table}
          {field('ratios', 'Que révèlent ces évolutions ?', 2)}
        </>
      );
    const k = i - 3;
    return (
      <>
        <small>Signal {k + 1} sur 4</small>
        <h2>Interroger la direction</h2>
        <div className={s.choice}>
          {['Comptes', 'Données sociales', 'Mes ratios'].map((x, n) => (
            <button
              key={x}
              aria-pressed={focus === n}
              onClick={() => setFocus(n)}
            >
              {x}
            </button>
          ))}
        </div>
        {focus === 2 ? (
          selected.length ? (
            table
          ) : (
            <button onClick={() => go(2, 2)}>Sélectionner des ratios</button>
          )
        ) : (
          <Numbers rows={focus ? social : financial} />
        )}
        {field(
          'signal' + k,
          'Quel signal retenez-vous ? Citez les chiffres.',
          2,
        )}
        {field(
          'question' + k,
          'Quelle question précise posez-vous à Thomas Mercier, directeur financier ?',
          2,
        )}
      </>
    );
  }
  if (tab === 3)
    return (
      <>
        <small>Réserve spéciale de participation · Montants en k€</small>
        <h2>
          {i ? 'Et si le bénéfice changeait ?' : 'Pourquoi aucun versement ?'}
        </h2>
        <p>
          Le résultat net comptable est de 720 k€. Pour le calcul, Thomas
          Mercier fournit les données suivantes.
        </p>
        <div className={ui.metrics}>
          {[
            'Bénéfice fiscal net',
            'Capitaux propres',
            'Salaires',
            'Valeur ajoutée',
          ].map((v, k) => (
            <div key={v}>
              {v}
              <strong>{fmt([800, 18000, 15600, 30000][k])} k€</strong>
            </div>
          ))}
        </div>
        <p>Formule légale retenue pour le cas fictif</p>
        <div className={s.mail}>
          ½ × (bénéfice fiscal net − 5 % des capitaux propres) × salaires /
          valeur ajoutée
        </div>
        {!i ? (
          <>
            <button onClick={() => put('calc', 'yes')}>
              Calculer la réserve 2026
            </button>
            {a.calc && (
              <p role="status">
                Réserve 2026 ⋅ {result('800')} (plancher à zéro)
              </p>
            )}
          </>
        ) : (
          <>
            <label>
              Testez un bénéfice de 1 900 k€, puis votre propre hypothèse (en
              k€)
              <input
                className={ui.amount}
                inputMode="decimal"
                value={a.b || ''}
                onChange={(e) => put('b', e.target.value)}
              />
            </label>
            <p role="status">
              Réserve simulée ⋅{' '}
              {result(a.b) ||
                (a.b ? 'Saisissez un nombre' : 'En attente de saisie')}
            </p>
            {field(
              'finding',
              'Comment l’expliquez-vous aux salariés ? Que souhaitez-vous vérifier ?',
            )}
          </>
        )}
      </>
    );
  if (tab === 4)
    return (
      <>
        <small>Projet d’avis · Exercice 2026</small>
        <h2>{opinion[i]}</h2>
        {(i === 0 || i === 1) && notes(i)}
        {i === 2 && (
          <>
            {notes(2)}
            {notes(3)}
            {notes(4)}
          </>
        )}
        {i === 4 && (
          <div className={s.choice}>
            {votes.map((v) => (
              <button
                key={v}
                aria-pressed={a.vote === v}
                onClick={() => put('vote', v)}
              >
                {v}
              </button>
            ))}
          </div>
        )}
        {field(
          'p' + i,
          [
            'Sur quoi et dans quelles conditions le CSE a-t-il été consulté ?',
            'Les éléments fournis permettent-ils de rendre un avis éclairé ?',
            'Quels constats chiffrés fondent votre position ?',
            'Première proposition concrète',
            'Pourquoi le comité recommande-t-il cette position ?',
          ][i],
          5,
        )}
        {i === 3 && field('alt', 'Deuxième proposition concrète')}
        {i === 4 &&
          field('follow', 'Quel suivi demandez-vous à la direction ?')}
      </>
    );
  return (
    <>
      <small>Restitution du groupe · Cas fictif</small>
      <h2>Votre avis et vos travaux</h2>
      {analysis.map(({ title, prompt, fields, values }, n) => (
        <details className={s.summary} key={title} open={n === 5}>
          <summary>{title}</summary>
          <p>{prompt}</p>
          {fields.map((v, k) => (
            <div key={v}>
              <strong>{v}</strong>
              <p>{values[k] || 'Non renseigné'}</p>
            </div>
          ))}
          <button
            onClick={() => go([0, 1, 2, 2, 3, 4][n], [0, 0, 2, 3, 0, 0][n])}
          >
            Modifier
          </button>
        </details>
      ))}
      <p>
        Ratios choisis : {chosen(a).length} sur 5. Signaux avec question :{' '}
        {
          Array.from(
            { length: 4 },
            (_, j) => a['signal' + j]?.trim() && a['question' + j]?.trim(),
          ).filter(Boolean).length
        }{' '}
        sur 4.
      </p>
      <button className={styles.primary} disabled={busy} onClick={download}>
        Exporter l’avis seul · PDF
      </button>
    </>
  );
}
