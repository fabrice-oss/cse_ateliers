import { jsPDF } from 'jspdf';
import {
  type Plan,
  credit,
  fields,
  months,
  sorted,
  when,
  review,
  statuses,
  frame,
  sizes,
  library,
  source,
  topics,
} from './programme';
export function pdf(p: Plan, mode: string) {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });
  doc.setProperties({
    author: 'Fabrice Avrila pour FORMOZ',
    title: 'Mon CSE en action 2027',
  });
  let page = 0,
    y = 0,
    title = '';
  const green = '#103e34';
  function header(t: string) {
    title = t;
    if (page++) doc.addPage();
    doc
      .setFillColor(green)
      .rect(0, 0, 297, 29, 'F')
      .setTextColor('#e2f578')
      .setFont('helvetica', 'bold')
      .setFontSize(10)
      .text('09    /    MON CSE EN ACTION     2027', 12, 9);
    doc.setFontSize(20).setTextColor('#ffffff').text(t, 12, 22);
    doc
      .setTextColor(green)
      .setFontSize(10)
      .text(credit, 12, 202)
      .text(String(page), 284, 202, { align: 'right' });
    y = 35;
  }
  function row(values: string[], widths = [68, 205], shade = '#eef4ef') {
    const parts = values.map(
      (v, i) =>
        doc
          .setFont('helvetica', i ? 'normal' : 'bold')
          .setFontSize(11)
          .splitTextToSize(
            (v || '—').replace(/[\u202f\u00a0]/g, ' '),
            widths[i] - 8,
          ) as string[],
    );
    const len = Math.max(...parts.map((a) => a.length));
    for (let start = 0; start < len;) {
      if (y + Math.min(155, 6 + 5 * (len - start)) > 193) header(title);
      const take = Math.min(30, len - start),
        height = 6 + 5 * take;
      let x = 12;
      parts.forEach((lines, i) => {
        doc
          .setFillColor(i ? '#fbfcfa' : shade)
          .setDrawColor('#d7e1db')
          .rect(x, y, widths[i], height, 'FD');
        doc
          .setFont('helvetica', i ? 'normal' : 'bold')
          .setTextColor(green)
          .setFontSize(11);
        doc.text(lines.slice(start, start + take), x + 4, y + 6.5, {
          lineHeightFactor: 1.25,
        });
        x += widths[i];
      });
      y += height;
      start += take;
    }
  }
  const items = sorted(p);
  header('Programme annuel du CSE');
  row(['Entreprise', p.company || 'Nom non renseigné']);
  row(['Profil', sizes[p.size] + ' • ' + mode]);
  row(['CSSCT', p.commission]);
  if (p.size)
    row([
      'Accords',
      'Réunions — ' + p.agreement + ' • Consultations — ' + p.consult,
    ]);
  frame(p).forEach((r) => row(r));
  if (p.size)
    topics.forEach((t, i) =>
      row([
        t,
        p.consult === 'Non'
          ? 'Chaque année'
          : p.consult !== 'Oui'
            ? 'Accord à vérifier'
            : (p.cycles[i]
                ? p.cycles[i] + ' an(s)'
                : 'Périodicité à vérifier') +
              (p.years[i]
                ? ' • Dernière consultation en ' + p.years[i]
                : ' • Dernière année inconnue'),
      ]),
    );
  row([
    'Portée',
    'Projet à discuter avec le CSE. Vérifier les règles en vigueur en 2027, les accords et les particularités de votre établissement.',
  ]);
  header('Calendrier 2027');
  months.forEach((m, i) =>
    row(
      [
        m,
        items
          .filter((e) => e.month === i)
          .map((e) => (e.day ? e.day + ' • ' : '') + e.name)
          .join('\n'),
      ],
      [42, 231],
    ),
  );
  for (const q of [0, 1, 2, 3, -1]) {
    const group = items.filter((e) => Math.floor(e.month / 3) === q);
    if (!group.length && q !== -1) continue;
    header(
      q === -1
        ? 'Événements à anticiper'
        : 'Fiches des activités • Trimestre ' + (q + 1),
    );
    if (!group.length) row(['Préparation', 'Aucun événement renseigné.']);
    group.forEach((e) => {
      const notes = (Object.keys(fields) as (keyof typeof fields)[])
        .filter((k) => e[k])
        .map((k) => fields[k] + ' — ' + e[k]);
      row([when(e), [e.name, ...notes].join('\n')]);
    });
  }
  header('Vérification du programme');
  const checks = review(p);
  checks.forEach((c) =>
    row(
      [statuses[c.status], c.name, c.detail + (c.ref ? ' • ' + c.ref : '')],
      [38, 75, 160],
      ['#d6efde', '#ffdbd0', '#fff0c9', '#e2e6f4'][c.status],
    ),
  );
  header('Points à reprendre et références');
  const todo = checks.filter((c) => c.status);
  row([
    'À discuter',
    todo.map((c) => c.name).join('\n') ||
      'Aucun point signalé par les contrôles pédagogiques.',
  ]);
  const refs = new Set([
    ...checks.map((c) => c.ref),
    ...library(p)
      .filter((c) => items.some((e) => e.key === c.key))
      .map((c) => c.ref),
    'R4121-2',
  ]);
  for (const ref of refs)
    if (ref) {
      row([ref, 'Consulter le Code du travail en ligne']);
      doc.link(12, y - 11, 273, 11, { url: source(ref) });
    }
  doc.save('Mon-CSE-en-action-2027.pdf');
}
