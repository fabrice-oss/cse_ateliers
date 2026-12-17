import { jsPDF } from 'jspdf';
import { scenes } from './scenes';

export async function exportAnswers(answers: string[][]) {
  const pdf = new jsPDF({orientation:'landscape', format:'a4', unit:'mm', compress:true});
  for (const [index, scene] of scenes.entries()) {
    const image = new Image();
    image.src = scene.src;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Image indisponible');
    context.drawImage(image, 0, 0);
    const jpeg = canvas.toDataURL('image/jpeg', .92);
    let y = 0;
    function sheet() {
      if (index || y) pdf.addPage();
      pdf.setFillColor('#0f523d').rect(0, 0, 297, 26, 'F');
      pdf.setTextColor('#dff16a').setFontSize(11).text('CHASSE AUX RISQUES     /     IMAGE ' + (index + 1) + ' SUR 5', 10, 9);
      pdf.setTextColor('#ffffff').setFontSize(18).text(scene.name, 10, 20);
      pdf.addImage(jpeg, 'JPEG', 9, 35, 177, 132.75, scene.id);
      pdf.setTextColor('#16342b').setFontSize(13).text('Risques identifiés', 193, 36);
      pdf.setFontSize(11);
      y = 41;
    }
    sheet();
    answers[index].forEach((value, i) => {
      const lines: string[] = pdf.splitTextToSize(value.trim() || '—', 82);
      if (y + 5 * lines.length + 5 > 202 && y > 41) sheet();
      for (let start = 0; start < lines.length;) {
        if (y + 10 > 202) sheet();
        const chunk = lines.slice(start, start + Math.floor((202 - y - 5) / 5));
        pdf.setDrawColor('#c5d6ce').line(193, y, 288, y);
        pdf.setTextColor('#176f52').text(String(i + 1).padStart(2, '0'), 193, y + 6);
        pdf.setTextColor('#16342b').text(chunk, 204, y + 6);
        y += 5 + chunk.length * 5;
        start += chunk.length;
      }
    });
  }
  pdf.save('Chasse-aux-risques-reponses.pdf');
}
