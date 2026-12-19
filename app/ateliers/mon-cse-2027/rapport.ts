import { activityTitle } from './inspections';
import { jsPDF } from 'jspdf';
import {
  type Plan,
  colors,
  credit,
  library,
  hours,
  months,
  review,
  sizes,
  source,
  statuses,
} from './programme';

const green = '#103E34',
  ink = '#15372E',
  muted = '#46645D',
  lime = '#DFF16A';
const clean = (s: string) => s.replace(/\s+/g, ' ').trim();

// Use vector text throughout so that even a crowded month stays sharp when zoomed.
export function buildReport(p: Plan) {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'pt',
    format: 'a1',
    compress: true,
  });
  doc.setProperties({
    author: 'Fabrice Avrila pour FORMOZ',
    title: `Mon CSE en action ${p.year??2027}`,
  });
  const { width: w, height: h } = doc.internal.pageSize;
  const margin = 40,
    inner = w - 2 * margin,
    gap = 16,
    top = 152,
    bottom = h - 62;
  const font = (size: number, bold = false) =>
    doc.setFont('helvetica', bold ? 'bold' : 'normal').setFontSize(size);
  function label(
    text: string,
    x: number,
    y: number,
    size: number,
    color = ink,
    bold = false,
    right = false,
  ) {
    font(size, bold)
      .setTextColor(color)
      .text(text, x, y, { align: right ? 'right' : 'left' });
  }
  function wrap(
    text: string,
    width: number,
    size: number,
    bold = false,
  ): string[] {
    return font(size, bold).splitTextToSize(clean(text), width);
  }
  // Measure actual wrapped lines, adapting the type size without dropping rows.
  function fit(max: number, fits: (size: number) => boolean) {
    if (fits(max)) return max;
    let low = 0,
      high = max;
    for (let i = 0; i < 18; i++) {
      const mid = (low + high) / 2;
      if (fits(mid)) low = mid;
      else high = mid;
    }
    return low;
  }
  const planned = p.items
    .filter((e) => e.month >= 0)
    .sort(
      (a, b) =>
        (Number(a.day) || 32) - (Number(b.day) || 32) ||
        (a.startTime || '99').localeCompare(b.startTime || '99'),
    );
  function header(title: string, page: number) {
    doc.setFillColor('#EFF4F1').rect(0, 0, w, h, 'F');
    doc.setFillColor(green).rect(0, 0, w, top - 22, 'F');
    label(`MON CSE EN ACTION     /     ${p.year??2027}`, margin, 43, 22, lime, true);
    label(title, margin, 99, 49, '#FFFFFF', true);
    const company = clean(p.company) || 'Programme des élus du CSE';
    const size = fit(
      32,
      (n) => font(n, true).getTextWidth(company) < inner * 0.46,
    );
    label(company, w - margin, 55, size, '#FFFFFF', true, true);
    label(
      sizes[p.size] +
        '    /    ' +
        planned.length +
        ' activité' +
        (planned.length === 1 ? '' : 's') +
        ' au calendrier',
      w - margin,
      96,
      24,
      lime,
      false,
      true,
    );
    label(credit, margin, h - 22, 20, muted, true);
    label(page + ' / 2', w - margin, h - 22, 20, green, true, true);
  }
  header(`Calendrier annuel ${p.year??2027}`, 1);
  const palette = new Map(
    library(p).map((c) => [c.key, colors[c.cat] || green]),
  );
  const cw = (inner - 2 * gap) / 3,
    ch = (bottom - top - 3 * gap) / 4;
  months.forEach((month, i) => {
    const x = margin + (i % 3) * (cw + gap),
      y = top + Math.floor(i / 3) * (ch + gap);
    const group = planned.filter((e) => e.month === i);
    doc.setFillColor('#FFFFFF').rect(x, y, cw, ch, 'F');
    doc.setFillColor('#1A5547').rect(x, y, cw, 55, 'F');
    label(String(i + 1).padStart(2, '0'), x + 17, y + 37, 24, lime, true);
    label(month, x + 70, y + 38, 31, '#FFFFFF', true);
    label(
      group.length + ' activité' + (group.length === 1 ? '' : 's'),
      x + cw - 17,
      y + 36,
      20,
      '#FFFFFF',
      false,
      true,
    );
    if (!group.length) {
      label('Aucune activité programmée', x + 19, y + 101, 22, muted);
      return;
    }
    const rows = group.map((e) => ({
      day: e.day ? e.day.padStart(2, '0') : '—',
      text: [hours(e)?.replace(/ /g, ''), activityTitle(e), e.poster, e.subject]
        .filter(Boolean)
        .join(' — '),
      notes: e.notes?.trim() || '',
      color: palette.get(e.key) || green,
    }));
    const space = ch - 68;
    function layout(size: number) {
      return rows.map((row) => {
        const lines = wrap(row.text, cw - 96, size, true);
        const notes = row.notes
          ? wrap('Observations supplémentaires · ' + row.notes, cw - 96, size * 0.86)
          : [];
        return {
          ...row, lines, notes,
          height: size * (1.22 * lines.length + 1.06 * notes.length + 0.52),
        };
      });
    }
    const size = fit(
      27,
      (n) => layout(n).reduce((sum, r) => sum + r.height, 0) <= space,
    );
    let yy = y + 61;
    layout(size).forEach((r, j) => {
      if (j % 2) doc.setFillColor('#F2F6F4').rect(x, yy, cw, r.height, 'F');
      doc
        .setFillColor(r.color)
        .rect(x + 12, yy + 0.23 * size, 5, r.height - 0.46 * size, 'F');
      label(r.day, x + 27, yy + size * 1.18, size * 0.92, r.color, true);
      font(size, true)
        .setTextColor(ink)
        .text(r.lines, x + 72, yy + size * 1.18, { lineHeightFactor: 1.22 });
      if (r.notes.length) {
        font(size * 0.86)
          .setTextColor(muted)
          .text(r.notes, x + 72, yy + size * (1.12 + 1.22 * r.lines.length), {
            lineHeightFactor: 1.22,
          });
      }
      yy += r.height;
    });
  });
  label('—   Jour à préciser', w / 2, h - 22, 20, muted);
  doc.addPage();
  header('Vérification du programme', 2);
  const checks = review(p);
  const shades = ['#D6EFDE', '#FFDBD0', '#FFF0C9', '#E2E6F4'];
  const widths = [0.145, 0.28, 0.455, 0.12].map((f) => inner * f);
  const titles = [
    'État',
    'Point de contrôle',
    'Constat et suite à donner',
    'Référence',
  ];
  const band = (inner - 3 * gap) / 4;
  statuses.forEach((status, i) => {
    const x = margin + i * (band + gap);
    doc.setFillColor(shades[i]).rect(x, top, band, 85, 'F');
    label(status, x + 22, top + 53, 28, ink, true);
    label(
      String(checks.filter((c) => c.status === i).length),
      x + band - 22,
      top + 56,
      38,
      ink,
      true,
      true,
    );
  });
  let y = top + 105;
  doc.setFillColor(green).rect(margin, y, inner, 65, 'F');
  let x = margin;
  titles.forEach((t, i) => {
    label(t, x + 16, y + 42, 25, '#FFFFFF', true);
    x += widths[i];
  });
  y += 65;
  const room = bottom - y - 55;
  function table(n: number) {
    return checks.map((c) => {
      const cells = [statuses[c.status], c.name, c.detail, c.ref || '—'].map(
        (t, j) => wrap(t, widths[j] - 42, n, j < 2),
      );
      return {
        cells,
        height: n * (1.22 * Math.max(...cells.map((a) => a.length)) + 0.7),
        ...c,
      };
    });
  }
  const size = fit(
    27,
    (n) => table(n).reduce((sum, r) => sum + r.height, 0) <= room,
  );
  const rows = table(size);
  const extra =
    (room - rows.reduce((sum, r) => sum + r.height, 0)) / rows.length;
  rows.forEach((r, i) => {
    const height = r.height + extra;
    doc
      .setFillColor(i % 2 ? '#F8FBFA' : '#FFFFFF')
      .rect(margin, y, inner, height, 'F');
    doc.setFillColor(shades[r.status]).rect(margin, y, widths[0], height, 'F');
    x = margin;
    r.cells.forEach((lines, j) => {
      const baseline =
        y + height / 2 + size * (0.34 - (lines.length - 1) * 0.61);
      font(size, j < 2)
        .setTextColor(j === 3 ? green : ink)
        .text(lines, x + 16, baseline, { lineHeightFactor: 1.22 });
      if (j === 3 && r.ref)
        doc.link(x, y, widths[j], height, { url: source(r.ref) });
      x += widths[j];
    });
    y += height;
  });
  label(
    `Contrôle à compléter selon les accords, les situations particulières et les textes applicables en ${p.year??2027}.`,
    margin,
    bottom - 9,
    22,
    muted,
  );
  return doc;
}
export function pdf(p: Plan) {
  buildReport(p).save(`Mon-CSE-en-action-${p.year??2027}.pdf`);
}
