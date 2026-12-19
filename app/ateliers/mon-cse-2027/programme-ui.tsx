'use client';
import { useEffect, useState } from 'react';
import WorkshopHeader from '../../workshop-header';
import {
  credit,
  frame,
  fresh,
  library,
  lastOpenTab,
  review,
  sizes,
  sorted,
  source,
  statuses,
  topics,
  hours,
  when,
  type Plan,
  validPlan,
} from './programme';
import s from './style.module.css';
import Planner from './planner';
import { activityTitle } from './inspections';
import introStyle from '../duerp-2027/atelier.module.css';
const tabs = ['Mon CSE', 'Programmation', 'Vérification', 'Mon rapport'];
const choices = ['À vérifier', 'Oui', 'Non'];

const options = (values: string[]) =>
  values.map((v) => <option key={v}>{v}</option>);
function Reference({ code }: { code: string }) {
  return code ? (
    <a href={source(code)} target="_blank" rel="noreferrer">
      Code du travail · {code} ↗
    </a>
  ) : null;
}
export default function Programme({
  year = 2027,
  scope = '',
  selectYear,
}: {
  year?: number;
  scope?: string;
  selectYear?: (y: number) => void;
}) {
  const storage = (y: number) => 'tatwin.calendrier.' + scope + '.' + y + '.';
  const key = scope ? storage(year) : 'tatwin.programme2027.';
  const [intro, showIntro] = useState(!scope);
  const [watched, setWatched] = useState(false);
  const [failed, setFailed] = useState(false);
  const [savedPlan, set] = useState<Plan>(fresh);
  const p = { ...savedPlan, year };
  const [offline, warn] = useState(false);
  const [tab, select] = useState(0);
  const [month, setMonth] = useState(0);
  const [busy, wait] = useState(false);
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
  }, [key]);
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
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  function run() {
    update({ checked: true });
    go(2);
  }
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
      {selectYear ? (
        <header className={s.tool}>
          <a href={scope === 'admin' ? '/formateur' : '/ressources'}>
            ← Retour
          </a>
          <strong>Mon calendrier CSE</strong>
          <label>
            Année{' '}
            <select
              value={year}
              onChange={(e) => selectYear(Number(e.target.value))}
            >
              {Array.from({ length: Math.max(12, year - 2027 + 5) }, (_, i) => (
                <option key={i}>{2027 + i}</option>
              ))}
            </select>
          </label>
        </header>
      ) : (
        <WorkshopHeader number={9} replay={() => toggleIntro(true)} />
      )}
      <nav>
        {tabs.map((t, i) => (
          <button
            key={t}
            aria-current={tab === i ? 'step' : undefined}
            disabled={i > unlocked}
            onClick={() => go(i)}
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
                <small>PROGRAMME ANNUEL / {year}</small>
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
                    {year}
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
                            Dernière consultation avant {year}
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
                                  String(year - 1 - j),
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
                    seuils applicables et les textes en vigueur en {year}.{' '}
                    <Reference code={p.size ? 'L2315-28' : 'L2315-21'} />
                  </p>
                  <div className={s.bar}>
                    <button
                      className={s.primary}
                      disabled={unlocked < 1}
                      onClick={() => go(1)}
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
          <Planner
            year={year}
            month={month}
            setMonth={setMonth}
            cards={cards}
            items={items}
            save={(items) => update({ items })}
            validate={() => {
              update({ calendarReady: true });
              go(2);
            }}
          />
        )}
        {tab === 2 && (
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
                  Contrôle actualisé après chaque modification. Seules les
                  activités issues des fiches correspondantes sont comptées.
                  Confirmez les accords, les délais et les situations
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
                        <button onClick={() => go(c.status === 3 ? 0 : 1)}>
                          {c.status === 3
                            ? 'Mon CSE'
                            : 'Corriger mon calendrier'}{' '}
                          →
                        </button>
                      )}
                    </div>
                  ))}
                </section>
                <button className={s.primary} onClick={() => go(3)}>
                  Préparer mon rapport →
                </button>
              </>
            )}
          </>
        )}
        {tab === 3 && (
          <section>
            <small>PDF PAYSAGE • 2 PAGES</small>
            <h1>
              {p.company || 'Mon CSE en action'} · {year}
            </h1>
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
                    <b>{[when(e), hours(e)].filter(Boolean).join(' · ')}</b> ·{' '}
                    {activityTitle(e)}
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
        {selectYear && (
          <div className={s.transfer}>
            <p>
              Chaque année est enregistrée séparément sur cet appareil. Avant la
              fin de votre accès, conservez votre PDF et une sauvegarde de vos
              données.
            </p>
            <button
              onClick={() => {
                const a = document.createElement('a');
                a.href = URL.createObjectURL(
                  new Blob([JSON.stringify(p)], { type: 'application/json' }),
                );
                a.download = 'Calendrier-CSE-' + year + '.json';
                a.click();
                setTimeout(() => URL.revokeObjectURL(a.href), 5000);
              }}
            >
              Sauvegarder {year}
            </button>
            <label>
              Importer une sauvegarde
              <input
                type="file"
                accept=".json"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (!file) return;
                  try {
                    const plan = JSON.parse(await file.text());
                    if (plan.year !== year)
                      return alert('Sélectionnez d’abord l’année du fichier.');
                    if (!validPlan(plan)) throw Error();
                    if (
                      confirm(
                        'Remplacer le calendrier ' +
                          year +
                          ' par cette sauvegarde ?',
                      )
                    ) {
                      update(plan);
                      go(0);
                    }
                  } catch {
                    alert('Sauvegarde non valide.');
                  }
                }}
              />
            </label>
            <button
              disabled={!p.items.length}
              onClick={() => {
                try {
                  const dest = storage(year + 1) + 'draft';
                  if (localStorage.getItem(dest))
                    return alert(
                      'Un calendrier existe déjà pour cette année. Il a été conservé.',
                    );
                  if (
                    !confirm(
                      'Copier les activités vers ' +
                        (year + 1) +
                        ' ? Vérifiez les jours de la semaine et les échéances. Le 29 février sera reporté au 28.',
                    )
                  )
                    return;
                  localStorage.setItem(
                    dest,
                    JSON.stringify({
                      ...p,
                      year: year + 1,
                      items: p.items.map((e) =>
                        e.month === 1 && e.day === '29'
                          ? { ...e, day: '28' }
                          : e,
                      ),
                      calendarReady: false,
                      checked: false,
                    }),
                  );
                  selectYear(year + 1);
                } catch {
                  warn(true);
                }
              }}
            >
              Dupliquer vers {year + 1}
            </button>
          </div>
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
            {scope ? 'Réinitialiser cette année' : 'Recommencer l’atelier'}
          </button>
        </div>
      </div>
    </main>
  );
}
