import { useState, useRef, useEffect } from 'react';
import {
  months,
  categories,
  hours,
  source,
  when,
  type Entry,
  type Card,
} from './programme';
import { inspectionThemes, activityTitle } from './inspections';
import s from './planner.module.css';

const pad = (n: number) => String(n).padStart(2, '0');
const date = (e: Entry, year: number) =>
  e.day ? year + '-' + pad(e.month + 1) + '-' + pad(+e.day) : '';
const blank = (month: number, day: string): Entry => ({
  id: '',
  month,
  day,
  key: '',
  name: '',
  subject: '',
  people: '',
  lead: '',
  time: '',
  docs: '',
  result: '',
  notes: '',
});
const names = [...categories, 'Activité libre'];
const steps = ['Catégorie', 'Type', 'Détails', 'Confirmation'];
type Props = {
  year: number;
  month: number;
  setMonth: (m: number) => void;
  items: Entry[];
  cards: Card[];
  save: (entries: Entry[]) => void;
  validate: () => void;
};
export default function Planner({
  year,
  month,
  setMonth,
  items,
  cards,
  save,
  validate,
}: Props) {
  const [draft, start] = useState<Entry | null>(null);
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const length = new Date(year, month + 1, 0).getDate();
  const events = items.filter((e) => e.month === month && e.day);
  const pending = items.filter((e) => e.month < 0 || !e.day);
  const [drag, setDrag] = useState('');
  function event(e: Entry) {
    return (
      <button
        key={e.id}
        className={s.event}
        draggable
        onDragStart={(ev) => {
          ev.dataTransfer.setData('text/plain', e.id);
          setDrag(e.id);
        }}
        onDragEnd={() => setDrag('')}
        onClick={() => start(e)}
      >
        {(!e.day || e.month < 0) && (
          <b>{e.month < 0 ? 'Sans date' : months[e.month]} · </b>
        )}
        {hours(e) && <strong>{hours(e)} · </strong>}
        {activityTitle(e)}
        {e.poster && ' · ' + e.poster}
        {e.subject && <span>{e.subject}</span>}
      </button>
    );
  }
  return (
    <div className={s.planner}>
      <div className={s.head}>
        <div>
          <button
            aria-label="Mois précédent"
            disabled={!month}
            onClick={() => setMonth(month - 1)}
          >
            ‹
          </button>
          <select
            aria-label="Mois affiché"
            value={month}
            onChange={(ev) => setMonth(+ev.target.value)}
          >
            {months.map((m, i) => (
              <option key={m} value={i}>
                {m} {year}
              </option>
            ))}
          </select>
          <button
            aria-label="Mois suivant"
            disabled={month === 11}
            onClick={() => setMonth(month + 1)}
          >
            ›
          </button>
        </div>
        <span>
          {events.length} activité{events.length === 1 ? '' : 's'} ce mois
        </span>
        <button className={s.add} onClick={() => start(blank(month, ''))}>
          ＋ Ajouter une activité
        </button>
      </div>
      <div className={s.calendar}>
        {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map((d) => (
          <strong key={d}>{d}</strong>
        ))}
        {Array.from(
          { length: Math.ceil((offset + length) / 7) * 7 },
          (_, i) => {
            const n = i - offset + 1;
            if (n < 1 || n > length) return <div key={i} className={s.empty} />;
            const day = String(n);
            const list = events.filter((e) => +e.day === n);
            return (
              <div
                key={i}
                className={s.day}
                onDragOver={(ev) => {
                  if (drag) ev.preventDefault();
                }}
                onDrop={(ev) => {
                  ev.preventDefault();
                  if (drag)
                    save(
                      items.map((e) =>
                        e.id === drag ? { ...e, month, day } : e,
                      ),
                    );
                  setDrag('');
                }}
              >
                <button
                  aria-label={'Ajouter le ' + n + ' ' + months[month]}
                  onClick={() => start(blank(month, day))}
                >
                  {n}
                </button>
                {list.map(event)}
              </div>
            );
          },
        )}
      </div>
      {pending.length > 0 && (
        <details className={s.pending}>
          <summary>Sans date précise ({pending.length})</summary>
          {pending.map(event)}
        </details>
      )}
      <div className={s.end}>
        <button
          className={s.validate}
          disabled={!items.some((e) => e.month >= 0)}
          onClick={validate}
        >
          Valider mon calendrier →
        </button>
      </div>
      {draft && (
        <Wizard
          year={year}
          initial={draft}
          cards={cards}
          close={() => start(null)}
          remove={() => {
            save(items.filter((e) => e.id !== draft.id));
            start(null);
          }}
          submit={(e) => {
            save(
              e.id
                ? items.map((item) => (item.id === e.id ? e : item))
                : [...items, { ...e, id: crypto.randomUUID() }],
            );
            if (e.month >= 0) setMonth(e.month);
            start(null);
          }}
        />
      )}
    </div>
  );
}

