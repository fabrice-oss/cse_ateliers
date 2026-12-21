import type source from './dossier.json';
export type Answers = Record<string, string>;
export type Section = {
  title: string;
  prompt: string;
  fields: string[];
  values: string[];
  formal?: boolean;
};
export function prepare(d: typeof source, a: Answers) {
  function section(
    title: string,
    prompt: string,
    fields: string[],
    prefix: string,
  ): Section {
    return {
      title,
      prompt,
      fields,
      values: fields.map((_, j) => a[prefix + '-' + j] || ''),
    };
  }
  const questions = d.questions.map((prompt, i) =>
    section(
      'Question ' + (i + 1),
      prompt,
      i === 1
        ? [
            'Délai et destinataires',
            ...d.rows.map((r) => r[0]),
            'Invitations de juillet et délai',
          ]
        : [
            i === 3
              ? 'Choix de rédaction et justification'
              : 'Réponse du groupe',
          ],
      'q' + i,
    ),
  );
  const grid = d.subjects.map((prompt, i) =>
    section(
      'Analyse du sujet ' + (i + 1),
      prompt,
      [
        'Information, consultation ponctuelle, consultation récurrente ou autre ?',
        'Inscription obligatoire ? Pourquoi ?',
        'Ce qui n’a pas été respecté',
      ],
      'g' + i,
    ),
  );
  const points = Array.from({ length: Number(a.count) || 1 }, (_, i) =>
    section(
      'Point ' + (i + 1),
      '',
      [
        'Sujet',
        'Nature (information, consultation, délibération…)',
        'Documents joints',
      ],
      'p' + i,
    ),
  );
  const parts = [
    section(
      'Cadre de la réunion',
      '',
      ['Heure et lieu', 'Présidence et secrétariat', 'Autres mentions'],
      'head',
    ),
    ...points,
    section(
      'Diffusion et signatures',
      '',
      ['Destinataires', 'Date et mode de communication', 'Signatures'],
      'end',
    ),
  ];
  const agenda: Section = {
    title: 'Ordre du jour du 15 décembre 2026',
    prompt: 'Établissements Lavillauroy – Sipa Automobiles',
    formal: true,
    fields: parts.flatMap((p, i) =>
      i && i <= points.length ? [p.title] : p.fields,
    ),
    values: parts.flatMap((p, i) =>
      i && i <= points.length
        ? [
            p.values
              .map(
                (v, j) =>
                  ['', 'Nature : ', 'Pièces jointes : '][j] +
                  (v.trim() || 'Non renseigné'),
              )
              .join('\n'),
          ]
        : p.values,
    ),
  };
  return { questions, grid, parts, agenda, points };
}
