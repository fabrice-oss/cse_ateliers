import { useState, useEffect } from 'react';
import {
  type Answers,
  subjects,
  criteria,
  cells,
  letter,
  position,
  work,
  stage,
  sections,
  roles,
} from './model';
import s from '../eco-01/eco.module.css';
import style from '../reclassement/style.module.css';
import ui from './dialogue.module.css';
export function Timer({ visible }: { visible: boolean }) {
  const [left, setLeft] = useState(720),
    [end, setEnd] = useState(0);
  useEffect(() => {
    if (!end) return;
    const tick = () => {
      const next = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(next);
      if (!next) setEnd(0);
    };
    const handle = setInterval(tick, 300);
    return () => clearInterval(handle);
  }, [end]);
  if (!visible) return null;
  return (
    <div className={ui.clock}>
      <strong role="timer">
        {left
          ? String(Math.floor(left / 60)).padStart(2, '0') +
            ':' +
            String(left % 60).padStart(2, '0')
          : 'Temps écoulé'}
      </strong>
      <button
        disabled={!left}
        onClick={() => setEnd(end ? 0 : Date.now() + 1000 * left)}
      >
        {end ? 'Pause' : left === 720 ? 'Démarrer la réunion' : 'Reprendre'}
      </button>
      <button
        onClick={() => {
          setEnd(0);
          setLeft(720);
        }}
      >
        Réinitialiser
      </button>
    </div>
  );
}
const context = [
  'Le 5 octobre 2027, Antoine Delmas annonce « Performance 2028 » sans remettre de dossier. Il veut négocier les contreparties dès lundi et consulter le CSE « quand le planning sera fixé ». L’entreprise compte 286 salariés sur un seul site.',
  'Deux syndicats représentatifs ont désigné chacun un délégué. Technique (56 % des voix exprimées en faveur des syndicats représentatifs) veut arrêter le projet. Mobilités (44 %) y voit une occasion de recruter. Que se passe-t-il si un seul signe ?',
  'Le trésorier Julien Moreau dispose de 5 400 € sur le budget de fonctionnement. En 2026, le comité a transféré une partie de son excédent aux activités sociales et culturelles. Un cabinet habilité propose une mission à 32 000 € HT. Aucun accord n’aménage les délais.',
  'Le 5 octobre, Mehdi Benali s’emporte : « Vous êtes prêts à épuiser tout l’atelier pour gagner trois jours sur les essais ! » Le directeur clôt la séance puis exige que Sarah retire cette phrase du procès-verbal.',
  'Projet de tract : « Ils ont déjà tout décidé en secret. Demain, tout le monde travaillera la nuit. On arrêtera chaque machine s’il le faut ! »',
  'Un élu a diffusé sur le fil interne la cadence et le prix de pièces réservées au prototype, présentés comme confidentiels par le directeur. La direction exige désormais des courriers recommandés.',
  'Le premier lot doit être prêt le 15 janvier 2028. La délégation doit présenter une position commune, malgré les divergences syndicales.',
  'Au-delà du choix entre deux et trois équipes, sur quels paramètres pouvez-vous agir ?',
  'Formulez deux compromis. Chaque engagement de votre délégation dépend d’une contrepartie précise.',
  'Rédigez uniquement ce que vous souhaitez partager avec les interlocuteurs à la sortie de la réunion.',
];
export function Cards({
  brief,
  a,
  save,
  tab,
  i,
  go,
  download,
  busy,
}: {
  brief?: string;
  a: Answers;
  save: (next: Answers) => void;
  tab: number;
  i: number;
  go: (t: number, i?: number) => void;
  download: () => void;
  busy: boolean;
}) {
  const put = (k: string, v: string) => save({ ...a, [k]: v });
  const field = (k: string, label: string, rows = 2) => (
    <label key={k}>
      {label}
      <textarea
        rows={rows}
        value={a[k] || ''}
        onChange={(e) => put(k, e.target.value)}
      />
    </label>
  );
  const choice = (k: string, list: string[], label: string) => (
    <div role="group" aria-label={label} className={s.choice}>
      {list.map((x) => (
        <button key={x} aria-pressed={a[k] === x} onClick={() => put(k, x)}>
          {x}
        </button>
      ))}
    </div>
  );
  const summary = (n: number) => {
    const page = sections(a)[n];
    return (
      <details key={n} className={s.summary}>
        <summary>{page.title}</summary>
        {page.fields.map((x, k) => (
          <div key={x}>
            <strong>{x}</strong>
            <p>{page.values[k] || 'Non renseigné'}</p>
          </div>
        ))}
      </details>
    );
  };
  if (tab === 0) {
    if (i === subjects.length)
      return (
        <>
          <small>
            {subjects.filter((_, j) => a['cell' + j]).length} sur 7 classés
          </small>
          <h2>Votre matrice de décision</h2>
          <p>
            Cliquez sur un sujet pour revoir sa position ou la démarche
            proposée.
          </p>
          <div className={ui.matrix}>
            {[...cells, 'À classer'].map((c, k) => (
              <div key={c}>
                <strong>{c}</strong>
                {subjects.map(([name], j) =>
                  position(a, j) === c ? (
                    <button key={j} onClick={() => go(0, j)}>
                      {letter(j)} · {name}
                    </button>
                  ) : null,
                )}
                {!subjects.some((_, j) => position(a, j) === c) && <p>—</p>}
                {k === 4 && <small>Hors classement</small>}
              </div>
            ))}
          </div>
        </>
      );
    const urgent = a['cell' + i] === cells[4];
    return (
      <>
        <small>Performance 2028　 /　 Sujet {letter(i)}</small>
        <h2>{subjects[i][0]}</h2>
        <blockquote className={s.quote}>{subjects[i][1]}</blockquote>
        <div className={ui.matrix}>
          {cells.map((c, k) => (
            <button
              key={c}
              aria-pressed={a['cell' + i] === c}
              className={k === 4 ? ui.wide : ''}
              onClick={() => put('cell' + i, c)}
            >
              {c}
            </button>
          ))}
        </div>
        {field(
          'channel' + i,
          urgent
            ? 'Quelle action immédiate et quels interlocuteurs ?'
            : 'Par quel canal intervenir et auprès de qui ?',
          1,
        )}
        {field(
          'why' + i,
          i === 2 || i === 3
            ? 'Justifiez votre choix. Un règlement amiable est-il adapté ?'
            : 'Justifiez la priorité et indiquez la prochaine étape.',
        )}
        <button onClick={() => go(0, subjects.length)}>
          Voir la matrice →
        </button>
      </>
    );
  }
  if (tab === 4) {
    if (i === 0)
      return (
        <>
          <small>25 min · Répartition des rôles, réunion et échange</small>
          <h2>Qui joue quel rôle ?</h2>
          <p>
            Formez une délégation de trois personnes face à la direction. Le
            formateur peut jouer les deux responsables. Les autres participants
            observent.
          </p>
          {roles.map(([name, desc]) => (
            <details key={name} className={s.summary}>
              <summary>{name}</summary>
              <p>{desc}</p>
            </details>
          ))}
          {brief && (
            <details className={s.summary}>
              <summary>Formateur · Consignes privées de la direction</summary>
              <p>{brief}</p>
            </details>
          )}
        </>
      );
    if (i === 1)
      return (
        <>
          <small>Concertation · 12 minutes</small>
          <h2>La réunion commence</h2>
          <blockquote className={s.quote}>
            « Les essais approchent. Si vous écartez l’équipe de nuit, comment
            livrons-nous les pièces le 15 janvier ? »
          </blockquote>
          <p>
            La délégation présente ses demandes. Avant de conclure, reformulez
            les engagements et les points en suspens.
          </p>
          {[8, 9, 10].map(summary)}
          <p>
            Les observateurs peuvent ouvrir la grille dès maintenant. Le compte
            à rebours est facultatif.
          </p>
          <button onClick={() => go(4, 2)}>
            Ouvrir la grille d’observation
          </button>
        </>
      );
    const j = i - 2;
    return (
      <>
        <small>Grille d’observation · Critère {j + 1} sur 7</small>
        <h2>{criteria[j]}</h2>
        {choice('mark' + j, ['Oui', 'Non', 'Non observé'], 'Observation')}
        {field('example' + j, 'Notez un exemple précis entendu ou observé.', 4)}
        <p>
          {criteria.filter((_, k) => a['mark' + k]).length} critères renseignés
          sur 7
        </p>
      </>
    );
  }
  if (tab === 5 && i === 1)
    return (
      <>
        <small>Débriefing · 20 minutes</small>
        <h2>Restitution du groupe</h2>
        <p>
          Qu’est-ce qui a fait évoluer la discussion ? Que feriez-vous autrement
          ?
        </p>
        {summary(12)}
        <div className={s.choice}>
          <button onClick={() => go(5, 0)}>Modifier le relevé</button>
          <button className={style.primary} disabled={busy} onClick={download}>
            Exporter le relevé seul · PDF
          </button>
        </div>
        <h3>Travaux internes du groupe</h3>
        {Array.from({ length: 12 }, (_, n) => summary(n))}
        <aside>
          Le PDF complet inclut le mandat interne et les observations. Pour
          partager uniquement les engagements, choisissez le relevé seul.
        </aside>
      </>
    );
  const n = stage(tab, i);
  const [title, fields] = work[n];
  return (
    <>
      <small>
        {n === 9 ? 'Fin de réunion' : 'Préparation en groupe · 35 min'}
      </small>
      <h2>{title}</h2>
      <blockquote className={s.quote}>{context[n]}</blockquote>
      {n === 0 && (
        <p>
          Pour chaque registre, précisez ce que font la direction, le CSE et les
          délégués syndicaux, et à quel moment.
        </p>
      )}
      {n <= 2 && (
        <details className={s.summary}>
          <summary>Rappel du projet industriel</summary>
          <p>{subjects[0][1]}</p>
        </details>
      )}
      {fields.map((label, k) =>
        field('w' + n + '-' + k, label, fields.length === 1 ? 5 : 2),
      )}
      {n === 9 && (
        <button onClick={download} disabled={busy}>
          Exporter le relevé seul · PDF
        </button>
      )}
    </>
  );
}
