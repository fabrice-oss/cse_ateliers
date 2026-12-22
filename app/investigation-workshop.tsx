'use client';

/* eslint-disable react-hooks/set-state-in-effect */

import './tree-confirm.css';
import './tree-editor.css';
import InvestigationVideo from './investigation-video';

import { Children, type ReactNode, useCallback, useEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import {
  type ReactFlowInstance,
  applyEdgeChanges,
  applyNodeChanges,
  Background,
  Controls,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  type Edge,
  type EdgeChange,
  type Node,
  type NodeChange,
  type NodeProps,
} from '@xyflow/react';

import {
  consequenceTypes,
  epiOptions,
  eventTypes,
  externalHelpOptions,
  fixedTrainings,
  injuryOptions,
  itamamiLetters,
  nuisanceOptions,
  scheduleOptions,
  steps,
  type EventType,
} from './investigation-data';

type CauseNature = 'Humaine' | 'Organisationnelle' | 'Technique';

type Witness = { id: string; name: string; role: string; statement: string };
type ExtraTraining = { id: string; name: string; date: string };
type Fact = {
  id: string;
  description: string;
  nature: CauseNature;
  parentId: string;
  excerpt?: string;
};

type CauseNodeData = { change?: () => void;
  label: string;
  nature?: CauseNature;
  ultimate?: boolean;
};

type CauseFlowNode = Node<CauseNodeData, 'causeFact'>;

type InvestigationData = {
  // 01 — cadrer
  eventType: EventType;
  company: string;
  site: string;
  accidentDate: string;
  accidentTime: string;
  investigators: string;
  cseInvestigation: boolean;
  sstIntervened: boolean;
  firstAidBy: string;
  firstAid: string;
  benignRegister: boolean;
  externalHelpKinds: string[];
  externalHelp: string;
  // 02 — individu (I)
  victimName: string;
  victimFirstName: string;
  victimAge: string;
  victimSex: string;
  victimJob: string;
  victimPosition: string;
  victimTenure: string;
  victimCompanyEntry: string;
  victimUnit: string;
  schedules: string[];
  trainings: Record<string, string>;
  extraTrainings: ExtraTraining[];
  victimTraining: string;
  lastMedicalVisit: string;
  // 03 — tâche (T/A)
  usualTask: string;
  // 04 — matériel (Ma)
  equipment: string;
  products: string;
  materials: string;
  fdsChecked: string;
  epis: string[];
  otherEpi: string;
  collectiveProtection: string;
  // 05 — milieu (Mi)
  sector: string;
  subSector: string;
  usualWorkstation: boolean;
  floorCondition: string;
  cluttered: boolean;
  levelDifferences: boolean;
  nuisanceKinds: string[];
  nuisances: string;
  lightingOk: boolean;
  tripFrom: string;
  tripTo: string;
  tripReason: string;
  // 06 — conséquences
  consequenceType: string;
  daysOff: string;
  injuryLocation: string;
  injuryTypes: string[];
  injuryNature: string;
  // 07 — récit
  narrative: string;
  harmfulEvent: string;
};

const STORAGE_KEY = 'cse-enquete-atmp-v2';
const LEGACY_STORAGE_KEY = 'cse-enquete-atmp-v1';
const DAMAGE_ID = 'fait-dommageable';
const TOTAL_STEPS = steps.length;

const makeId = () => typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
const blankWitness = (): Witness => ({ id: makeId(), name: '', role: '', statement: '' });
const blankFact = (): Fact => ({ id: makeId(), description: '', nature: 'Organisationnelle', parentId: DAMAGE_ID });

const initialData: InvestigationData = {
  eventType: 'Accident du travail', company: '', site: '', accidentDate: '', accidentTime: '', investigators: '', cseInvestigation: true,
  sstIntervened: false, firstAidBy: '', firstAid: '', benignRegister: false, externalHelpKinds: [], externalHelp: '',
  victimName: '', victimFirstName: '', victimAge: '', victimSex: '', victimJob: '', victimPosition: '', victimTenure: '', victimCompanyEntry: '', victimUnit: '',
  schedules: ['Journée'], trainings: {}, extraTrainings: [], victimTraining: '', lastMedicalVisit: '',
  usualTask: '',
  equipment: '', products: '', materials: '', fdsChecked: 'Non concerné', epis: [], otherEpi: '', collectiveProtection: '',
  sector: '', subSector: '', usualWorkstation: true, floorCondition: '', cluttered: false, levelDifferences: false, nuisanceKinds: [], nuisances: '', lightingOk: true,
  tripFrom: '', tripTo: '', tripReason: '',
  consequenceType: 'Accident déclaré sans arrêt', daysOff: '', injuryLocation: '', injuryTypes: [], injuryNature: '',
  narrative: '', harmfulEvent: '',
};

const exampleData: InvestigationData = {
  eventType: 'Accident du travail', company: 'Imprimerie Horizon', site: 'Atelier de façonnage — site de Bègles', accidentDate: '2026-03-12', accidentTime: '10:20',
  investigators: 'Lina Morel, élue CSE\nMarc Roy, responsable production', cseInvestigation: true,
  sstIntervened: true, firstAidBy: 'Sauveteur secouriste du travail de l’atelier', firstAid: 'Nettoyage de la plaie, pansement compressif puis mise au repos.',
  benignRegister: false, externalHelpKinds: ['Hôpital / CHU / Clinique'], externalHelp: 'Consultation aux urgences organisée par l’entreprise.',
  victimName: 'Martin', victimFirstName: 'Camille', victimAge: '34', victimSex: 'Femme', victimJob: 'Conductrice de ligne', victimPosition: 'Massicot industriel M4',
  victimTenure: '8 mois au poste', victimCompanyEntry: '2021-09-06', victimUnit: 'Façonnage', schedules: ['Matin'],
  trainings: { 'Formation au poste de travail': '2025-08-04' },
  extraTrainings: [{ id: 'ex-t1', name: 'Accueil sécurité', date: '2021-09-06' }],
  victimTraining: 'Habilitée à la conduite du massicot depuis sa formation au poste.', lastMedicalVisit: '2025-11-18',
  usualTask: 'Régler le massicot, positionner les piles de papier, lancer la coupe puis évacuer les formats. Le nettoyage des chutes se fait normalement machine arrêtée, outil consigné et carter fermé.',
  equipment: 'Massicot M4, poussoir arrière et bac de récupération des chutes.', products: '', materials: 'Piles de papier 70 g, format raisin.',
  fdsChecked: 'Non concerné', epis: ['Chaussures de sécurité', 'Gants anti-coupure'], otherEpi: '', collectiveProtection: 'Carter mobile avec interverrouillage.',
  sector: 'Atelier de façonnage', subSector: 'Ligne M4', usualWorkstation: true, floorCondition: 'Sol sec et dégagé.', cluttered: false, levelDifferences: false,
  nuisanceKinds: ['Bruit'], nuisances: 'Bruit ambiant et cadence élevée en fin de série.', lightingOk: true, tripFrom: '', tripTo: '', tripReason: '',
  consequenceType: 'Accident déclaré avec arrêt', daysOff: '12', injuryLocation: 'Index de la main gauche',
  injuryTypes: ['Plaie profonde'], injuryNature: 'Plaie profonde avec atteinte tendineuse suspectée.',
  narrative: 'À 10 h 20, une chute de papier reste coincée près de la lame. La production accuse du retard. Camille ouvre le carter et retire la chute sans couper l’alimentation générale. Le poussoir se remet en mouvement pendant que sa main se trouve dans la zone dangereuse. Son index heurte une arête métallique.',
  harmfulEvent: 'L’index gauche heurte une arête du massicot en mouvement, provoquant une plaie profonde.',
};

const exampleFacts: Fact[] = [
  { id: 'ex-1', description: 'La main se trouve dans la zone dangereuse lorsque le poussoir redémarre.', nature: 'Humaine', parentId: DAMAGE_ID },
  { id: 'ex-2', description: 'Le carter est ouvert sans coupure de l’alimentation générale.', nature: 'Technique', parentId: 'ex-1' },
  { id: 'ex-3', description: 'Une chute de papier est coincée près de la lame.', nature: 'Technique', parentId: 'ex-1' },
  { id: 'ex-4', description: 'La procédure de débourrage ne prévoit pas de point de consignation accessible.', nature: 'Organisationnelle', parentId: 'ex-2' },
  { id: 'ex-5', description: 'Le dispositif d’interverrouillage n’empêche pas le mouvement du poussoir.', nature: 'Technique', parentId: 'ex-2' },
  { id: 'ex-6', description: 'Le retard de production conduit l’équipe à écourter les arrêts de ligne.', nature: 'Organisationnelle', parentId: 'ex-3' },
];

const formatDate = (value: string) => value ? new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' }).format(new Date(`${value}T12:00:00`)) : 'Non renseignée';
const short = (value: string, max = 160) => value.trim().length > max ? `${value.trim().slice(0, max - 1)}…` : value.trim() || 'Non renseigné';
const listOrNone = (values: string[], extra = '') => [...values, extra].filter(Boolean).join(', ') || 'Non renseigné';

const flowEdge = (source: string, target: string, id: string): Edge => ({
  id,
  source,
  target,
  type: 'smoothstep',
  markerEnd: { type: MarkerType.ArrowClosed, color: '#687d74', width: 18, height: 18 },
  style: { stroke: '#687d74', strokeWidth: 2 },
});

const buildInitialGraph = (facts: Fact[], ultimateLabel: string) => {
  const shownFacts = facts.filter((fact) => fact.description.trim());
  const validIds = new Set([DAMAGE_ID, ...shownFacts.map((fact) => fact.id)]);
  const parentOf = new Map(shownFacts.map((fact) => [fact.id, validIds.has(fact.parentId) ? fact.parentId : DAMAGE_ID]));
  const depthOf = (id: string, seen = new Set<string>()): number => {
    const parentId = parentOf.get(id) || DAMAGE_ID;
    if (parentId === DAMAGE_ID || seen.has(parentId)) return 1;
    return 1 + depthOf(parentId, new Set([...seen, id]));
  };
  const levels = new Map<number, Fact[]>();
  shownFacts.forEach((fact) => {
    const depth = depthOf(fact.id);
    levels.set(depth, [...(levels.get(depth) || []), fact]);
  });
  const nodes: CauseFlowNode[] = shownFacts.map((fact) => {
    const level = depthOf(fact.id);
    const group = levels.get(level) || [];
    const index = group.findIndex((item) => item.id === fact.id);
    return {
      id: fact.id,
      type: 'causeFact',
      position: { x: 920 - level * 310, y: 70 + index * 150 },
      data: { label: fact.description, nature: fact.nature },
      deletable: false,
    };
  });
  nodes.push({
    id: DAMAGE_ID,
    type: 'causeFact',
    position: { x: 960, y: Math.max(100, (Math.max(1, ...Array.from(levels.values(), (group) => group.length)) - 1) * 75) },
    data: { label: ultimateLabel.trim() || 'Fait ultime à préciser', ultimate: true },
    draggable: true,
    deletable: false,
  });
  return { nodes };
};

function normalizeFact(text: string) {
  return text.trim().replace(/[.!?…]+$/u, '').replace(/\s+/g, ' ').toLocaleLowerCase('fr');
}

export default function InvestigationWorkshop({preview=false}: {preview?: boolean}) {
  const storage = preview ? 'demo-enquete-08' : STORAGE_KEY;
  const legacy = preview ? 'demo-enquete-legacy' : LEGACY_STORAGE_KEY;
  const [step, setStep] = useState(1);
  const [data, setData] = useState<InvestigationData>(initialData);
  const [witnesses, setWitnesses] = useState<Witness[]>([blankWitness()]);
  const [facts, setFacts] = useState<Fact[]>([blankFact()]);
  const [graphNodes, setGraphNodes] = useState<CauseFlowNode[]>([]);
  const [graphEdges, setGraphEdges] = useState<Edge[]>([]);
  const [graphSeeded, setGraphSeeded] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [savedLabel, setSavedLabel] = useState('Sauvegarde locale active');
  const confirmation = useRef<HTMLDialogElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [extraTrainingName, setExtraTrainingName] = useState('');
  const [extraTrainingDate, setExtraTrainingDate] = useState('');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storage) || localStorage.getItem(legacy);
      if (!saved && preview) {
        setStep(8);
        setData({...initialData, narrative:'Le raccord fuit. Le sol est mouillé. Camille glisse.', harmfulEvent:'Camille tombe au sol'});
        setWitnesses([{...blankWitness(), statement:'Camille traverse le passage.'}]);
        const demo: Fact[] = ['Le raccord fuit', 'Le sol est mouillé', 'Camille glisse'].map((description,i)=>({...blankFact(), id:'demo'+i, description, nature:i===2?'Humaine':'Technique'}));
        setFacts(demo);
        setGraphNodes(buildInitialGraph(demo, 'Camille tombe au sol').nodes.map((n,i)=>({...n, position:{x:i*365,y:100}})));
        setGraphSeeded(true);
        setGraphEdges(demo.map((f,i)=>flowEdge(f.id,demo[i+1]?.id??DAMAGE_ID,'demo-edge'+i)));
      }
      if (saved) {
        const parsed = JSON.parse(saved) as {
          data?: Partial<InvestigationData> & { victimSchedule?: string };
          witnesses?: Witness[];
          facts?: Fact[];
          graphNodes?: CauseFlowNode[];
          graphEdges?: Edge[];
          step?: number;
        };
        if (parsed.data) {
          // Les brouillons de la première version ne connaissaient qu'un
          // horaire unique ; il devient une case cochée parmi d'autres.
          const { victimSchedule, ...rest } = parsed.data;
          setData({
            ...initialData,
            ...rest,
            schedules: rest.schedules?.length ? rest.schedules : victimSchedule ? [victimSchedule] : initialData.schedules,
          });
        }
        if (parsed.witnesses?.length) setWitnesses(parsed.witnesses);
        if (parsed.facts?.length) setFacts(parsed.facts);
        if (Array.isArray(parsed.graphNodes)) {
          setGraphNodes(parsed.graphNodes);
          setGraphSeeded(true);
        }
        if (Array.isArray(parsed.graphEdges)) {
          // Les anciennes liaisons automatiques utilisaient les deux identifiants des faits.
          setGraphEdges(parsed.graphEdges.filter(edge => edge.id !== `edge-${edge.source}-${edge.target}`));
        }
        if (parsed.step && parsed.step >= 1 && parsed.step <= TOTAL_STEPS) setStep(parsed.step);
      }
    } catch {
      setSavedLabel('Sauvegarde indisponible');
    } finally {
      setHydrated(true);
    }
  }, [storage, legacy, preview]);

  useEffect(() => {
    if (!hydrated) return;
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(storage, JSON.stringify({ data, witnesses, facts, graphNodes, graphEdges, step }));
        localStorage.removeItem(legacy);
        setSavedLabel('Enregistré sur cet appareil');
      } catch {
        setSavedLabel('Sauvegarde indisponible');
      }
    }, 250);
    return () => window.clearTimeout(timer);
  }, [data, witnesses, facts, graphNodes, graphEdges, step, hydrated, storage, legacy]);

  const usableWitnesses = useMemo(() => witnesses.filter((item) => item.name.trim() || item.role.trim() || item.statement.trim()), [witnesses]);
  const usableFacts = useMemo(() => facts.filter((item) => item.description.trim()), [facts]);

  const [videoOpen, setVideoOpen] = useState(false);
  const goToStep = (next: number) => {
    setStep(next);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  useEffect(() => {
    if (!hydrated) return;
    const defaults = buildInitialGraph(usableFacts, data.harmfulEvent);
    const validIds = new Set(defaults.nodes.map((node) => node.id));
    if (!graphSeeded) {
      setGraphNodes(defaults.nodes);
      setGraphSeeded(true);
      return;
    }
    setGraphNodes((current) => {
      const currentById = new Map(current.map((node) => [node.id, node]));
      return defaults.nodes.map((node) => {
        const existing = currentById.get(node.id);
        return existing ? { ...node, position: existing.position, selected: existing.selected } : node;
      });
    });
    setGraphEdges((current) => current.filter((edge) => validIds.has(edge.source) && validIds.has(edge.target) && edge.source !== DAMAGE_ID));
  }, [data.harmfulEvent, graphSeeded, hydrated, usableFacts]);

  const updateData = <K extends keyof InvestigationData>(key: K, value: InvestigationData[K]) => setData((current) => ({ ...current, [key]: value }));
  const toggleIn = (key: 'epis' | 'externalHelpKinds' | 'nuisanceKinds' | 'injuryTypes' | 'schedules', value: string) =>
    setData((current) => ({ ...current, [key]: current[key].includes(value) ? current[key].filter((item) => item !== value) : [...current[key], value] }));
  const updateWitness = (id: string, key: keyof Witness, value: string) => setWitnesses((current) => current.map((item) => item.id === id ? { ...item, [key]: value } : item));
  const suggestions = useMemo(()=>{
    const known = new Set([data.harmfulEvent,...facts.flatMap(f=>[f.description,f.excerpt||''])].map(normalizeFact));
    const result: string[] = [];
    for (const text of [...witnesses.map(w=>w.statement), data.narrative]) {
      for (const sentence of text.split(/(?:[.!?…]+(?:\s+|$)|[;\n]+)/u)) {
        const key = normalizeFact(sentence);
        if (!key || known.has(key)) continue;
        known.add(key);
        result.push(sentence.trim());
      }
    }
    return result;
  },[facts,witnesses,data.narrative,data.harmfulEvent]);
  const excerpts = suggestions.length > 0 && <details className="fact-excerpts">
    <summary>Extraits à vérifier dans l’arbre ({suggestions.length})</summary>
    <ul>{suggestions.map(text=><li key={text}>{text}</li>)}</ul>
  </details>;

  const addExtraTraining = () => {
    const name = extraTrainingName.trim();
    if (!name) return;
    updateData('extraTrainings', [...data.extraTrainings, { id: makeId(), name, date: extraTrainingDate }]);
    setExtraTrainingName('');
    setExtraTrainingDate('');
  };

  const loadExample = () => {
    setData(exampleData);
    setWitnesses([{ id: makeId(), name: 'Noah Bernard', role: 'Aide-conducteur', statement: 'Il confirme le redémarrage du poussoir après l’ouverture du carter.' }]);
    setFacts(exampleFacts);
    const exampleGraph = buildInitialGraph(exampleFacts, exampleData.harmfulEvent);
    setGraphNodes(exampleGraph.nodes);
    setGraphEdges([]);
    setGraphSeeded(true);
    goToStep(1);
  };

  const resetWorkshop = () => {
    if (!window.confirm('Effacer le brouillon enregistré sur cet appareil ?')) return;
    setData(initialData);
    setWitnesses([blankWitness()]);
    setFacts([blankFact()]);
    setGraphNodes([]);
    setGraphEdges([]);
    setGraphSeeded(true);
    goToStep(1);
    localStorage.removeItem(storage);
    localStorage.removeItem(legacy);
  };

  const downloadPowerPoint = async () => {
    setIsExporting(true);
    try {
      const PptxGenJS = (await import('pptxgenjs')).default;
      const pptx = new PptxGenJS();
      pptx.layout = 'LAYOUT_WIDE';
      pptx.author = 'Les ateliers du CSE';
      pptx.subject = 'Rapport d’enquête après un accident du travail ou une maladie professionnelle';
      pptx.title = `Enquête ${data.eventType} — ${data.company || 'CSE'}`;
      pptx.company = data.company || 'CSE';
      pptx.theme = { headFontFace: 'Aptos Display', bodyFontFace: 'Aptos' };
      pptx.defineSlideMaster({
        title: 'REPORT',
        background: { color: 'F4F6F2' },
        objects: [
          { rect: { x: 0, y: 0, w: 13.333, h: 0.18, fill: { color: 'DFF16A' }, line: { color: 'DFF16A' } } },
          { text: { text: 'LES ATELIERS DU CSE', options: { x: 0.6, y: 7.05, w: 4.6, h: 0.18, fontFace: 'Aptos', fontSize: 7, bold: true, color: '52655D', charSpacing: 1.2, margin: 0 } } },
          { text: { text: 'Rapport d’enquête AT/MP', options: { x: 9.2, y: 7.05, w: 3.5, h: 0.18, fontFace: 'Aptos', fontSize: 7, color: '52655D', align: 'right', margin: 0 } } },
        ],
        slideNumber: { x: 12.78, y: 7.05, w: 0.22, h: 0.18, fontFace: 'Aptos', fontSize: 7, color: '52655D', align: 'right', margin: 0 },
      });

      const addTitle = (slide: ReturnType<typeof pptx.addSlide>, title: string, kicker: string) => {
        slide.addText(kicker.toUpperCase(), { x: 0.65, y: 0.55, w: 4.5, h: 0.26, fontSize: 8, bold: true, color: '176F52', charSpacing: 1.4, margin: 0 });
        slide.addText(title, { x: 0.65, y: 0.92, w: 11.9, h: 0.56, fontSize: 28, bold: false, color: '16342B', margin: 0, breakLine: false, fit: 'shrink' });
      };
      const cover = pptx.addSlide('REPORT');
      cover.background = { color: '16342B' };
      cover.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 0.22, h: 7.5, fill: { color: 'DFF16A' }, line: { color: 'DFF16A' } });
      cover.addText('COMITÉ SOCIAL ET ÉCONOMIQUE', { x: 0.85, y: 0.8, w: 5.8, h: 0.3, fontSize: 10, bold: true, color: 'DFF16A', charSpacing: 1.6, margin: 0 });
      cover.addText('Rapport d’enquête\nAT/MP', { x: 0.85, y: 1.45, w: 8.4, h: 1.55, fontSize: 36, color: 'FFFFFF', bold: false, breakLine: false, margin: 0, fit: 'shrink' });
      cover.addText(data.eventType, { x: 0.88, y: 3.35, w: 5.8, h: 0.4, fontSize: 18, bold: true, color: 'FFFFFF', margin: 0 });
      cover.addText(`${data.company || 'Entreprise non renseignée'}\n${formatDate(data.accidentDate)}${data.accidentTime ? ` à ${data.accidentTime}` : ''}`, { x: 0.88, y: 3.92, w: 6.4, h: 0.9, fontSize: 16, color: 'D4E0DB', breakLine: false, margin: 0.01, fit: 'shrink' });
      cover.addText('Document de travail à valider collectivement avant diffusion', { x: 0.88, y: 6.45, w: 6.6, h: 0.28, fontSize: 9, color: 'B7C8C1', margin: 0 });
      cover.addShape(pptx.ShapeType.ellipse, { x: 9.65, y: 1.1, w: 2.15, h: 2.15, fill: { color: 'DFF16A', transparency: 8 }, line: { color: 'DFF16A' } });
      cover.addText('CSE', { x: 9.65, y: 1.83, w: 2.15, h: 0.5, fontSize: 27, bold: true, color: '16342B', align: 'center', margin: 0 });

      const method = pptx.addSlide('REPORT');
      addTitle(method, 'La méthode suivie', '00 · Cadre de travail');
      method.addText('L’enquête décrit le travail réel avant de chercher un responsable. Quatre familles de faits sont passées en revue, puis reliées entre elles dans l’arbre des causes.', { x: 0.65, y: 1.65, w: 11.9, h: 0.55, fontSize: 15, color: '30483F', margin: 0, breakLine: false, fit: 'shrink' });
      itamamiLetters.forEach((letter, index) => {
        const x = 0.65 + index * 3.05;
        method.addShape(pptx.ShapeType.roundRect, { x, y: 2.5, w: 2.8, h: 2.35, fill: { color: 'FFFFFF' }, line: { color: 'D7DFDA' }, rectRadius: 0.06 });
        method.addText(letter.code, { x, y: 2.75, w: 2.8, h: 0.6, align: 'center', fontSize: 30, bold: true, color: '176F52', margin: 0 });
        method.addText(letter.label, { x, y: 3.42, w: 2.8, h: 0.34, align: 'center', fontSize: 13, bold: true, color: '16342B', margin: 0, fit: 'shrink' });
        method.addText(letter.hint, { x: x + 0.18, y: 3.8, w: 2.44, h: 0.9, align: 'center', fontSize: 10, color: '52655D', valign: 'top', margin: 0, fit: 'shrink' });
      });
      method.addText(data.cseInvestigation ? 'Enquête menée par les représentants du personnel au sens de l’article L. 2312-5 du Code du travail.' : 'Enquête menée dans le cadre des travaux du CSE.', { x: 0.65, y: 5.25, w: 11.9, h: 0.4, fontSize: 11, italic: true, color: '52655D', margin: 0 });

      // Each row keeps its label, value and (for facts) original number together.
      const table = (title: string, section: string, rows: string[][],
        headers = ['Rubrique', 'Réponse'], widths = [4, 8]) => {
        const wrap = (value: string, col: number) => {
          const limit = Math.floor((widths[col] - 0.24) * 9);
          return (value.trim() || 'Non renseigné').split(/\r?\n/).flatMap(line => {
            const lines = [];
            while (line.length > limit) {
              const space = line.lastIndexOf(' ', limit);
              const end = space > 0 ? space : limit;
              lines.push(line.slice(0, end));
              line = line.slice(end).trimStart();
            }
            return [...lines, line];
          });
        };
        type Row = { cells: string[]; height: number };
        const pages: Row[][] = [[]];
        let used = 0;
        for (const row of rows) {
          const columns = row.map(wrap);
          const count = Math.max(...columns.map(lines => lines.length));
          for (let offset = 0; offset < count; offset += 16) {
            const height = 0.19 + Math.min(16, count - offset) * 0.25;
            if (used + height > 4.65) {
              pages.push([]);
              used = 0;
            }
            const cells = columns.map((lines, i) => {
              if (offset && i === 0 && lines.length <= 16) return lines.join('\n');
              if (offset && headers[i] === 'Nature') return row[i];
              return lines.slice(offset, offset + 16).join('\n');
            });
            pages[pages.length - 1].push({cells, height});
            used += height;
          }
        }
        pages.forEach((page, index) => {
          const slide = pptx.addSlide('REPORT');
          addTitle(slide, pages.length > 1 ? `${title} (${index + 1}/${pages.length})` : title, section);
          if (!page.length) {
            slide.addText('Aucune saisie', {x: 0.65, y: 1.8, w: 12, h: 0.5, fontSize: 16, color: '52655D'});
            return;
          }
          slide.addTable([headers, ...page.map(row => row.cells)].map((row, r) =>
            row.map((text, c) => ({text, options: {
              fill: {color: !r ? '16342B' : r % 2 ? 'FFFFFF' : 'EAF0EB'},
              color: !r ? 'FFFFFF' : c ? '243C33' : '176F52', bold: !r || !c,
            }}))), {
            x: 0.65, y: 1.65, w: 12, colW: widths, rowH: [0.44, ...page.map(row => row.height)],
            autoPage: false, fontFace: 'Aptos', fontSize: 13, valign: 'middle',
            margin: [0.04, 0.1, 0.04, 0.1], border: {type: 'solid', pt: 0.5, color: 'D7DFDA'},
          });
        });
      };
      const yes = (value: boolean) => value ? 'Oui' : 'Non';
      table('Événement et cadre de l’enquête', '01 · Cadrer', [
        ['Type d’événement', data.eventType], ['Raison sociale', data.company],
        ['Enquêteurs', data.investigators], ['Date de l’événement', formatDate(data.accidentDate)],
        ['Heure', data.accidentTime], ['Site de l’événement', data.site], ['Enquête du CSE', yes(data.cseInvestigation)],
      ]);
      table('Secours et premiers soins', '01 · Cadrer', [
        ['Premiers soins donnés par', data.firstAidBy], ['Soins réalisés', data.firstAid],
        ['Intervention du SST', yes(data.sstIntervened)], ['Registre des accidents bénins', yes(data.benignRegister)],
        ['Secours extérieurs', listOrNone(data.externalHelpKinds)], ['Précisions', data.externalHelp],
      ]);
      table('La personne concernée', '02 · Individu', [
        ['Nom ou identifiant anonymisé', data.victimName], ['Prénom', data.victimFirstName],
        ['Âge', data.victimAge], ['Sexe', data.victimSex], ['Profession', data.victimJob],
        ['Poste au moment de l’événement', data.victimPosition], ['Ancienneté au poste', data.victimTenure],
        ['Entrée dans l’entreprise', formatDate(data.victimCompanyEntry)], ['Unité de travail', data.victimUnit],
        ['Horaires', listOrNone(data.schedules)],
      ]);
      table('Formations et compétences', '02 · Individu', [
        ...fixedTrainings.filter(name => data.trainings[name]).map(name => [name, formatDate(data.trainings[name])]),
        ...data.extraTrainings.map(item => [item.name, formatDate(item.date)]),
        ['Précisions', data.victimTraining], ['Dernière visite médicale', formatDate(data.lastMedicalVisit)],
      ]);
      table('Tâche et activité', '03 · Tâche', [['Travail habituel', data.usualTask]]);
      table('Matériels et produits', '04 · Matériel', [
        ['Équipements de travail', data.equipment], ['Matières', data.materials], ['Produits utilisés', data.products],
        ['Fiche de données de sécurité', data.products ? data.fdsChecked : 'Non concerné'],
      ]);
      table('Protections individuelles et collectives', '04 · Matériel', [
        ['EPI portés', listOrNone(data.epis)], ['Autres EPI', data.otherEpi], ['Protections collectives', data.collectiveProtection],
      ]);
      table('Le milieu de travail', '05 · Milieu', [
        ['Secteur', data.sector], ['Sous-secteur ou machine', data.subSector], ['Poste habituel', yes(data.usualWorkstation)],
        ['État du sol', data.floorCondition], ['Encombrement', yes(data.cluttered)], ['Différences de niveau', yes(data.levelDifferences)],
        ['Éclairage satisfaisant', yes(data.lightingOk)], ['Nuisances', listOrNone(data.nuisanceKinds)], ['Précisions', data.nuisances],
      ]);
      table('Déplacement', '05 · Milieu', [
        ['Lieu de départ', data.tripFrom], ['Lieu d’arrivée', data.tripTo], ['Motif du déplacement', data.tripReason],
      ]);
      table('Conséquences de l’événement', '06 · Conséquences', [
        ['Type', data.consequenceType], ['Nombre de jours d’arrêt', data.daysOff], ['Siège des lésions', data.injuryLocation],
      ]);
      table('Lésions', '06 · Conséquences', [
        ['Nature des lésions', listOrNone(data.injuryTypes)], ['Précisions sur les lésions', data.injuryNature],
      ]);
      table('Reconstitution', '07 · Faits', [['Récit objectif', data.narrative], ['Fait ultime', data.harmfulEvent]]);
      table('Témoins', '07 · Faits', usableWitnesses.map(w => [w.name, w.role, w.statement]),
        ['Nom', 'Poste ou rôle', 'Déclaration'], [2.5, 2.5, 7]);
      table('Liste des faits établis', '07 · Faits',
        facts.flatMap((f, i) => f.description.trim() ? [[`Fait ${i + 1}`, f.description, f.nature]] : []),
        ['N°', 'Description factuelle', 'Nature'], [1.4, 8, 2.6]);

      const tree = pptx.addSlide('REPORT');
      addTitle(tree, 'Arbre des causes', '08 · Enchaînement causal');
      const fallbackGraph = buildInitialGraph(usableFacts, data.harmfulEvent);
      const shownIds = new Set([DAMAGE_ID, ...usableFacts.slice(0, 12).map((fact) => fact.id)]);
      const exportNodes = (graphNodes.length ? graphNodes : fallbackGraph.nodes).filter((node) => shownIds.has(node.id));
      const exportEdges = graphEdges.filter((edge) => shownIds.has(edge.source) && shownIds.has(edge.target));
      const minX = Math.min(...exportNodes.map((node) => node.position.x));
      const maxX = Math.max(...exportNodes.map((node) => node.position.x));
      const minY = Math.min(...exportNodes.map((node) => node.position.y));
      const maxY = Math.max(...exportNodes.map((node) => node.position.y));
      const rangeX = Math.max(1, maxX - minX);
      const rangeY = Math.max(1, maxY - minY);
      const positions = new Map(exportNodes.map((node) => {
        const ultimate = node.id === DAMAGE_ID;
        const w = ultimate ? 2.35 : 1.9;
        const h = ultimate ? 0.9 : 0.78;
        return [node.id, {
          x: 0.68 + ((node.position.x - minX) / rangeX) * (11.92 - w),
          y: 1.65 + ((node.position.y - minY) / rangeY) * (4.55 - h),
          w,
          h,
        }] as const;
      }));
      exportEdges.forEach((edge) => {
        const source = positions.get(edge.source);
        const target = positions.get(edge.target);
        if (!source || !target) return;
        tree.addShape(pptx.ShapeType.line, { x: source.x + source.w, y: source.y + source.h / 2, w: target.x - (source.x + source.w), h: target.y + target.h / 2 - (source.y + source.h / 2), line: { color: '84978F', width: 1.15, beginArrowType: 'none', endArrowType: 'triangle' } });
      });
      exportNodes.forEach((node) => {
        const pos = positions.get(node.id);
        if (!pos) return;
        if (node.id === DAMAGE_ID) {
          tree.addText(`FAIT ULTIME\n${short(data.harmfulEvent, 150)}`, { ...pos, fontSize: 11.5, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle', fill: { color: 'A43D31' }, line: { color: 'A43D31' }, margin: 0.08, fit: 'shrink' });
          return;
        }
        const fact = usableFacts.find((item) => item.id === node.id);
        if (!fact) return;
        const fill = 'FFF2BF';
        const line = 'C99B24';
        tree.addText(short(fact.description, 95), { ...pos, fontSize: 9.5, bold: false, color: '243C33', align: 'center', valign: 'middle', fill: { color: fill }, line: { color: line, width: 1 }, margin: 0.06, fit: 'shrink' });
      });

      const connected = new Set([DAMAGE_ID]);
      const links = graphEdges;
      for (let i = 0; i < usableFacts.length; i++) {
        for (const edge of links) if (connected.has(edge.target)) connected.add(edge.source);
      }
      const rootCauses = usableFacts.filter(f => connected.has(f.id) && !links.some(e => e.target === f.id));
      const roots = pptx.addSlide('REPORT');
      addTitle(roots, 'Faits en amont à examiner', '08 · Prévention');
      if (!rootCauses.length) {
        roots.addText('Aucun fait en amont identifié. Reprenez l’arbre avec le groupe avant de diffuser le rapport.', { x: 0.7, y: 2, w: 11.8, h: 0.7, fontSize: 19, color: '52655D', margin: 0 });
      } else {
        rootCauses.slice(0, 6).forEach((fact, index) => {
          roots.addText(`${index + 1}`.padStart(2, '0'), { x: 0.72, y: 1.75 + index * 0.78, w: 0.5, h: 0.3, fontSize: 11, bold: true, color: '176F52', margin: 0 });
          roots.addText(fact.description, { x: 1.35, y: 1.7 + index * 0.78, w: 10.9, h: 0.48, fontSize: 15, color: '243C33', margin: 0, breakLine: false, fit: 'shrink' });
        });
      }
      roots.addText('L’arbre des causes constitue une hypothèse de travail. Le CSE valide les liens à partir des faits vérifiés et complète ensuite les mesures de prévention.', { x: 0.72, y: 6.3, w: 11.9, h: 0.5, fontSize: 10, italic: true, color: '52655D', margin: 0 });

      const next = pptx.addSlide('REPORT');
      addTitle(next, 'Les suites à donner', '08 · Après l’enquête');
      [
        'Vérifier si ce que révèle l’enquête est déjà pris en compte dans le DUERP, sur l’unité de travail concernée.',
        'Mettre à jour la ligne du risque concerné, ou en créer une nouvelle si le risque n’y figure pas.',
        'Proposer des mesures de prévention en remontant les neuf principes généraux de prévention.',
        'Inscrire le suivi de ces mesures à l’ordre du jour d’une prochaine réunion du CSE.',
      ].forEach((text, index) => {
        next.addShape(pptx.ShapeType.ellipse, { x: 0.72, y: 1.85 + index * 0.95, w: 0.4, h: 0.4, fill: { color: 'DFF16A' }, line: { color: 'DFF16A' } });
        next.addText(String(index + 1), { x: 0.72, y: 1.85 + index * 0.95, w: 0.4, h: 0.4, align: 'center', valign: 'middle', fontSize: 12, bold: true, color: '16342B', margin: 0 });
        next.addText(text, { x: 1.32, y: 1.85 + index * 0.95, w: 11.3, h: 0.44, fontSize: 15, color: '243C33', valign: 'middle', margin: 0, breakLine: false, fit: 'shrink' });
      });

      await pptx.writeFile({ fileName: `rapport-enquete-${(data.company || 'cse').toLowerCase().replace(/[^a-z0-9]+/gi, '-')}.pptx` });
    } catch (error) {
      window.alert(`Le rapport PowerPoint n’a pas pu être créé. ${error instanceof Error ? error.message : 'Veuillez réessayer.'}`);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <main className="investigation-page">
      <header className="investigation-top">
        <h1><span>Atelier 08</span> Accident de travail</h1>
        <button type="button" aria-expanded={videoOpen} onClick={() => setVideoOpen(!videoOpen)}>
          {videoOpen ? 'Masquer la vidéo' : '▷ Vidéo'}
        </button>
        <a href="/ateliers/accident-travail">← Retour</a>
      </header>
      <nav className="investigation-steps" aria-label="Étapes de l’enquête">
        {steps.map(([number, title, subtitle], index) => (
          <button type="button" key={number} title={subtitle}
            aria-current={step === index + 1 ? 'step' : undefined}
            onClick={() => goToStep(index + 1)}>{title}</button>
        ))}
      </nav>
      <section className="investigation-workspace">
        {step === 1 && <CardDeck key={step} step={step} go={goToStep}>
          <div className="investigation-panel">
            <h3>Événement et cadre de l’enquête</h3>
            <div className="investigation-choice-grid five">
              {eventTypes.map((value) => <button type="button" key={value} className={data.eventType === value ? 'selected' : ''} onClick={() => updateData('eventType', value)}>{value}</button>)}
            </div>
            <div className="investigation-form-grid two">
              <label>Raison sociale<input value={data.company} onChange={(event) => updateData('company', event.target.value)} placeholder="Nom de l’entreprise" /></label>
              <label>Enquêteurs<textarea rows={3} value={data.investigators} onChange={(event) => updateData('investigators', event.target.value)} placeholder="Nom et rôle de chaque enquêteur" /></label>
              <label>Date de l’événement<input type="date" value={data.accidentDate} onChange={(event) => updateData('accidentDate', event.target.value)} /></label>
              <label>Heure<input type="time" value={data.accidentTime} onChange={(event) => updateData('accidentTime', event.target.value)} /></label>
              <label className="wide">Site de l’événement<input value={data.site} onChange={(event) => updateData('site', event.target.value)} placeholder="Établissement, atelier, agence…" /></label>
            </div>
            <label className="investigation-toggle"><input type="checkbox" checked={data.cseInvestigation} onChange={(event) => updateData('cseInvestigation', event.target.checked)} /><span>Une enquête au sens de l’article L. 2312-5 du Code du travail est menée par les représentants du personnel</span></label>
          </div>

          <div className="investigation-panel">
            <h3>Secours et premiers soins</h3>
            <div className="investigation-form-grid three">
              <label>Premiers soins donnés par<input value={data.firstAidBy} onChange={(event) => updateData('firstAidBy', event.target.value)} placeholder="Nom du SST, d’un collègue…" /></label>
              <label>Soins réalisés<input value={data.firstAid} onChange={(event) => updateData('firstAid', event.target.value)} /></label>
              <label>Précisions sur les secours extérieurs<input value={data.externalHelp} onChange={(event) => updateData('externalHelp', event.target.value)} /></label>
            </div>
            <div className="investigation-switches">
              <label><input type="checkbox" checked={data.sstIntervened} onChange={(event) => updateData('sstIntervened', event.target.checked)} />Un sauveteur secouriste du travail (SST) est intervenu</label>
              <label><input type="checkbox" checked={data.benignRegister} onChange={(event) => updateData('benignRegister', event.target.checked)} />Inscrit au registre de déclaration des accidents bénins</label>
            </div>
            <p className="field-title">Intervention de secours extérieurs</p>
            <CheckGrid options={externalHelpOptions} selected={data.externalHelpKinds} onToggle={(value) => toggleIn('externalHelpKinds', value)} />
          </div>
        </CardDeck>}

        {step === 2 && <CardDeck key={step} step={step} go={goToStep}>
          <div className="investigation-panel">
            <h3>La personne concernée</h3>
            <div className="investigation-form-grid three">
              <label>Nom ou identifiant anonymisé<input value={data.victimName} onChange={(event) => updateData('victimName', event.target.value)} placeholder="Ex. Salarié A" /></label>
              <label>Prénom<input value={data.victimFirstName} onChange={(event) => updateData('victimFirstName', event.target.value)} /></label>
              <label>Âge<input inputMode="numeric" value={data.victimAge} onChange={(event) => updateData('victimAge', event.target.value)} placeholder="34" /></label>
              <label>Sexe<select value={data.victimSex} onChange={(event) => updateData('victimSex', event.target.value)}><option value="">Non renseigné</option><option>Femme</option><option>Homme</option></select></label>
              <label>Profession<input value={data.victimJob} onChange={(event) => updateData('victimJob', event.target.value)} placeholder="Conductrice de ligne" /></label>
              <label>Poste au moment de l’événement<input value={data.victimPosition} onChange={(event) => updateData('victimPosition', event.target.value)} /></label>
              <label>Ancienneté au poste<input value={data.victimTenure} onChange={(event) => updateData('victimTenure', event.target.value)} placeholder="8 mois" /></label>
              <label>Date d’entrée dans l’entreprise<input type="date" value={data.victimCompanyEntry} onChange={(event) => updateData('victimCompanyEntry', event.target.value)} /></label>
              <label>Unité de travail<input value={data.victimUnit} onChange={(event) => updateData('victimUnit', event.target.value)} placeholder="Ex. façonnage, accueil…" /></label>
              <label>Dernière visite médicale<input type="date" value={data.lastMedicalVisit} onChange={(event) => updateData('lastMedicalVisit', event.target.value)} /></label>
            </div>
            <p className="field-title">Travail posté</p>
            <CheckGrid options={scheduleOptions} selected={data.schedules} onToggle={(value) => toggleIn('schedules', value)} />
          </div>

          <div className="investigation-panel">
            <div className="panel-heading"><div><h3>Formations et compétences</h3><p>Indiquez la date de chaque formation suivie. Un champ laissé vide signifie que la formation n’a pas été suivie — c’est en soi un fait pour l’enquête.</p></div></div>
            <div className="training-rows">
              {fixedTrainings.map((name) => <div className="training-row" key={name}>
                <span>{name}</span>
                <input type="date" value={data.trainings[name] ?? ''} onChange={(event) => updateData('trainings', { ...data.trainings, [name]: event.target.value })} aria-label={name} />
              </div>)}
            </div>
            <div className="investigation-inline-add">
              <label>Autre formation suivie<input value={extraTrainingName} onChange={(event) => setExtraTrainingName(event.target.value)} placeholder="Ex. PRAP, produits chimiques…" /></label>
              <label>Date<input type="date" value={extraTrainingDate} onChange={(event) => setExtraTrainingDate(event.target.value)} /></label>
              <button type="button" onClick={addExtraTraining}>Ajouter</button>
            </div>
            {data.extraTrainings.length > 0 && <ul className="investigation-chip-list">
              {data.extraTrainings.map((item) => <li key={item.id}>
                <strong>{item.name}</strong>
                <small>{item.date ? formatDate(item.date) : 'date non renseignée'}</small>
                <button type="button" onClick={() => updateData('extraTrainings', data.extraTrainings.filter((entry) => entry.id !== item.id))} aria-label={`Retirer ${item.name}`}>Retirer</button>
              </li>)}
            </ul>}
            <label>Précisions (autres compétences, habilitations)<textarea rows={3} value={data.victimTraining} onChange={(event) => updateData('victimTraining', event.target.value)} /></label>
          </div>
        </CardDeck>}

        {step === 3 && <CardDeck key={step} step={step} go={goToStep}>
          <div className="investigation-panel">
            <h3>Tâche et activité</h3>
            <p className="panel-copy">La fiche de poste dit ce qui devrait être fait. L’enquête cherche ce qui était fait : avec quelles adaptations, quelles urgences et quels arrangements du quotidien.</p>
            <label>Travail réalisé habituellement lors de la survenue de l’événement<textarea rows={9} value={data.usualTask} onChange={(event) => updateData('usualTask', event.target.value)} placeholder="Objectif, étapes, fréquence, coordination, consignes et écarts possibles…" /></label>
          </div>
        </CardDeck>}

        {step === 4 && <CardDeck key={step} step={step} go={goToStep}>
          <div className="investigation-panel">
            <h3>Matériels et produits</h3>
            <div className="investigation-form-grid two">
              <label>Équipements de travail<textarea rows={3} value={data.equipment} onChange={(event) => updateData('equipment', event.target.value)} /></label>
              <label>Matières<textarea rows={3} value={data.materials} onChange={(event) => updateData('materials', event.target.value)} /></label>
              <label>Produits utilisés<input value={data.products} onChange={(event) => updateData('products', event.target.value)} /></label>
              {data.products && <label>Fiche de données de sécurité (FDS) consultée<select value={data.fdsChecked} onChange={(event) => updateData('fdsChecked', event.target.value)}><option>Oui</option><option>Non</option><option>Non concerné</option></select></label>}
            </div>
          </div>
          <div className="investigation-panel">
            <h3>Protections individuelles et collectives</h3>
            <p className="field-title">Équipements de protection individuelle portés</p>
            <CheckGrid wide options={epiOptions} selected={data.epis} onToggle={(value) => toggleIn('epis', value)} />
            <div className="investigation-form-grid two">
              <label>Autres EPI<input value={data.otherEpi} onChange={(event) => updateData('otherEpi', event.target.value)} /></label>
              <label>Protections collectives<input value={data.collectiveProtection} onChange={(event) => updateData('collectiveProtection', event.target.value)} placeholder="Garde-corps, capotage, aspiration à la source…" /></label>
            </div>
          </div>
        </CardDeck>}

        {step === 5 && <CardDeck key={step} step={step} go={goToStep}>
          <div className="investigation-panel">
            <h3>Le milieu de travail</h3>
            <div className="investigation-form-grid three">
              <label>Secteur<input value={data.sector} onChange={(event) => updateData('sector', event.target.value)} /></label>
              <label>Sous-secteur ou machine<input value={data.subSector} onChange={(event) => updateData('subSector', event.target.value)} /></label>
              <label>État du sol<input value={data.floorCondition} onChange={(event) => updateData('floorCondition', event.target.value)} /></label>
            </div>
            <div className="investigation-switches">
              <label><input type="checkbox" checked={data.usualWorkstation} onChange={(event) => updateData('usualWorkstation', event.target.checked)} />Poste de travail habituel de la personne</label>
              <label><input type="checkbox" checked={data.cluttered} onChange={(event) => updateData('cluttered', event.target.checked)} />Poste encombré</label>
              <label><input type="checkbox" checked={data.levelDifferences} onChange={(event) => updateData('levelDifferences', event.target.checked)} />Différences de niveau</label>
              <label><input type="checkbox" checked={data.lightingOk} onChange={(event) => updateData('lightingOk', event.target.checked)} />Éclairage satisfaisant</label>
            </div>
            <p className="field-title">Nuisances physiques et chimiques</p>
            <CheckGrid wide options={nuisanceOptions} selected={data.nuisanceKinds} onToggle={(value) => toggleIn('nuisanceKinds', value)} />
            <label>Précisions sur les nuisances<textarea rows={3} value={data.nuisances} onChange={(event) => updateData('nuisances', event.target.value)} /></label>
          </div>
          <div className="investigation-panel">
            <h3>Si la personne était en déplacement</h3>
            <div className="investigation-form-grid three">
              <label>Lieu de départ<input value={data.tripFrom} onChange={(event) => updateData('tripFrom', event.target.value)} /></label>
              <label>Lieu d’arrivée<input value={data.tripTo} onChange={(event) => updateData('tripTo', event.target.value)} /></label>
              <label>Motif du déplacement<input value={data.tripReason} onChange={(event) => updateData('tripReason', event.target.value)} /></label>
            </div>
          </div>
        </CardDeck>}

        {step === 6 && <CardDeck key={step} step={step} go={goToStep}>
          <div className="investigation-panel">
            <h3>Conséquences de l’événement</h3>
            <p className="panel-copy">La gravité qualifie l’atteinte constatée. Elle ne présume ni des causes, ni des responsabilités.</p>
            <div className="investigation-form-grid three">
              <label>Type<select value={data.consequenceType} onChange={(event) => updateData('consequenceType', event.target.value)}>{consequenceTypes.map((option) => <option key={option}>{option}</option>)}</select></label>
              <label>Nombre de jours d’arrêt<input inputMode="numeric" value={data.daysOff} onChange={(event) => updateData('daysOff', event.target.value)} /></label>
              <label>Siège des lésions<input value={data.injuryLocation} onChange={(event) => updateData('injuryLocation', event.target.value)} placeholder="Ex. main droite, dos, œil gauche…" /></label>
            </div>
          </div>
          <div className="investigation-panel">
            <h3>Lésions</h3>
            <p className="field-title">Nature des lésions</p>
            <CheckGrid wide options={injuryOptions} selected={data.injuryTypes} onToggle={(value) => toggleIn('injuryTypes', value)} />
            <label>Précisions sur les lésions<input value={data.injuryNature} onChange={(event) => updateData('injuryNature', event.target.value)} /></label>
          </div>
        </CardDeck>}

        {step === 7 && <CardDeck key={step} step={step} go={goToStep}>
          <div className="investigation-panel">
            <div className="panel-heading"><div><h3>Témoins</h3><p>Consignez des déclarations factuelles. Distinguez ce qui a été vu, entendu ou rapporté.</p></div><button type="button" onClick={() => setWitnesses((current) => [...current, blankWitness()])}>+ Ajouter un témoin</button></div>
            <div className="witness-list">{witnesses.map((witness, index) => <div className="witness-card" key={witness.id}><span>0{index + 1}</span><label>Nom<input value={witness.name} onChange={(event) => updateWitness(witness.id, 'name', event.target.value)} /></label><label>Poste ou rôle<input value={witness.role} onChange={(event) => updateWitness(witness.id, 'role', event.target.value)} /></label><label className="wide">Déclaration<textarea rows={3} value={witness.statement} onChange={(event) => updateWitness(witness.id, 'statement', event.target.value)} /></label><button type="button" disabled={witnesses.length === 1} onClick={() => setWitnesses((current) => current.filter((item) => item.id !== witness.id))}>Retirer</button></div>)}</div>
            {excerpts}
          </div>

          <div className="investigation-panel">
            <h3>Reconstitution</h3>
            <p className="panel-copy">« Il était distrait » est une opinion. « Il tenait le carton à deux mains » est un fait : observable, vérifiable, et discutable collectivement.</p>
            <label>Récit chronologique<textarea rows={9} value={data.narrative} onChange={(event) => updateData('narrative', event.target.value)} placeholder="De la situation normale jusqu’aux conséquences…" /></label>
            <label>Fait ultime<textarea rows={3} value={data.harmfulEvent} onChange={(event) => updateData('harmfulEvent', event.target.value)} placeholder="Dernier fait de l’enchaînement : contact, chute, exposition ou mouvement ayant produit le dommage…" /></label>
            {excerpts}
          </div>

        </CardDeck>}

        {step === 8 && <div className="investigation-stage">
          <CauseGraphEditor setFacts={setFacts} suggestions={suggestions} onUltimate={value=>updateData('harmfulEvent',value)} onFinish={() => confirmation.current?.showModal()} exporting={isExporting} nodes={graphNodes} edges={graphEdges} setNodes={setGraphNodes} setEdges={setGraphEdges} facts={usableFacts} ultimateLabel={data.harmfulEvent} />
          <dialog className="tree-confirm" ref={confirmation} aria-labelledby="tree-confirm-title" aria-describedby="tree-confirm-description">
            <button type="button" className="tree-dismiss" aria-label="Fermer la fenêtre" onClick={() => confirmation.current?.close()}>×</button>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Zm0 0v6h6M8.5 15l2.5 2.5 5-5"/>
            </svg>
            <h2 id="tree-confirm-title">Avez-vous terminé l’arbre des causes ?</h2>
            <p id="tree-confirm-description">En confirmant, vous téléchargerez votre rapport d’enquête au format PowerPoint (.pptx).</p>
            <div className="tree-choices">
              <button type="button" onClick={() => confirmation.current?.close()}>Non, continuer à modifier</button>
              <button type="button" disabled={isExporting} onClick={() => {
                confirmation.current?.close();
                void downloadPowerPoint();
              }}>Oui, télécharger le rapport</button>
            </div>
          </dialog>
          <StageActions step={step} setStep={goToStep} />
        </div>}
        <div className="investigation-tools">
          <span>{savedLabel}</span>
          <button type="button" onClick={loadExample}>Charger le cas d’exemple</button>
          <button type="button" onClick={resetWorkshop}>Recommencer</button>
        </div>
      </section>
      {videoOpen && <InvestigationVideo onClose={() => setVideoOpen(false)} />}
    </main>
  );
}

function CardDeck({ step, go, children }: { step: number; go: (n: number) => void; children: ReactNode }) {
  const cards = Children.toArray(children);
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const touch = useRef<{x: number; y: number} | null>(null);
  const last = index === cards.length - 1;
  function move(delta: number) {
    const next = index + delta;
    if (next < 0 || next >= cards.length) return;
    setDirection(delta);
    setIndex(next);
    window.scrollTo({top: 0, behavior: 'instant'});
  }
  return <div className="investigation-stage enquete-deck">
    <div key={index} className="enquete-viewport" onTouchStart={event => {
      const point = event.touches[0];
      touch.current = event.touches.length === 1 && !(event.target as Element).closest('input, textarea, select, button')
        ? {x: point.clientX, y: point.clientY} : null;
    }} onTouchCancel={() => { touch.current = null; }} onTouchEnd={event => {
      if (!touch.current) return;
      const point = event.changedTouches[0];
      const dx = point.clientX - touch.current.x;
      const dy = point.clientY - touch.current.y;
      touch.current = null;
      if (Math.abs(dx) > Math.max(55, Math.abs(dy) * 1.6)) move(dx < 0 ? 1 : -1);
    }}>
      {cards.length > 1 && <div className="enquete-controls">
        <button aria-label="Carte précédente" disabled={!index} onClick={() => move(-1)}>←</button>
        <span aria-live="polite">{index + 1} / {cards.length}</span>
        <button aria-label="Carte suivante" disabled={last} onClick={() => move(1)}>→</button>
      </div>}
      <div className={direction < 0 ? 'enquete-slide back' : 'enquete-slide'}>{cards[index]}</div>
    </div>
    <div className="investigation-stage-actions">
      <button type="button" className="text-button" disabled={!index && step === 1}
        onClick={() => index ? move(-1) : go(step - 1)}>← {index ? 'Carte précédente' : 'Étape précédente'}</button>
      <button type="button" className="button" onClick={() => last ? go(step + 1) : move(1)}>
        {last ? 'Continuer' : 'Carte suivante →'}
      </button>
    </div>
  </div>;
}

function StageActions({ step, setStep }: { step: number; setStep: (step: number) => void }) {
  return <div className="investigation-stage-actions"><button type="button" className="text-button" disabled={step === 1} onClick={() => setStep(Math.max(1, step - 1))}>← Étape précédente</button>{step < TOTAL_STEPS && <button type="button" className="button" onClick={() => setStep(Math.min(TOTAL_STEPS, step + 1))}>Continuer</button>}</div>;
}

function CheckGrid({ options, selected, onToggle, wide }: { options: string[]; selected: string[]; onToggle: (value: string) => void; wide?: boolean }) {
  return <div className={`investigation-check-grid${wide ? ' wide' : ''}`}>
    {options.map((option) => <label key={option} className={selected.includes(option) ? 'selected' : ''}>
      <input type="checkbox" checked={selected.includes(option)} onChange={() => onToggle(option)} />{option}
    </label>)}
  </div>;
}

function CauseFactNode({ id, data, selected }: NodeProps<CauseFlowNode>) {
  const className = ['cause-flow-node', data.ultimate ? 'ultimate' : '', selected ? 'selected' : '']
    .filter(Boolean)
    .join(' ');

  return (
    <div className={className} data-testid={`cause-node-${id}`}>
      <Handle
        type="target"
        position={Position.Left}
        id="target"
        className="cause-flow-handle target"
        title="Relier une cause à ce fait"
      />
      <small>{data.ultimate ? 'Fait ultime' : data.nature}</small>
      <strong>{data.label}</strong>
      <button
        className="nodrag tree-edit"
        aria-label="Modifier le fait"
        onDoubleClick={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation();
          data.change?.();
        }}
      >
        ✎
      </button>
      {!data.ultimate && (
        <Handle
          type="source"
          position={Position.Right}
          id="source"
          className="cause-flow-handle source"
          title="Créer ou déplacer une liaison"
        />
      )}
    </div>
  );
}

