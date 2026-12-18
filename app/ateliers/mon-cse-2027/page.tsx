'use client';
import { useEffect, useState, useRef } from 'react';
import WorkshopHeader from '../../workshop-header';
import {
  categories,
  colors,
  credit,
  fields,
  frame,
  fresh,
  library,
  lastOpenTab,
  months,
  review,
  sizes,
  sorted,
  source,
  statuses,
  topics,
  when,
  type Entry,
  type Plan,
  type Card,
} from './programme';
import s from './style.module.css';
import { inspectionThemes, activityTitle } from './inspections';
import introStyle from '../duerp-2027/atelier.module.css';
const tabs = [
  'Mon CSE',
  'Programmation',
  'Mon calendrier',
  'Vérification',
  'Mon rapport',
];
const choices = ['À vérifier', 'Oui', 'Non'];
const key = 'tatwin.programme2027.';
const stamp = () => crypto.randomUUID();
const days = (month: number) => new Date(2027, month + 1, 0).getDate();
const options = (values: string[]) =>
  values.map((v) => <option key={v}>{v}</option>);
function Reference({ code }: { code: string }) {
  return code ? (
    <a href={source(code)} target="_blank" rel="noreferrer">
      Code du travail · {code} ↗
    </a>
  ) : null;
}
export default function Programme() {
  const [intro, showIntro] = useState(true);
  const [watched, setWatched] = useState(false);
  const [failed, setFailed] = useState(false);
  const [p, set] = useState<Plan>(fresh);
  const [offline, warn] = useState(false);
  const [tab, select] = useState(0);
  const [usage, setUsage] = useState<'all' | 'used' | 'unused'>('all');
  const [cat, filter] = useState(-2);
  const [pick, choose] = useState<number | null>(null);
  const [edit, open] = useState<Entry | null>(null);
  const [repeat, cycle] = useState(0);
  const [busy, wait] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const drag = useRef('');
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        setWatched(sessionStorage.getItem(key + 'watched') === '1');
      } catch {
        /* La vidéo reste accessible. */
      }
      try {
        const draft = localStorage.getItem(key + 'draft');
        if (draft) {
          set({ ...fresh(), ...JSON.parse(draft) });
        } else {
          // Reprendre le dernier parcours utilisé sans fusionner ni effacer les anciennes saisies.
          const last = localStorage.getItem(key + 'mode') === '1' ? 1 : 0;
          for (const index of [last, 1 - last]) {
            const saved = localStorage.getItem(key + index);
            if (!saved) continue;
            const plan = JSON.parse(saved);
            if (plan.size < 0 && !plan.items?.length) continue;
            delete plan.revealed;
            set({ ...fresh(), ...plan });
            break;
          }
        }
      } catch {
        warn(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  function update(change: Partial<Plan>) {
    const next = { ...p, ...change };
    if (JSON.stringify(next) === JSON.stringify(p)) return;
    if (!('calendarReady' in change) && !('checked' in change)) {
      next.checked = false;
      next.calendarReady = false;
    }
    set(next);
    try {
      localStorage.setItem(key + 'draft', JSON.stringify(next));
      warn(false);
    } catch {
      warn(true);
    }
  }
  const cards = library(p),
    items = sorted(p),
    checks = review(p);
  const unlocked = lastOpenTab(p);
  const pending = checks.filter((c) => c.status !== 0);
  function go(i: number) {
    select(i);
    if (i !== 1 && i !== 2) choose(null);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  function browse(month: number | null = null) {
    go(1);
    choose(month);
    setUsage('all');
    filter(-2);
  }
  function editor(entry: Entry) {
    open(entry);
    cycle(0);
    dialog.current?.showModal();
    if (dialog.current) dialog.current.scrollTop = 0;
  }
  function undated(c: Card) {
    return c.event && pick === null;
  }
  function create(c: Card) {
    editor({
      key: c.key,
      name: c.key === 'custom' ? '' : c.name,
      month: undated(c) ? -1 : Math.max(0, pick ?? 0),
      id: '',
      day: '',
      subject: '',
      people: '',
      lead: '',
      time: '',
      docs: '',
      result: '',
      notes: '',
    });
  }
  function save(e: Entry) {
    const additions: Entry[] = [
      { ...e, name: e.name.trim(), id: e.id || stamp() },
    ];
    if (repeat && e.month >= 0)
      for (let m = e.month + repeat; m < 12; m += repeat)
        additions.push({
          ...e,
          id: stamp(),
          month: m,
          day: Number(e.day) > days(m) ? String(days(m)) : e.day,
        });
    const items = e.id
      ? [
          ...p.items.map((item) => (item.id === e.id ? additions[0] : item)),
          ...additions.slice(1),
        ]
      : [...p.items, ...additions];
    update({ items });
    dialog.current?.close();
  }
  function drop(month: number) {
    const item = items.find((i) => i.id === drag.current);
    if (item)
      update({
        items: p.items.map((e) =>
          e === item
            ? { ...e, month, day: Number(e.day) > days(month) ? '' : e.day }
            : e,
        ),
      });
    drag.current = '';
  }
  function removeEntry(e: Entry) {
    const date =
      e.month < 0
        ? 'sans date'
        : [e.day, months[e.month]].filter(Boolean).join(' ');
    if (
      !window.confirm(
        'Supprimer uniquement « ' + activityTitle(e) + ' » (' + date + ') ?',
      )
    )
      return;
    update({ items: p.items.filter((item) => item.id !== e.id) });
    dialog.current?.close();
  }
  function entry(e: Entry) {
    const c = cards.find((c) => c.key === e.key);
    return (
      <div key={e.id} className={s.entryRow}>
        <button
          type="button"
          className={s.item}
          draggable={e.month >= 0}
          onDragStart={(ev) => {
            drag.current = e.id;
            ev.dataTransfer.setData('text/plain', e.id);
          }}
          onDragEnd={() => (drag.current = '')}
          style={{ borderLeftColor: colors[c?.cat ?? -1] || '#576a64' }}
          onClick={() => editor(e)}
        >
          {e.day && <b>{e.day} · </b>}
          {activityTitle(e)}
          {e.poster && <strong className={s.posterTitle}>{e.poster}</strong>}
          {e.subject && <span>{e.subject}</span>}
        </button>
        <button
          type="button"
          className={s.remove}
          aria-label={
            'Supprimer ' +
            activityTitle(e) +
            ' • ' +
            (e.month < 0 ? 'Sans date' : (e.day + ' ' + months[e.month]).trim())
          }
          title="Supprimer cette activité"
          onClick={() => removeEntry(e)}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7" />
          </svg>
        </button>
      </div>
    );
  }
  function run() {
    update({ checked: true });
    go(3);
  }
  const occurrences = new Map<string, Entry[]>();
  for (const item of items) {
    const group = occurrences.get(item.key);
    if (group) group.push(item);
    else occurrences.set(item.key, [item]);
  }
  function counter(group: Card[]) {
    const used = group.filter((c) => occurrences.has(c.key)).length;
    return (
      <span
        className={s.count}
        data-used={used > 0}
        aria-label={used + ' cartes utilisées sur ' + group.length}
      >
        {used}/{group.length}
      </span>
    );
  }
  const visible = cards.filter(
    (c) =>
      (usage === 'all' || occurrences.has(c.key) === (usage === 'used')) &&
      (cat === -2 || cat === c.cat),
  );
  const current = items.filter((e) => e.month >= 0);
  const verify = (
    <button className={s.primary} onClick={run}>
      Vérifier mon programme annuel →
    </button>
  );
  function playback(video: HTMLVideoElement) {
    if (
      watched ||
      !(
        video.ended ||
        (video.duration > 1 && video.currentTime >= video.duration - 1)
      )
    )
      return;
    setWatched(true);
    try {
      sessionStorage.setItem(key + 'watched', '1');
    } catch {
      /* La lecture reste validée en mémoire. */
    }
  }
  function toggleIntro(value: boolean) {
    setFailed(false);
    showIntro(value);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  if (intro)
    return (
      <main className={introStyle.page}>
        <WorkshopHeader number={9} />
        <section className={introStyle.intro}>
          <video
            controls
            playsInline
            preload="auto"
            src="/ateliers/mon-cse-2027.mp4"
            aria-label="Présentation de l’atelier 09 — Mon CSE en action 2027"
            onTimeUpdate={(e) => playback(e.currentTarget)}
            onSeeked={(e) => playback(e.currentTarget)}
            onEnded={(e) => playback(e.currentTarget)}
            onError={() => setFailed(true)}
          />
          <p role="status">
            {failed
              ? 'Vidéo indisponible. Vous pouvez ouvrir l’atelier.'
              : watched
                ? 'Vous pouvez accéder à votre programme annuel.'
                : 'Regardez la vidéo jusqu’à la fin pour commencer.'}
          </p>
          <button
            disabled={!watched && !failed}
            onClick={() => toggleIntro(false)}
          >
            {p.size >= 0 || tab ? 'Reprendre' : 'Commencer'} l’atelier →
          </button>
        </section>
      </main>
    );
  return (
    <main className={s.page}>
      <WorkshopHeader number={9} replay={() => toggleIntro(true)} />
      <nav>
        {tabs.map((t, i) => (
          <button
            key={t}
            aria-current={tab === i ? 'step' : undefined}
            disabled={i > unlocked}
            onClick={() => (i === 1 && tab !== 2 ? browse() : go(i))}
          >
            <b>0{i + 1}</b>
            {t}
          </button>
        ))}
      </nav>
      <div className={s.wrap}>
        {offline && (
          <p role="alert">
            Stockage local indisponible. Gardez cette fenêtre ouverte et
            exportez le rapport.
          </p>
        )}
        {tab === 0 && (
          <>
            <div className={s.hero}>
              <div>
                <small>PROGRAMME ANNUEL / 2027</small>
                <h1>Votre CSE, votre programme</h1>
                <p>
                  Précisez l’effectif et les accords de votre entreprise pour
                  préparer votre calendrier.
                </p>
              </div>
              <svg viewBox="0 0 220 130" aria-hidden="true" width="210">
                <g transform="rotate(-8 110 65)">
                  <rect
                    x="28"
                    y="17"
                    width="156"
                    height="108"
                    rx="10"
                    fill="#508775"
                  />
                  <rect
                    x="21"
                    y="10"
                    width="156"
                    height="108"
                    rx="10"
                    fill="#f6faed"
                  />
                  <path
                    fill="#dff16a"
                    d="M21 20q0-10 10-10h136q10 0 10 10v22H21Z"
                  />
                  {[47, 150].map((x) => (
                    <rect
                      key={x}
                      x={x}
                      y="2"
                      width="7"
                      height="23"
                      rx="3"
                      fill="#427967"
                    />
                  ))}
                  <text
                    x="39"
                    y="98"
                    fontSize="58"
                    fontFamily="Georgia"
                    fill="#123e34"
                  >
                    2027
                  </text>
                </g>
                <circle cx="177" cy="88" r="31" fill="#dff16a" />
                <path
                  d="M162 88l11 10 19-22"
                  stroke="#114439"
                  strokeWidth="6"
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
            </div>
            <section>
              <h2>Quel est l’effectif de votre entreprise ?</h2>
              <div className={s.three}>
                {sizes.map((t, i) => (
                  <button
                    key={t}
                    aria-pressed={p.size === i}
                    onClick={() => update({ size: i })}
                  >
                    {t}
                  </button>
                ))}
              </div>
              {p.size < 0 ? (
                <p>
                  Choisissez votre effectif pour débloquer la programmation.
                </p>
              ) : (
                <>
                  <div className={s.grid}>
                    <label>
                      Entreprise ou groupe
                      <input
                        placeholder="Facultatif"
                        value={p.company}
                        onChange={(e) => update({ company: e.target.value })}
                      />
                    </label>
                    <label>
                      Une CSSCT est-elle instituée ?
                      <select
                        value={p.commission}
                        onChange={(e) => update({ commission: e.target.value })}
                      >
                        {options(choices)}
                      </select>
                    </label>
                    {p.size > 0 && (
                      <label>
                        Accord sur le rythme des réunions ?
                        <select
                          value={p.agreement}
                          onChange={(e) =>
                            update({ agreement: e.target.value })
                          }
                        >
                          {options(choices)}
                        </select>
                      </label>
                    )}
                    {p.size > 0 && (
                      <label>
                        Accord sur les consultations ?
                        <select
                          value={p.consult}
                          onChange={(e) => update({ consult: e.target.value })}
                        >
                          {options(choices)}
                        </select>
                      </label>
                    )}
                    {p.size > 0 && p.agreement === 'Oui' && (
                      <label>
                        Réunions annuelles prévues
                        <input
                          type="number"
                          min={6}
                          step="1"
                          placeholder="À préciser"
                          value={p.meetings}
                          onChange={(e) => update({ meetings: e.target.value })}
                        />
                      </label>
                    )}
                  </div>
                  {p.size > 0 && p.agreement === 'Oui' && (
                    <>
                      {p.meetings &&
                        (+p.meetings < 6 || !Number.isInteger(+p.meetings)) && (
                          <p role="alert">
                            Le nombre prévu par accord doit être un entier au
                            moins égal à six.
                          </p>
                        )}
                    </>
                  )}
                  {p.size > 0 && p.consult === 'Oui' && (
                    <>
                      {topics.map((t, i) => (
                        <div className={s.grid} key={t}>
                          <strong>{t}</strong>
                          <label>
                            Périodicité
                            <select
                              value={p.cycles[i]}
                              onChange={(e) =>
                                update({
                                  cycles: p.cycles.map((v, j) =>
                                    i === j ? e.target.value : v,
                                  ),
                                })
                              }
                            >
                              <option value="">À vérifier</option>
                              {[1, 2, 3].map((n) => (
                                <option key={n} value={n}>
                                  {n} an{n > 1 ? 's' : ''}
                                </option>
                              ))}
                            </select>
                          </label>
                          <label>
                            Dernière consultation avant 2027
                            <select
                              value={p.years[i]}
                              onChange={(e) =>
                                update({
                                  years: p.years.map((v, j) =>
                                    i === j ? e.target.value : v,
                                  ),
                                })
                              }
                            >
                              <option value="">Année inconnue</option>
                              {options(
                                Array.from({ length: 12 }, (_, j) =>
                                  String(2026 - j),
                                ),
                              )}
                            </select>
                          </label>
                        </div>
                      ))}
                    </>
                  )}
                  <h2>Votre cadre de programmation</h2>
                  <div className={s.stats}>
                    {frame(p).map(([k, v]) => (
                      <div key={k}>
                        <small>{k}</small>
                        <strong>{v}</strong>
                      </div>
                    ))}
                  </div>
                  <p>
                    Repères du régime général à confirmer selon vos accords, les
                    seuils applicables et les textes en vigueur en 2027.{' '}
                    <Reference code={p.size ? 'L2315-28' : 'L2315-21'} />
                  </p>
                  <div className={s.bar}>
                    <button
                      className={s.primary}
                      disabled={unlocked < 1}
                      onClick={() => browse()}
                    >
                      Commencer ma programmation
                    </button>
                  </div>
                </>
              )}
            </section>
          </>
        )}
        {tab === 1 && (
          <>
            <div className={s.switchBar}>
              <h1>Programmation</h1>
              <button className={s.primary} onClick={() => go(2)}>
                Voir mon calendrier ({current.length}) →
              </button>
              <div
                className={s.filters}
                role="group"
                aria-label="Filtrer selon l’utilisation"
              >
                {(['all', 'used', 'unused'] as const).map((value, i) => (
                  <button
                    key={value}
                    aria-pressed={usage === value}
                    onClick={() => setUsage(value)}
                  >
                    {
                      [
                        'Toutes les activités',
                        'Déjà programmées',
                        'Non programmées',
                      ][i]
                    }
                  </button>
                ))}
              </div>
            </div>
            {pick !== null && pick >= 0 && (
              <p className={s.destination}>
                Ajouter une activité en {months[pick].toLowerCase()} 2027
              </p>
            )}
            <div className={s.library}>
              <aside aria-label="Cartes utilisées par catégorie">
                <button aria-pressed={cat === -2} onClick={() => filter(-2)}>
                  Toutes les catégories {counter(cards)}
                </button>
                {categories.map((name, i) => {
                  const group = cards.filter((c) => c.cat === i);
                  return (
                    group.length > 0 && (
                      <button
                        key={name}
                        aria-pressed={cat === i}
                        onClick={() => filter(i)}
                      >
                        <i style={{ background: colors[i] }} />
                        {name}
                        {counter(group)}
                      </button>
                    )
                  );
                })}
              </aside>
              <div className={s.cards}>
                {visible.map((c) => {
                  const entries = occurrences.get(c.key) ?? [];
                  const used = entries.length > 0;
                  const dates = Array.from(
                    new Set(entries.map((e) => e.month)),
                  ).map((m) => (m < 0 ? 'Sans date' : months[m]));
                  return (
                    <section
                      key={c.key}
                      className={used ? s.used : undefined}
                      style={{
                        borderTop: '4px solid ' + (colors[c.cat] || '#364940'),
                      }}
                    >
                      <small>
                        {categories[c.cat] || 'Sur mesure'}
                        {undated(c) && ' · Sans date'}
                      </small>
                      <h3>{c.name}</h3>
                      {used && (
                        <div className={s.usage}>
                          <strong>
                            ✓{' '}
                            {entries.every((e) => e.month < 0)
                              ? 'Déjà préparée'
                              : 'Déjà programmée'}{' '}
                            · {entries.length} fois
                          </strong>
                          <span>{dates.join(' · ')}</span>
                        </div>
                      )}
                      {entries.filter((e) => e.month < 0).map(entry)}
                      <details>
                        <summary>Fiche pratique</summary>
                        <b>{c.rule}</b>
                        <p>{c.how}</p>
                        <Reference code={c.ref} />
                      </details>
                      <button onClick={() => create(c)}>
                        ＋{' '}
                        {c.key === 'poster'
                          ? 'Préparer'
                          : undated(c)
                            ? used
                              ? 'Préparer un autre événement'
                              : 'Préparer'
                            : used
                              ? 'Ajouter une nouvelle date'
                              : 'Ajouter au calendrier'}
                      </button>
                    </section>
                  );
                })}
                {!visible.length && (
                  <div>
                    <p>Aucune activité ne correspond à ces filtres.</p>
                    <button
                      onClick={() => {
                        setUsage('all');
                        filter(-2);
                      }}
                    >
                      Réinitialiser les filtres
                    </button>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
        {tab === 2 && (
          <>
            <div className={s.switchBar}>
              <h1>Mon calendrier 2027</h1>
              <button onClick={() => go(1)}>← Retour à la programmation</button>
              <button
                className={s.validate}
                disabled={!current.length}
                onClick={() => {
                  update({ calendarReady: true });
                  go(3);
                }}
              >
                Valider mon calendrier →
              </button>
            </div>
            {!current.length && (
              <p>
                Ajoutez au moins une activité dans un mois pour passer à la
                vérification.
              </p>
            )}
            <p>
              {current.length} activité(s) programmée(s). Cliquez sur un mois
              pour ajouter une activité, sur une activité pour la modifier. Vous
              pouvez aussi la glisser vers un autre mois.
            </p>
            <div className={s.calendar}>
              {months.map((m, i) => {
                const scheduled = current.filter((e) => e.month === i);
                return (
                  <section
                    key={m}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      drop(i);
                    }}
                  >
                    <button className={s.month} onClick={() => browse(i)}>
                      {m}
                      {scheduled.length > 0 && (
                        <b className={s.count}>{scheduled.length}</b>
                      )}
                      <span>＋</span>
                    </button>
                    {scheduled.map(entry)}
                  </section>
                );
              })}
            </div>
          </>
        )}
        {tab === 3 && (
          <>
            <h1>Vérification du programme</h1>
            {!p.checked ? (
              <section>
                <h2>{current.length} activité(s) sur le calendrier</h2>
                <p>
                  Vérifiez les activités programmées et les points à compléter
                  avant de créer votre rapport.
                </p>
                {verify}
              </section>
            ) : (
              <>
                <div className={s.stats}>
                  {statuses.map((t, i) => (
                    <div key={t}>
                      <small>{t}</small>
                      <strong>
                        {checks.filter((c) => c.status === i).length}
                      </strong>
                    </div>
                  ))}
                </div>
                <p>
                  Contrôle pédagogique actualisé après chaque modification.
                  Seules les activités issues des fiches correspondantes sont
                  comptées. Confirmez les accords, les délais et les situations
                  particulières avec votre CSE.
                </p>
                <section>
                  {checks.map((c, i) => (
                    <div className={s.check} key={i}>
                      <b data-status={c.status}>{statuses[c.status]}</b>
                      <div>
                        <strong>{c.name}</strong>
                        <p>{c.detail}</p>
                        <Reference code={c.ref} />
                      </div>
                      {c.status !== 0 && (
                        <button onClick={() => go(c.status === 3 ? 0 : 2)}>
                          {c.status === 3
                            ? 'Mon CSE'
                            : 'Corriger mon calendrier'}{' '}
                          →
                        </button>
                      )}
                    </div>
                  ))}
                </section>
                <button className={s.primary} onClick={() => go(4)}>
                  Préparer mon rapport →
                </button>
              </>
            )}
          </>
        )}
        {tab === 4 && (
          <section>
            <small>PDF PAYSAGE • 2 PAGES</small>
            <h1>{p.company || 'Mon CSE en action'} · 2027</h1>
            <p>
              {sizes[p.size]} • {current.length} activité(s) au calendrier
            </p>
            {!p.checked ? (
              <>
                <p>Vérifiez votre programme avant de créer le rapport.</p>
                {verify}
              </>
            ) : (
              <>
                <h2>Programme annuel</h2>
                {current.map((e) => (
                  <p key={e.id}>
                    <b>{when(e)}</b> · {activityTitle(e)}
                    {e.poster && ' — ' + e.poster}
                  </p>
                ))}
                <p>
                  {pending.length} point(s) à reprendre. La première page
                  regroupe les activités programmées par mois. La seconde
                  présente la vérification du programme.
                </p>
                <button
                  className={s.primary}
                  disabled={busy}
                  onClick={async () => {
                    wait(true);
                    try {
                      const { pdf } = await import('./rapport');
                      pdf(p);
                    } catch {
                      alert(
                        'Échec de la création du PDF. Vos données restent disponibles.',
                      );
                    } finally {
                      wait(false);
                    }
                  }}
                >
                  {busy ? 'Création…' : 'Télécharger mon rapport PDF ↓'}
                </button>
              </>
            )}
            <p>{credit}</p>
          </section>
        )}
        <div className={s.foot}>
          <span>
            {offline
              ? 'Sauvegarde indisponible'
              : 'Sauvegarde automatique dans ce navigateur'}
          </span>
          <button
            onClick={() => {
              if (
                confirm('Effacer le programme enregistré dans ce navigateur ?')
              ) {
                update(fresh());
                go(0);
              }
            }}
          >
            Recommencer l’atelier
          </button>
        </div>
      </div>
      <dialog
        ref={dialog}
        onClose={() => open(null)}
        aria-label="Fiche d’activité"
      >
        {edit && (
          <form
            onSubmit={(ev) => {
              ev.preventDefault();
              if (edit.name.trim()) save(edit);
            }}
          >
            <div className={s.bar}>
              <h2>
                {edit.key === 'custom' ? 'Activité personnalisée' : edit.name}
              </h2>
              <button
                type="button"
                aria-label="Fermer"
                onClick={() => dialog.current?.close()}
              >
                ×
              </button>
            </div>
            {edit.key === 'inspect' && (
              <div className={s.poster}>
                <label>
                  Thème d’inspection
                  <select
                    value={edit.inspectionCode ?? ''}
                    onChange={(e) =>
                      open({ ...edit, inspectionCode: e.target.value })
                    }
                  >
                    <option value="">Choisir un thème d’inspection</option>
                    {inspectionThemes.map((t) => (
                      <option key={t.code} value={t.code}>
                        {t.code} · {t.name}
                      </option>
                    ))}
                  </select>
                </label>
                <p aria-live="polite">
                  {inspectionThemes.find((t) => t.code === edit.inspectionCode)
                    ?.goal ?? '18 types d’inspection et de visite au choix.'}
                </p>
                {edit.inspectionCode === 'T18' && (
                  <p>
                    Précisez le thème dans le champ « Objet ou déclencheur ».
                  </p>
                )}
              </div>
            )}
            {edit.key === 'poster' && (
              <div className={s.poster}>
                <label>
                  Nom de l’affiche INRS
                  <input
                    value={edit.poster ?? ''}
                    onChange={(e) => open({ ...edit, poster: e.target.value })}
                    placeholder="Titre ou référence de l’affiche"
                  />
                </label>
                <a
                  href="https://www.inrs.fr/publications/affiches"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Consulter les affiches de l’INRS ↗
                </a>
                <p>
                  Pour faire vivre l’affichage, prévoyez son renouvellement.
                  Vous pourrez changer le titre de chaque affiche depuis le
                  calendrier.
                </p>
              </div>
            )}
            {edit.key === 'custom' && (
              <label>
                Intitulé
                <input
                  required
                  pattern=".*\S.*"
                  value={edit.name}
                  onChange={(e) => open({ ...edit, name: e.target.value })}
                />
              </label>
            )}
            <div className={s.grid}>
              <label>
                Mois
                <select
                  value={edit.month}
                  onChange={(e) => {
                    cycle(0);
                    open({ ...edit, month: +e.target.value, day: '' });
                  }}
                >
                  {(edit.month < 0 ||
                    edit.key === 'custom' ||
                    cards.find((c) => c.key === edit.key)?.event) && (
                    <option value={-1}>Sans date</option>
                  )}
                  {months.map((m, i) => (
                    <option key={m} value={i}>
                      {m}
                    </option>
                  ))}
                </select>
              </label>
              {edit.month >= 0 && (
                <>
                  <label>
                    Jour facultatif
                    <input
                      type="number"
                      min={1}
                      max={days(edit.month)}
                      value={edit.day}
                      onChange={(e) => open({ ...edit, day: e.target.value })}
                    />
                  </label>
                  <label>
                    Répéter jusqu’en décembre
                    <select
                      value={repeat}
                      onChange={(e) => cycle(+e.target.value)}
                    >
                      {[
                        'Une seule fois',
                        'Chaque mois',
                        'Tous les 2 mois',
                        'Tous les 3 mois',
                      ].map((m, i) => (
                        <option key={m} value={i}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </label>
                </>
              )}
            </div>
            {repeat > 0 && (
              <p>
                Les occurrences sont indépendantes. Si le jour choisi n’existe
                pas, le dernier jour du mois sera utilisé.
              </p>
            )}
            <div className={s.grid}>
              {(Object.keys(fields) as (keyof typeof fields)[]).map((k) => (
                <label key={k}>
                  {edit.key === 'poster' && k === 'subject'
                    ? 'Lieu d’affichage et public visé'
                    : fields[k]}
                  <textarea
                    rows={2}
                    value={edit[k]}
                    onChange={(e) => open({ ...edit, [k]: e.target.value })}
                  />
                </label>
              ))}
            </div>
            <div className={s.bar}>
              <button className={s.primary} type="submit">
                Enregistrer
              </button>
              {edit.id && (
                <>
                  <button
                    type="button"
                    onClick={() => open({ ...edit, id: '' })}
                  >
                    Dupliquer
                  </button>
                  <button type="button" onClick={() => removeEntry(edit)}>
                    Supprimer
                  </button>
                </>
              )}
            </div>
          </form>
        )}
      </dialog>
    </main>
  );
}
