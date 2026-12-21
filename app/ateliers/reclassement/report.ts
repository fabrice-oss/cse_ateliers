import { meeting, opinionData } from './opinion';
import { jsPDF } from 'jspdf';
export function report(
  sections: { title: string; prompt: string; fields: string[] }[],
  answers: Record<string, string>,
  onlyOpinion = false,
) {
  const doc = new jsPDF({
    orientation: 'landscape',
    format: 'a4',
    unit: 'pt',
    compress: true,
  });
  const { width, height } = doc.internal.pageSize;
  const clean = (s: string) =>
    s
      .replace(/[\u202f\u00a0\t]/g, ' ')
      .replace(/œ/g, 'oe')
      .replace(/Œ/g, 'OE')
      .replace(/[→]/g, '>');
  let y = 0;
  const opinion = opinionData(answers);
  const questions = sections.map((section, i) => ({
    ...section,
    values: section.fields.map((_, j) => answers[i + '-' + j]),
    formal: false,
  }));
  const letter = {
    title: opinion.title,
    prompt: meeting,
    fields: opinion.blocks.map((b) => b[0]),
    values: opinion.blocks.map((b) => b[1]),
    formal: true,
  };
  const response = {
    title: 'Réponse à M. A.',
    prompt: 'Que répondez-vous au salarié à l’issue de votre analyse ?',
    fields: ['Réponse à M. A.'],
    values: [answers['7-0']],
    formal: false,
  };
  const pages = onlyOpinion ? [letter] : [...questions, letter, response];
  pages.forEach(({ title, prompt, fields, values, formal }, i) => {
    function page(cont = false) {
      if (i || cont) doc.addPage();
      doc.setFillColor('#eef5ff').rect(0, 0, width, 102, 'F');
      doc
        .setTextColor('#0055ac')
        .setFont('helvetica', 'bold')
        .setFontSize(12)
        .text(
          formal
            ? 'COMITÉ SOCIAL ET ÉCONOMIQUE     /     PAU-LESCAR'
            : 'TATWIN    /    ATELIER 01      •      RECLASSEMENT OU LICENCIEMENT ?',
          38,
          33,
        );
      doc
        .setFontSize(25)
        .setTextColor('#172941')
        .text(clean(title) + (cont ? ' (suite)' : ''), 38, 75);
      y = 138;
    }
    function paragraph(
      value: string,
      size: number,
      bold = false,
      blue = false,
    ) {
      const style = () =>
        doc
          .setFont('helvetica', bold ? 'bold' : 'normal')
          .setFontSize(size)
          .setTextColor(blue ? '#0055ac' : '#192b42');
      style();
      const lines: string[] = doc.splitTextToSize(clean(value), width - 82);
      for (const line of lines) {
        if (y > height - 60) {
          page(true);
          style();
        }
        doc.text(line, 39, y);
        y += size * 1.35;
      }
      y += 12;
    }
    page();
    paragraph(prompt, 15);
    fields.forEach((field, j) => {
      if (y > height - 100) page(true);
      paragraph(field, 14, true, true);
      paragraph(values[j]?.trim() || 'Non renseigné', formal ? 14 : 18);
    });
  });
  const total = doc.getNumberOfPages();
  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    doc.setFontSize(10).setTextColor('#49596e').setFont('helvetica', 'normal');
    doc.text(
      'Les outils CSE    /    Fabrice Avrila pour FORMOZ',
      38,
      height - 23,
    );
    doc.text(i + ' / ' + total, width - 38, height - 23, { align: 'right' });
  }
  doc.save(
    onlyOpinion
      ? 'Avis-motive-CSE-Reclassement.pdf'
      : 'Atelier-01-Reclassement-CSE.pdf',
  );
}
