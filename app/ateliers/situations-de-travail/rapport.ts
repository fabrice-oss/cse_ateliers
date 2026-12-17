import { jsPDF } from 'jspdf';
import { identity, sections, columns, dates, scales, levels, rows, rating, type Answers } from './grille';

export function report(data: Answers) {
  const pdf = new jsPDF({orientation:'landscape',unit:'mm',format:'a4',compress:true});
  const ink = '#16342b';
  const date = (n:number) => data['date'+n]?.split('-').reverse().join('/') || '—';
  let page = 0;
  function table(title:string, widths:number[], headings:string[], entries:string[][], colors:string[] = [], centered:number[] = [], repeated:number[] = [0]) {
    const positions = widths.map((_, i) => 10 + widths.slice(0, i).reduce((sum, width) => sum + width, 0));
    let y = 0;
    const size = widths.length > 4 ? 10 : 12;
    function wrap(text:string, width:number, bold:boolean, fontSize:number) {
      pdf.setFont('helvetica',bold?'bold':'normal').setFontSize(fontSize);
      return pdf.splitTextToSize(text?.trim().normalize().replace(/[\u202f\u00a0]/g,' ') || '—', width-5) as string[];
    }
    function paint(cells:string[][],height:number,fill:string,head=false,color?:string) {
      widths.forEach((width,i) => {
        const x = positions[i];
        const lines = cells[i];
        const center = centered.includes(i);
        const last = i===cells.length-1 && color;
        pdf.setFillColor(last || fill).setDrawColor('#d5dfd9').rect(x,y,widths[i],height,'FD');
        pdf.setTextColor(head?'#ffffff':ink).setFontSize(head?10:size).setFont('helvetica',head || i===0 || last?'bold':'normal');
        const baseline = center ? y + (height - (lines.length - 1) * 5) / 2 + 1.25 : y + 5.5;
        pdf.saveGraphicsState();
        pdf.rect(x, y, width, height).clip().discardPath();
        lines.forEach((line,j) => pdf.text(line,center ? x + width / 2 : x + 2.5,baseline + j*5,
          {align: center ? 'center' : 'left'}));
        pdf.restoreGraphicsState();
      });
      y+=height;
    }
    function start() {
      if (page++) pdf.addPage();
      pdf.setFillColor('#0f523d').rect(0,0,297,28,'F');
      pdf.setFont('helvetica','bold').setFontSize(10).setTextColor('#dff16a').text('ATELIER 5    /    ITAMAMI     •     ANALYSE DES SITUATIONS DE TRAVAIL',10,9);
      pdf.setTextColor('#ffffff').setFontSize(20).text(title,10,21);
      pdf.setTextColor(ink).setFont('helvetica','normal').setFontSize(10).text('Document créé et réalisé par Fabrice Avrila',10,203);
      pdf.text(String(page),287,203,{align:'right'});
      y=34;
      const labels=headings.map((s,i)=>wrap(s,widths[i],true,10));
      paint(labels,Math.max(...labels.map(a=>a.length))*5+5,ink,true);
    }
    start();
    entries.forEach((row,n) => {
      const parts=row.map((s,i)=>wrap(s,widths[i],!i || (!!colors[n] && i===row.length-1),size));
      const count=Math.max(...parts.map(a=>a.length));
      const min=colors.length?24:16;
      let from=0;
      while (from<count) {
        if (y>61 && y+Math.max(min,5+5*(count-from))>195) start();
        const take=Math.min(count-from,Math.floor((195-y-5)/5));
        const chunk=parts.map((lines,i)=>from && repeated.includes(i) && lines.length<=from && lines.length<=Math.max(take,Math.floor((min-5)/5)) ? lines : lines.slice(from,from+take));
        paint(chunk,Math.max(min,5+5*take),n%2?'#eff5f2':'#ffffff',false,colors[n]);
        from+=take;
      }
    });
  }
  table('Cadre de l’observation',[90,187],['Renseignement','Données de la visite'],[
    ...identity.map((name,i)=>[name,data['info'+i]]),...dates.map((name,i)=>[name,date(i)])]);
  sections.forEach((s,i)=>table(s.name+' — '+s.title,[105,172],['Questions à se poser','Ce que l’élu a observé et ce que le salarié a dit'],
    s.questions.map((q,j)=>[q,data['q'+i+'-'+j]])));
  // Keep each heading, width and answer together, including when a field is empty.
  const analysis = [
    { heading:'N°', width:11, value:(n:number)=>String(n), centered:true },
    { heading:columns[0], width:48, value:(n:number)=>data['r'+n+'-0'] },
    { heading:columns[1], width:41, value:(n:number)=>data['r'+n+'-1'] },
    { heading:columns[2], width:36, value:(n:number)=>data['r'+n+'-2'] },
    { heading:columns[3], width:52, value:(n:number)=>data['r'+n+'-3'] },
    { heading:'Gravité', width:22, value:(n:number)=>data['g'+n], centered:true },
    { heading:'Fréquence', width:27, value:(n:number)=>data['f'+n], centered:true },
    { heading:'Criticité G × F', width:40, centered:true, value:(n:number)=>{
      const r = rating(data,n);
      return r ? [r.score,r.level,r.action].join('\n') : '—';
    }},
  ];
  const fixed = analysis.flatMap((column,i)=>column.centered ? [i] : []);
  table('Analyse des cinq situations de travail', analysis.map(c=>c.width), analysis.map(c=>c.heading),
    rows.map(n=>analysis.map(c=>c.value(n) ?? '')), rows.map(n=>rating(data,n)?.color || ''), fixed, fixed);
  table('Repères de cotation',[24,98,81,74],['Niveau','Gravité (G)','Fréquence (F)','Criticité (G × F)'],
    levels.map(([range,label,action],i)=>[String(i+1),scales[0][i],scales[1][i],range+' · '+label+'\n'+action]),levels.map(l=>l[3]));
  return pdf;
}
