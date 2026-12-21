export const ecoPath = '/ateliers/eco-01';
const ssct = [
  '/ateliers/reclassement',
  '/ateliers/lescar-2029',
  '/ateliers/ordre-du-jour',
  '/ateliers/situations-de-travail',
  '/ateliers/duerp-2027',
  '/ateliers/inspection-apres-vente',
  '/ateliers/chasse-aux-risques',
  '/ateliers/accident-travail',
  '/ateliers/mon-cse-2027',
];
export const courses: {
  code: string;
  name: string;
  color: string;
  paths: string[];
}[] = [
  {
    code: 'SSCT',
    name: 'Santé, sécurité et conditions de travail',
    color: '#007969',
    paths: ssct,
  },
  {
    code: 'ÉCO',
    name: 'Missions économiques et sociales du CSE',
    color: '#005ad9',
    paths: [ecoPath, '/ateliers/eco-02', '/ateliers/eco-03'],
  },
  {
    code: 'HSAS',
    name: 'Harcèlement sexuel et agissements sexistes',
    color: '#7540ba',
    paths: [],
  },
  { code: 'RPS', name: 'Risques psychosociaux', color: '#ab4c08', paths: [] },
];
export const availableWorkshops = new Set(courses.flatMap((c) => c.paths));