function Wizard({
  year,
  initial,
  cards,
  close,
  remove,
  submit,
}: {
  year: number;
  initial: Entry;
  cards: Card[];
  close: () => void;
  remove: () => void;
  submit: (e: Entry) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [e, set] = useState(initial);
  const [cat, choose] = useState(
    cards.find((c) => c.key === initial.key)?.cat ?? -1,
  );
  const [info, showInfo] = useState<Card | null>(null);
  const sheet = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (info) sheet.current?.showModal();
  }, [info]);
  const [step, next] = useState(initial.id ? 2 : 0);
  const [consult, ask] = useState(!!initial.consultation);
  const card = cards.find((c) => c.key === e.key);
  const group = cards.filter((c) => c.cat === cat);
  const change = (changes: Partial<Entry>) => set({ ...e, ...changes });
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  useEffect(() => {
    if (ref.current) {
      ref.current.scrollTop = 0;
      ref.current.querySelector('h2')?.focus();
    }
  }, [step]);
  function select(c: Card, inspectionCode?: string) {
    if (c.key !== e.key) {
      set({
        ...blank(e.month < 0 && !c.event ? 0 : e.month, e.day),
        id: e.id,
        key: c.key,
        name: c.key === 'custom' ? '' : c.name,
        inspectionCode,
        ssct: c.key === 'ssct',
      });
      ask(false);
    } else change({ inspectionCode });
    next(2);
  }
  const title = [
    'Que souhaitez-vous programmer ?',
    names[cat < 0 ? categories.length : cat],
    e.key === 'custom' ? 'Activité libre' : e.name,
    'Confirmer la programmation',
  ][step];
  return (
    <dialog
      className={s.wizard}
      ref={ref}
      onCancel={close}
      aria-labelledby="step-title"
    >
      <button className={s.close} aria-label="Fermer" onClick={close}>
        ×
      </button>
      <div className={s.steps}>
        {steps.map((label, i) => (
          <span
            key={label}
            aria-current={step === i ? 'step' : undefined}
            data-done={step > i}
          >
            {step > i ? '✓' : i + 1} {label}
          </span>
        ))}
      </div>
      <section key={step} className={s.stage}>
        <h2 id="step-title" tabIndex={-1}>
          {title}
        </h2>
        {step < 2 && (
          <p>
            {e.month < 0
              ? 'Sans date'
              : [e.day, months[e.month], year].join(' ')}
          </p>
        )}
        {step === 0 && (
          <div className={s.categories}>
            {names.map((name, i) => {
              const id = i === categories.length ? -1 : i;
              return (
                cards.some((c) => c.cat === id) && (
                  <button
                    key={id}
                    onClick={() => {
                      choose(id);
                      next(1);
                    }}
                  >
                    {name}
                  </button>
                )
              );
            })}
          </div>
        )}
        {step === 1 &&
          group.map((c) => (
            <div key={c.key} className={s.choice}>
              {c.key === 'inspect' ? (
                <label>
                  Thème d’inspection
                  <select
                    defaultValue=""
                    onChange={(ev) => {
                      if (ev.target.value) select(c, ev.target.value);
                    }}
                  >
                    <option value="">Choisir parmi les 18 thèmes</option>
                    {inspectionThemes.map((t) => (
                      <option key={t.code} value={t.code}>
                        {t.code} · {t.name}
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                <button onClick={() => select(c)}>
                  {c.name} <span>›</span>
                </button>
              )}
              <button
                type="button"
                className={s.info}
                aria-haspopup="dialog"
                aria-label={'Fiche pratique ' + c.name}
                onClick={() => showInfo(c)}
              >
                ⓘ
              </button>
            </div>
          ))}
        {step < 2 && (
          <div className={s.actions}>
            {step === 1 && <button onClick={() => next(0)}>← Retour</button>}
          </div>
        )}
        {step === 2 && (
          <form
            onSubmit={(ev) => {
              ev.preventDefault();
              if (
                e.name.trim() &&
                (e.month < 0 ||
                  !e.endTime ||
                  (e.startTime && e.endTime > e.startTime))
              )
                next(3);
            }}
          >
            {e.key === 'custom' && (
              <label>
                Intitulé
                <input
                  required
                  pattern=".*\S.*"
                  value={e.name}
                  onChange={(ev) => change({ name: ev.target.value })}
                />
              </label>
            )}
            {e.key === 'inspect' && (
              <>
                <b>{activityTitle(e)}</b>
                <p>
                  {
                    inspectionThemes.find((t) => t.code === e.inspectionCode)
                      ?.goal
                  }
                </p>
                <label>
                  Zone à inspecter
                  <input
                    value={e.subject}
                    onChange={(ev) => change({ subject: ev.target.value })}
                  />
                </label>
              </>
            )}
            {e.key === 'poster' && (
              <label>
                Nom de l’affiche INRS
                <input
                  value={e.poster || ''}
                  onChange={(ev) => change({ poster: ev.target.value })}
                />
                <a
                  href="https://www.inrs.fr/publications/affiches"
                  target="_blank"
                  rel="noreferrer"
                >
                  Consulter les affiches de l’INRS ↗
                </a>
              </label>
            )}
            {(card?.event || e.key === 'custom' || initial.month < 0) && (
              <label>
                <input
                  type="checkbox"
                  checked={e.month < 0}
                  onChange={(ev) =>
                    change({
                      month: ev.target.checked
                        ? -1
                        : Math.max(initial.month, 0),
                      day: ev.target.checked ? '' : initial.day,
                    })
                  }
                />{' '}
                Préparer sans fixer de date
              </label>
            )}
            {e.month >= 0 && (
              <label>
                Date de l’activité
                <input
                  type="date"
                  required
                  min={year + '-01-01'}
                  max={year + '-12-31'}
                  value={date(e, year)}
                  onChange={(ev) => {
                    const [, m, d] = ev.target.value.split('-');
                    change({
                      month: m ? +m - 1 : e.month,
                      day: d ? String(+d) : '',
                    });
                  }}
                />
              </label>
            )}
            {e.month >= 0 && (
              <div className={s.extra}>
                <label>
                  Heure de début
                  <input
                    type="time"
                    value={e.startTime || ''}
                    required={!!e.endTime}
                    onChange={(ev) => change({ startTime: ev.target.value })}
                  />
                </label>
                <label>
                  Heure de fin
                  <input
                    type="time"
                    value={e.endTime || ''}
                    onChange={(ev) => change({ endTime: ev.target.value })}
                  />
                </label>
              </div>
            )}
            {e.month >= 0 &&
              e.startTime &&
              e.endTime &&
              e.endTime <= e.startTime && (
                <p role="alert">Choisissez une heure de fin après le début.</p>
              )}
            {card?.cat === 0 && (
              <>
                {e.key !== 'ssct' && (
                  <div className={s.question}>
                    La SSCT sera-t-elle abordée ?
                    {[true, false].map((v) => (
                      <button
                        type="button"
                        key={String(v)}
                        aria-pressed={!!e.ssct === v}
                        onClick={() => change({ ssct: v })}
                      >
                        {v ? 'Oui' : 'Non'}
                      </button>
                    ))}
                  </div>
                )}
                <div className={s.question}>
                  Une consultation est-elle prévue ?
                  {[true, false].map((v) => (
                    <button
                      type="button"
                      key={String(v)}
                      aria-pressed={consult === v}
                      onClick={() => {
                        ask(v);
                        if (!v)
                          change({
                            consultation: undefined,
                            consultationName: undefined,
                          });
                      }}
                    >
                      {v ? 'Oui' : 'Non'}
                    </button>
                  ))}
                </div>
                {consult && (
                  <label>
                    Consultation
                    <select
                      required
                      value={e.consultation || ''}
                      onChange={(ev) =>
                        change({
                          consultation: ev.target.value,
                          consultationName: cards.find(
                            (c) => c.key === ev.target.value,
                          )?.name,
                        })
                      }
                    >
                      <option value="">Choisir une consultation</option>
                      {cards
                        .filter((c) => c.cat === 1)
                        .map((c) => (
                          <option key={c.key} value={c.key}>
                            {c.name}
                          </option>
                        ))}
                    </select>
                  </label>
                )}
              </>
            )}
            <label>
              Observations supplémentaires
              <textarea
                rows={3}
                value={e.notes}
                onChange={(ev) => change({ notes: ev.target.value })}
              />
            </label>
            <div className={s.actions}>
              <button type="button" onClick={() => next(1)}>
                ← Retour
              </button>
              {e.id && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm('Supprimer cette activité ?')) remove();
                    }}
                  >
                    Supprimer
                  </button>
                  <button
                    type="button"
                    onClick={() => change({ id: '', day: '' })}
                  >
                    Dupliquer
                  </button>
                </>
              )}
              <button className={s.add}>Continuer →</button>
            </div>
          </form>
        )}
        {step === 3 && (
          <>
            <div className={s.recap}>
              <strong>
                {e.month < 0
                  ? 'Sans date'
                  : [when(e) + ' ' + year, hours(e)]
                      .filter(Boolean)
                      .join(' · ')}
              </strong>
              <p>{activityTitle(e)}</p>
              {e.poster && <p>{e.poster}</p>}
              {e.key === 'inspect' && e.subject && <p>Zone · {e.subject}</p>}
              {e.notes && <p>Observations supplémentaires · {e.notes}</p>}
            </div>
            <div className={s.actions}>
              <button onClick={() => next(2)}>← Modifier</button>
              <button
                className={s.add}
                onClick={() => submit({ ...e, name: e.name.trim() })}
              >
                {e.id
                  ? 'Enregistrer les modifications'
                  : e.month < 0
                    ? 'Enregistrer sans date'
                    : 'Ajouter au calendrier'}
              </button>
            </div>
          </>
        )}
      </section>
      <dialog
        ref={sheet}
        className={s.sheet}
        aria-labelledby="info-heading"
        onCancel={(ev) => ev.stopPropagation()}
        onClose={() => showInfo(null)}
      >
        {info && (
          <>
            <button
              type="button"
              className={s.close}
              aria-label="Fermer la fiche"
              onClick={() => sheet.current?.close()}
            >
              ×
            </button>
            <small>FICHE PRATIQUE</small>
            <h2 id="info-heading">{info.name}</h2>
            <p>{info.how}</p>
            <div className={s.recap}>{info.rule}</div>
            {info.ref && (
              <a href={source(info.ref)} target="_blank" rel="noreferrer">
                Code du travail · {info.ref} ↗
              </a>
            )}
            <div className={s.actions}>
              <button className={s.add} onClick={() => sheet.current?.close()}>
                Retour au choix
              </button>
            </div>
          </>
        )}
      </dialog>
    </dialog>
  );
}
