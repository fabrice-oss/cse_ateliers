import { jsPDF } from 'jspdf';
import { preparation, columns, observationRows, report } from './dossier';

export function presentation(answers: string[]) {
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4', compress: true });
  const ink = '#16342b';
  const green = '#0f523d';
  const lime = '#dff16a';
  const left = 12;
  const bottom = 192;
  let page = 0;
  pdf.setProperties({title: 'Inspection à l’atelier après-vente | CSE'});

  function section(title: string, rows: string[][], widths: number[], headers?: string[]) {
    let y = 0;
    const size = headers ? 13 : 16;
    const step = headers ? 6 : 7;
    function startPage() {
      if (page++) pdf.addPage();
      pdf.setFillColor(green).rect(0, 0, 297, 36, 'F');
      pdf.setFont('helvetica', 'bold').setTextColor(lime).setFontSize(11)
        .text('CSE    /    INSPECTION À L’ATELIER APRÈS-VENTE', left, 11);
      pdf.setTextColor('#ffffff').setFontSize(24).text(title, left, 26);
      pdf.setFontSize(11).setTextColor(ink).text('Volkswagen de Lescar', left, 202);
      pdf.text(String(page).padStart(2, '0'), 285, 202, {align: 'right'});
      y = 42;
      if (headers) {
        pdf.setFillColor(lime).rect(left, y, 273, 18, 'F');
        let x = left;
        headers.forEach((label, i) => {
          pdf.text(pdf.splitTextToSize(label, widths[i] - 6), x + 3, y + 7);
          x += widths[i];
        });
        y += 18;
      }
    }
    startPage();
    rows.forEach((row, n) => {
      const lines = row.map((value, i) => {
        pdf.setFont('helvetica', i ? 'normal' : 'bold').setFontSize(size);
        const clean = (value || '').normalize().replace(/[\u202f\u00a0]/g, ' ').replace(/\t/g, '    ').trim();
        return pdf.splitTextToSize(clean || '—', widths[i] - 8) as string[];
      });
      const count = Math.max(...lines.map(cell => cell.length));
      let offset = 0;
      const minHeight = headers ? 30 : title === 'Préparation' ? 18 : 27;
      while (offset < count) {
        const needed = Math.max(minHeight, (count - offset) * step + 8);
        if (y + needed > bottom && y > (headers ? 60 : 42)) startPage();
        const take = Math.min(count - offset, Math.floor((bottom - y - 8) / step));
        const height = Math.max(minHeight, take * step + 8);
        let x = left;
        lines.forEach((cell, i) => {
          pdf.setFillColor(i === 0 ? '#deede5' : n % 2 ? '#f1f6f3' : '#ffffff');
          pdf.setDrawColor('#ccdcd3').rect(x, y, widths[i], height, 'FD');
          pdf.setFont('helvetica', i ? 'normal' : 'bold').setFontSize(size);
          const visible = i === 0 && offset ? cell : cell.slice(offset, offset + take);
          visible.forEach((line, j) => pdf.text(line, x + 4, y + 9 + j * step));
          x += widths[i];
        });
        y += height;
        offset += take;
      }
    });
  }

  section('Préparation', preparation.map((name, i) => [name, answers[i]]), [84, 189]);
  const rows = observationRows.map((number, i) => {
    const from = preparation.length + i * columns.length;
    return [String(number), ...columns.map((_, j) => answers[from + j])];
  });
  section('Grille d’observation terrain', rows, [15, 46, 73, 43, 26, 70], ['N°', ...columns]);
  const start = preparation.length + rows.length * columns.length;
  section('Compte rendu', report.map((name, i) => [name, answers[start + i]]), [84, 189]);
  return pdf;
}