const causeNodeTypes = { causeFact: CauseFactNode };

function CauseGraphEditor({
  onUltimate, setFacts, suggestions,
  onFinish,
  exporting,
  nodes,
  edges,
  setNodes,
  setEdges,
  facts,
  ultimateLabel,
}: {
  nodes: CauseFlowNode[];
  edges: Edge[];
  setNodes: Dispatch<SetStateAction<CauseFlowNode[]>>;
  setEdges: Dispatch<SetStateAction<Edge[]>>;
  facts: Fact[];
  onUltimate: (value: string) => void;
  setFacts: (facts: Fact[]) => void;
  suggestions: string[];
  onFinish: () => void;
  exporting: boolean;
  ultimateLabel: string;
}) {
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isDialogReady, setIsDialogReady] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  const closeFullscreen = () => {
    setIsDialogReady(false);
    setIsFullscreen(false);
    requestAnimationFrame(() => openerRef.current?.focus({ preventScroll: true }));
  };

  useEffect(() => {
    if (!isFullscreen) return;
    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog?.show();
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !document.querySelector('dialog:modal')) closeFullscreen();
    };
    window.addEventListener('keydown', escape);
    setIsDialogReady(true);
    return () => {
      window.removeEventListener('keydown', escape);
      dialog?.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [isFullscreen]);

  const onNodesChange = useCallback(
    (changes: NodeChange<CauseFlowNode>[]) => {
      setNodes((current) => applyNodeChanges(changes, current));
    },
    [setNodes],
  );

  const onEdgesChange = useCallback(
    (changes: EdgeChange<Edge>[]) => {
      const removedIds = new Set(changes.filter((change) => change.type === 'remove').map((change) => change.id));
      if (selectedEdgeId && removedIds.has(selectedEdgeId)) setSelectedEdgeId(null);
      setEdges((current) => applyEdgeChanges(changes, current));
    },
    [selectedEdgeId, setEdges],
  );

  const [source, pick] = useState<string | null>(null);
  const [notice, say] = useState('');
  const [editing, edit] = useState<string | null>(null);
  const [draft, write] = useState('');
  const modal = useRef<HTMLDialogElement>(null);
  const flow = useRef<ReactFlowInstance<CauseFlowNode, Edge> | null>(null);
  const snapshot = () => ({ nodes, edges, facts, ultimateLabel });
  type Snapshot = ReturnType<typeof snapshot>;
  const [past, back] = useState<Snapshot[]>([]);
  const [future, ahead] = useState<Snapshot[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  function remember() {
    clearTimeout(timer.current);
    back([...past.slice(-49), snapshot()]);
    ahead([]);
  }
  function clear() {
    pick(null);
    say('');
    setSelectedEdgeId(null);
  }
  function restore(redo = false) {
    clearTimeout(timer.current);
    const next = (redo ? future : past).at(-1);
    if (!next) return;
    back(redo ? [...past, snapshot()] : past.slice(0, -1));
    ahead(redo ? future.slice(0, -1) : [...future, snapshot()]);
    clear();
    setNodes(next.nodes.map((n) => ({ ...n, selected: false, dragging: false })));
    setEdges(next.edges.map((e) => ({ ...e, selected: false })));
    setFacts(next.facts);
    if (next.ultimateLabel !== ultimateLabel) onUltimate(next.ultimateLabel);
  }
  const [nature, setNature] = useState<CauseNature | ''>('');
  const [excerpt, setExcerpt] = useState('');
  const count = draft.trim().split(/\s+/).filter(Boolean).length;
  const adding = editing === 'new';
  const ultimate = editing === DAMAGE_ID;
  const oldFact = facts.find(f=>f.id===editing);
  const limit = Math.max(5, oldFact?.description.trim().split(/\s+/).length || 0);
  const invalid = !count || (!ultimate && (!nature || count > limit));
  function begin(id: string, sentence='') {
    setExcerpt(sentence);
    setNature(facts.find(f=>f.id===id)?.nature || '');
    clearTimeout(timer.current);
    clear();
    write(sentence || (id === DAMAGE_ID ? ultimateLabel : facts.find((f) => f.id === id)?.description || ''));
    edit(id);
    modal.current?.showModal();
  }
  function connect(from: string, to: string, old?: Edge) {
    clear();
    if (from === to || from === DAMAGE_ID) return;
    const other = edges.filter((e) => e.id !== old?.id);
    if (other.some((e) => e.source === from && e.target === to)) return say('Ces deux faits sont déjà reliés.');
    const reached = new Set([to]);
    for (const id of reached) for (const e of other) if (e.source === id) reached.add(e.target);
    if (reached.has(from)) return say('Cette liaison créerait une boucle. Choisissez une autre cause.');
    remember();
    setEdges([...other, flowEdge(from, to, old?.id ?? 'edge-' + makeId())]);
  }
  useEffect(() => () => clearTimeout(timer.current), []);
  const review = useRef<HTMLDialogElement>(null);
  function deleteFact(id: string) {
    remember();
    clear();
    setEdges(edges.filter(e => e.source !== id && e.target !== id));
    if (id === DAMAGE_ID) {
      onUltimate('');
    } else {
      setFacts(facts.filter(f => f.id !== id).map(f =>
        f.parentId === id ? {...f, parentId: DAMAGE_ID} : f
      ));
    }
  }
  function remove() {
    if (!selectedEdgeId) return;
    remember();
    setEdges(edges.filter((e) => e.id !== selectedEdgeId));
    clear();
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        document.querySelector('dialog:modal') ||
        (e.target instanceof HTMLElement && e.target.closest('input,textarea,[contenteditable]'))
      )
        return;
      const k = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && (k === 'z' || k === 'y')) {
        e.preventDefault();
        restore(k === 'y' || e.shiftKey);
      } else if (k === 'delete' || k === 'backspace') remove();
      else if (k === 'escape') clear();
    }
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });
  function arrangeGraph() {
    remember();
    clear();
    const depth = new Map([[DAMAGE_ID, 0]]);
    function level(id: string, seen = new Set<string>()): number {
      if (seen.has(id)) return 0;
      const d = depth.get(id);
      if (d !== undefined) return d;
      const targets = edges.filter((e) => e.source === id);
      const result = 1 + Math.max(0, ...targets.map((e) => level(e.target, new Set([...seen, id]))));
      depth.set(id, result);
      return result;
    }
    nodes.forEach((n) => level(n.id));
    const centers = new Map<string, number>();
    const positions = new Map<string, { x: number; y: number }>();
    function score(n: CauseFlowNode) {
      const ys = edges.filter((e) => e.source === n.id).map((e) => centers.get(e.target) ?? 0);
      return ys.length ? ys.reduce((a, b) => a + b, 0) / ys.length : Infinity;
    }
    for (let i = 0; i <= Math.max(...depth.values()); i++) {
      const group = nodes.filter((n) => depth.get(n.id) === i).sort((a, b) => score(a) - score(b));
      const height = (n: CauseFlowNode) => (n.measured?.height ?? 110) + 44;
      let y = -group.reduce((sum, n) => sum + height(n), 0) / 2;
      for (const n of group) {
        positions.set(n.id, { x: 960 - 365 * i, y: y + 22 });
        centers.set(n.id, y + height(n) / 2);
        y += height(n);
      }
    }
    setNodes(nodes.map((n) => ({ ...n, position: positions.get(n.id)! })));
    requestAnimationFrame(() => flow.current?.fitView({ padding: 0.12, maxZoom: 1, duration: 280 }));
  }
  const editor = (
    <section className="cause-flow-shell tree-work" aria-label="Éditeur interactif de l’arbre des causes">
      <div className="cause-flow-heading">
        <h3 id={isFullscreen ? 'cause-fullscreen-title' : undefined}>Arbre des causes</h3>
        <div className="cause-flow-actions">
          <div className="tree-delete-slot">
            <button type="button" className="remove-link" disabled={!selectedEdgeId} onClick={remove}>Supprimer la liaison</button>
            <button type="button" className="remove-link" disabled={!source} onClick={() => source && deleteFact(source)}>Supprimer le fait</button>
          </div>
          <button className="new-fact" onClick={()=>begin('new')}>+ Ajouter un fait</button>
          <button disabled={!suggestions.length} onClick={() => review.current?.showModal()}>À vérifier ({suggestions.length})</button>
          <button disabled={!past.length} onClick={() => restore()}>
            ↶ Annuler
          </button>
          <button disabled={!future.length} onClick={() => restore(true)}>
            ↷ Rétablir
          </button>
          <button onClick={arrangeGraph}>Ranger l’arbre</button>
          {isFullscreen ? (
            <button autoFocus onClick={closeFullscreen}>
              Quitter le plein écran
            </button>
          ) : (
            <button ref={openerRef} onClick={() => setIsFullscreen(true)}>
              Plein écran ↗
            </button>
          )}
          <button className="tree-finish" disabled={exporting} onClick={onFinish}>
            {exporting ? 'Préparation…' : 'Valider mon arbre'}
          </button>
        </div>
      </div>
      {notice && <div className="tree-tip" role="status">{notice}</div>}
      <dialog ref={review} className="tree-review" aria-label="À vérifier">
        <h3>À vérifier</h3>
        {suggestions.map(text => <button key={text} onClick={() => {
          review.current?.close();
          begin('new', text);
        }}>+ {text}</button>)}
        <button onClick={() => review.current?.close()}>Fermer</button>
      </dialog>
      <div className="cause-flow-canvas" data-testid="cause-flow-canvas">

        <ReactFlow<CauseFlowNode, Edge>
          onInit={(instance) => {
            flow.current = instance;
          }}
          nodes={nodes.map((n) => ({
            ...n,
            className: n.id === source ? 'tree-origin' : '',
            data: { ...n.data, change: () => begin(n.id) },
          }))}
          edges={edges}
          nodeTypes={causeNodeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeDragStart={() => {
            clear();
            remember();
          }}
          onNodeClick={(event, n) => {
            if (event.detail > 1) return;
            clear();
            if (source && source !== DAMAGE_ID && source !== n.id) {
              timer.current = setTimeout(() => connect(source, n.id), 260);
            } else if (source !== n.id && (n.id !== DAMAGE_ID || ultimateLabel.trim())) {
              pick(n.id);
            }
          }}
          onNodeDoubleClick={(_, n) => {
            clearTimeout(timer.current);
            begin(n.id);
          }}
          onConnect={(c) => connect(c.source, c.target)}
          onReconnect={(old, c) => connect(c.source, c.target, old)}
          onEdgeClick={(_, e) => {
            clear();
            setSelectedEdgeId(e.id);
          }}
          onPaneClick={clear}
          zoomOnScroll={isFullscreen}
          zoomOnDoubleClick={false}
          preventScrolling={isFullscreen}
          deleteKeyCode={null}
          connectionRadius={28}
          fitView
          fitViewOptions={{ padding: 0.12, maxZoom: 1 }}
          minZoom={0.05}
          maxZoom={2}
        >
          <Background color="#bdcadb" gap={22} size={1.2} />
          <Controls position="bottom-left" showInteractive={false} />
        </ReactFlow>
      </div>
    </section>
  );
  return (
    <>
      {isFullscreen ? <div className="cause-flow-placeholder" /> : editor}
      <dialog className="tree-modify" ref={modal} aria-label={adding?"Ajouter un fait":"Modifier le fait"} onClose={() => edit(null)}>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!editing || invalid) return;
            remember();
            const description = draft.trim();
            if (ultimate) onUltimate(description);
            else if (nature) {
              if (adding) {
                const fact = {...blankFact(),description,nature,excerpt};
                setFacts([...facts,fact]);
                const y = Math.max(0,...nodes.map(n=>n.position.y+(n.measured?.height||110)))+45;
                const x = Math.min(...nodes.map(n=>n.position.x),610);
                setNodes([...nodes,{id:fact.id,type:'causeFact',position:{x,y},data:{label:description,nature},deletable:false}]);
                requestAnimationFrame(()=>requestAnimationFrame(()=>flow.current?.fitView({padding:.12,maxZoom:1,duration:220})));
              } else setFacts(facts.map(f=>f.id===editing?{...f,description,nature}:f));
            }
            modal.current?.close();
          }}
        >
          <h3>{adding?'Ajouter un fait':ultimate?'Modifier le fait ultime':'Modifier le fait'}</h3>
          {excerpt && <p>Extrait à vérifier « {excerpt} »</p>}
          <label>Nom du fait
            <textarea value={draft} onChange={(event) => write(event.target.value)} rows={2} placeholder="Ex. Le sol est mouillé" />
          </label>
          {!ultimate && <>
            <small aria-live="polite" className={count>limit?'over':''}>{count} / {limit} mots</small>
            <label>Nature du fait
              <select value={nature} onChange={e=>setNature(e.target.value as CauseNature)}>
                <option value="">Choisir une nature</option>
                <option>Humaine</option><option>Organisationnelle</option><option>Technique</option>
              </select>
            </label>
          </>}
          {oldFact && <button type="button" className="remove-fact" onClick={()=>{
            deleteFact(oldFact.id);
            modal.current?.close();
          }}>Retirer</button>}
          <button type="button" onClick={() => modal.current?.close()}>Annuler</button>
          <button disabled={invalid}>{adding?'Ajouter':'Enregistrer'}</button>
        </form>
      </dialog>
      <dialog
        ref={dialogRef}
        className="cause-flow-dialog"
        aria-labelledby="cause-fullscreen-title"
        onCancel={(event) => {
          event.preventDefault();
          closeFullscreen();
        }}
      >
        {isFullscreen && isDialogReady && editor}
      </dialog>
    </>
  );
}
