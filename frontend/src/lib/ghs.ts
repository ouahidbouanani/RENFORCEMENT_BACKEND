import ghs01 from '../assets/ghs/ghs01.svg';
import ghs02 from '../assets/ghs/ghs02.svg';
import ghs03 from '../assets/ghs/ghs03.svg';
import ghs04 from '../assets/ghs/ghs04.svg';
import ghs05 from '../assets/ghs/ghs05.svg';
import ghs06 from '../assets/ghs/ghs06.svg';
import ghs07 from '../assets/ghs/ghs07.svg';
import ghs08 from '../assets/ghs/ghs08.svg';
import ghs09 from '../assets/ghs/ghs09.svg';

export type ClpHazardValue =
  | 'FLAMMABLE'
  | 'OXIDIZING'
  | 'PRESSURIZED_GAS'
  | 'CORROSIVE'
  | 'TOXIC'
  | 'IRRITANT'
  | 'SENSITIZER'
  | 'HEALTH_HAZARD'
  | 'ENVIRONMENTAL'
  | 'EXPLOSIVE';

export type GhsCode = 'GHS01' | 'GHS02' | 'GHS03' | 'GHS04' | 'GHS05' | 'GHS06' | 'GHS07' | 'GHS08' | 'GHS09';

export type GhsPictogram = {
  hazard: ClpHazardValue;
  label: string;
  ghs: GhsCode;
  src: string;
  alt: string;
};

const byGhs: Record<GhsCode, { src: string; alt: string }> = {
  GHS01: { src: ghs01, alt: 'GHS01 Explosif' },
  GHS02: { src: ghs02, alt: 'GHS02 Inflammable' },
  GHS03: { src: ghs03, alt: 'GHS03 Comburant' },
  GHS04: { src: ghs04, alt: 'GHS04 Gaz sous pression' },
  GHS05: { src: ghs05, alt: 'GHS05 Corrosif' },
  GHS06: { src: ghs06, alt: 'GHS06 Toxique' },
  GHS07: { src: ghs07, alt: 'GHS07 Nocif / Irritant' },
  GHS08: { src: ghs08, alt: 'GHS08 Danger pour la santé' },
  GHS09: { src: ghs09, alt: "GHS09 Danger pour l'environnement" },
};

// Correspondance standard CLP -> pictogrammes GHS
export const CLP_PICTOGRAMS: GhsPictogram[] = [
  { hazard: 'EXPLOSIVE', label: 'Explosif', ghs: 'GHS01', ...byGhs.GHS01 },
  { hazard: 'FLAMMABLE', label: 'Inflammable', ghs: 'GHS02', ...byGhs.GHS02 },
  { hazard: 'OXIDIZING', label: 'Comburant', ghs: 'GHS03', ...byGhs.GHS03 },
  { hazard: 'PRESSURIZED_GAS', label: 'Gaz sous pression', ghs: 'GHS04', ...byGhs.GHS04 },
  { hazard: 'CORROSIVE', label: 'Corrosif', ghs: 'GHS05', ...byGhs.GHS05 },
  { hazard: 'TOXIC', label: 'Toxique', ghs: 'GHS06', ...byGhs.GHS06 },
  { hazard: 'IRRITANT', label: 'Nocif / Irritant', ghs: 'GHS07', ...byGhs.GHS07 },
  { hazard: 'SENSITIZER', label: 'Sensibilisant', ghs: 'GHS07', ...byGhs.GHS07 },
  { hazard: 'HEALTH_HAZARD', label: 'Danger pour la santé (CMR, STOT)', ghs: 'GHS08', ...byGhs.GHS08 },
  { hazard: 'ENVIRONMENTAL', label: "Danger pour l'environnement", ghs: 'GHS09', ...byGhs.GHS09 },
];

export const getClpPictogram = (hazard: string) => CLP_PICTOGRAMS.find((p) => p.hazard === hazard);
