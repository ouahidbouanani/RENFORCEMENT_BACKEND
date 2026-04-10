import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { api } from '../api/client';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ClipboardList,
  User,
  FlaskConical,
  Target,
  ShieldAlert,
  FileSearch,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Send,
  AlertTriangle,
  MapPin,
  Beaker,
  Calendar,
  Building2,
  FileText,
  Hash,
  Package,
  Flame,
  Wind,
  Eye,
  Hand,
  Loader2,
} from 'lucide-react';
import { CLP_PICTOGRAMS, getClpPictogram } from '../lib/ghs';

// ─────────────────────────────────────────────────────────────
// OPTIONS
// ─────────────────────────────────────────────────────────────

const intendedUseOptions = [
  { value: 'SYNTHESIS_REAGENT', label: 'Réactif de synthèse', icon: '🧪' },
  { value: 'SOLVENT', label: 'Solvant', icon: '💧' },
  { value: 'REFERENCE_MATERIAL', label: 'Matériau de référence', icon: '📏' },
  { value: 'STANDARD', label: 'Étalon', icon: '⚖️' },
  { value: 'CLEANING_AGENT', label: 'Nettoyant / Agent de décontamination', icon: '🧹' },
  { value: 'OTHER', label: 'Autre', icon: '📝' },
];

const usageLocationOptions = [
  { value: 'RND_BERSOL', label: 'Laboratoire R&D Bersol', group: 'Bersol' },
  { value: 'PRECULTURE_BERSOL', label: 'Laboratoire préculture Bersol', group: 'Bersol' },
  { value: 'ANALYTICAL_BERSOL', label: 'Laboratoire analytique Bersol', group: 'Bersol' },
  { value: 'PROCESS_DEV_BERSOL', label: 'Laboratoire process développement Bersol', group: 'Bersol' },
  { value: 'LAVERIE_BERSOL', label: 'Laverie Bersol', group: 'Bersol' },
  { value: 'ROOBLES', label: 'Roobles', group: 'Autres sites' },
  { value: 'ROOBLES_BIS', label: 'Roobles bis', group: 'Autres sites' },
  { value: 'FROG_CAVE', label: 'Frog cave', group: 'Autres sites' },
  { value: 'ANALYTICAL_STADIUM', label: 'Laboratoire analytique Stadium', group: 'Stadium' },
  { value: 'BIOPHYSICS_STADIUM', label: 'Laboratoire Biophysique Stadium', group: 'Stadium' },
  { value: 'IMAGING_STADIUM', label: 'Laboratoire imagerie Stadium', group: 'Stadium' },
  { value: 'LAVERIE_STADIUM', label: 'Laverie Stadium', group: 'Stadium' },
  { value: 'RND_MONT_BLANC', label: 'Laboratoire R&D Mont Blanc Stadium', group: 'Stadium' },
  { value: 'RND_MONT_FUJI', label: 'Laboratoire R&D Mont Fuji Stadium', group: 'Stadium' },
  { value: 'GAVARNIE', label: 'Laboratoire Gavarnie Stadium', group: 'Stadium' },
  { value: 'DENALI', label: 'Laboratoire Denali Stadium', group: 'Stadium' },
  { value: 'PHYSICS_WORKSHOP', label: 'Atelier de Physique', group: 'Ateliers' },
  { value: 'ETCHING_WORKSHOP', label: 'Atelier Etching', group: 'Ateliers' },
  { value: 'CHIP_ASSEMBLY', label: 'Atelier de montage des puces', group: 'Ateliers' },
  { value: 'OTHER', label: 'Autre (spécifier)', group: 'Autres sites' },
];

const locationGroups = ['Bersol', 'Stadium', 'Ateliers', 'Autres sites'];

const clpHazardOptions = [
  { value: 'FLAMMABLE', label: 'Inflammable' },
  { value: 'OXIDIZING', label: 'Comburant' },
  { value: 'PRESSURIZED_GAS', label: 'Gaz sous pression' },
  { value: 'CORROSIVE', label: 'Corrosif' },
  { value: 'TOXIC', label: 'Toxique' },
  { value: 'IRRITANT', label: 'Nocif / Irritant' },
  { value: 'SENSITIZER', label: 'Sensibilisant' },
  { value: 'HEALTH_HAZARD', label: 'Danger pour la santé (CMR, STOT)' },
  { value: 'ENVIRONMENTAL', label: "Danger pour l'environnement" },
  { value: 'EXPLOSIVE', label: 'Explosif' },
] as const;

const exposureRouteOptions = [
  { value: 'INHALATION', label: 'Inhalation', icon: Wind, color: 'text-sky-600' },
  { value: 'SKIN', label: 'Contact cutané', icon: Hand, color: 'text-amber-600' },
  { value: 'EYE', label: 'Contact oculaire', icon: Eye, color: 'text-violet-600' },
  { value: 'INGESTION', label: 'Ingestion', icon: Beaker, color: 'text-rose-600' },
];

const collectiveProtectionOptions = [
  { value: 'FUME_HOOD', label: 'Sorbonne' },
  { value: 'CHEMICAL_HOOD_D', label: 'Hotte chimique (filtre D)' },
  { value: 'CHEMICAL_HOOD_F', label: 'Hotte chimique (filtre F)' },
  { value: 'BIOSAFETY_CABINET', label: 'Poste de Sécurité Microbiologique (PSM)' },
  { value: 'GLOVE_BOX', label: 'Enceinte confinée / Boîte à gants' },
  { value: 'LOCAL_EXTRACTION', label: "Système d'extraction localisé" },
  { value: 'GENERAL_VENTILATION', label: 'Ventilation générale du local' },
  { value: 'OTHER', label: 'Autre (préciser)' },
];

const storageTemperatureOptions = [
  { value: 'MINUS_80', label: '-80°C' },
  { value: 'MINUS_20', label: '-20°C' },
  { value: 'RT', label: 'RT' },
  { value: 'TEMP_4_8', label: '4-8°C' },
  { value: 'OTHER', label: 'Autre' },
] as const;

const epiGlovesOptions = ['Gant EcoSHIELD PF 250', 'Gant Purple Nitrile-Xtra', 'Gant Shieldskin CHEM nitrile 300'] as const;

const epiRespiratoryOptions = ['FFP1', 'FFP2', 'FFP3', 'FFA1P2', 'FFABEK1P3'] as const;

const epiLabCoatOptions = ['blouse en coton', 'blouse en polyester'] as const;

const epiOtherOptions = ['Tablier', 'bottes', 'chaussures de sécurité'] as const;

type MultiSelectOption = {
  value: string;
  label: string;
};

const hazardStatementOptions: readonly MultiSelectOption[] = [
  { value: 'H200', label: 'H200 — Explosif instable' },
  { value: 'H201', label: "H201 — Explosif ; danger d'explosion en masse" },
  { value: 'H202', label: 'H202 — Explosif ; danger sérieux de projection' },
  { value: 'H203', label: "H203 — Explosif ; danger d'incendie, d'effet de souffle ou de projection" },
  { value: 'H204', label: "H204 — Danger d'incendie ou de projection" },
  { value: 'H205', label: "H205 — Danger d'explosion en masse en cas d'incendie" },
  { value: 'H220', label: 'H220 — Gaz extrêmement inflammable' },
  { value: 'H221', label: 'H221 — Gaz inflammable' },
  { value: 'H222', label: 'H222 — Aérosol extrêmement inflammable' },
  { value: 'H223', label: 'H223 — Aérosol inflammable' },
  { value: 'H224', label: 'H224 — Liquide et vapeurs extrêmement inflammables' },
  { value: 'H225', label: 'H225 — Liquide et vapeurs très inflammables' },
  { value: 'H226', label: 'H226 — Liquide et vapeurs inflammables' },
  { value: 'H228', label: 'H228 — Matière solide inflammable' },
  { value: 'H240', label: "H240 — Peut exploser sous l'effet de la chaleur" },
  { value: 'H241', label: "H241 — Peut s'enflammer ou exploser sous l'effet de la chaleur" },
  { value: 'H242', label: "H242 — Peut s'enflammer sous l'effet de la chaleur" },
  { value: 'H250', label: "H250 — S'enflamme spontanément au contact de l'air" },
  { value: 'H251', label: "H251 — Matière auto-échauffante ; peut s'enflammer" },
  { value: 'H252', label: "H252 — Matière auto-échauffante en grandes quantités ; peut s'enflammer" },
  { value: 'H260', label: "H260 — Dégage au contact de l'eau des gaz inflammables qui peuvent s'enflammer spontanément" },
  { value: 'H261', label: "H261 — Dégage au contact de l'eau des gaz inflammables" },
  { value: 'H270', label: 'H270 — Peut provoquer ou aggraver un incendie ; comburant' },
  { value: 'H271', label: 'H271 — Peut provoquer un incendie ou une explosion ; comburant puissant' },
  { value: 'H272', label: 'H272 — Peut aggraver un incendie ; comburant' },
  { value: 'H280', label: 'H280 — Contient un gaz sous pression ; peut exploser sous l’effet de la chaleur' },
  { value: 'H281', label: 'H281 — Contient un gaz réfrigéré ; peut causer des brûlures ou des blessures cryogéniques' },
  { value: 'H290', label: 'H290 — Peut être corrosif pour les métaux' },
  { value: 'H300', label: 'H300 — Mortel en cas d’ingestion' },
  { value: 'H300 + H310', label: 'H300 + H310 — Mortel par ingestion ou par contact cutané' },
  { value: 'H300 + H330', label: 'H300 + H330 — Mortel par ingestion ou par inhalation' },
  { value: 'H300 + H310 + H330', label: 'H300 + H310 + H330 — Mortel par ingestion, par contact cutané ou par inhalation' },
  { value: 'H301', label: 'H301 — Toxique en cas d’ingestion' },
  { value: 'H301 + H311', label: 'H301 + H311 — Toxique par ingestion ou par contact cutané' },
  { value: 'H301 + H331', label: 'H301 + H331 — Toxique par ingestion ou par inhalation' },
  { value: 'H301 + H311 + H331', label: 'H301 + H311 + H331 — Toxique par ingestion, par contact cutané ou par inhalation' },
  { value: 'H302', label: 'H302 — Nocif en cas d’ingestion' },
  { value: 'H302 + H312', label: 'H302 + H312 — Nocif en cas d’ingestion ou de contact cutané' },
  { value: 'H302 + H332', label: 'H302 + H332 — Nocif en cas d’ingestion ou d’inhalation' },
  { value: 'H302 + H312 + H332', label: 'H302 + H312 + H332 — Nocif en cas d’ingestion, de contact cutané ou d’inhalation' },
  { value: 'H304', label: "H304 — Peut être mortel en cas d’ingestion et de pénétration dans les voies respiratoires" },
  { value: 'H310', label: 'H310 — Mortel par contact cutané' },
  { value: 'H311', label: 'H311 — Toxique par contact cutané' },
  { value: 'H312', label: 'H312 — Nocif par contact cutané' },
  { value: 'H314', label: 'H314 — Provoque des brûlures de la peau et des lésions oculaires graves' },
  { value: 'H315', label: 'H315 — Provoque une irritation cutanée' },
  { value: 'H317', label: 'H317 — Peut provoquer une allergie cutanée' },
  { value: 'H318', label: 'H318 — Provoque des lésions oculaires graves' },
  { value: 'H319', label: 'H319 — Provoque une sévère irritation des yeux' },
  { value: 'H330', label: 'H330 — Mortel par inhalation' },
  { value: 'H331', label: 'H331 — Toxique par inhalation' },
  { value: 'H332', label: 'H332 — Nocif par inhalation' },
  { value: 'H334', label: 'H334 — Peut provoquer des symptômes allergiques ou d’asthme ou des difficultés respiratoires par inhalation' },
  { value: 'H335', label: 'H335 — Peut irriter les voies respiratoires' },
  { value: 'H336', label: 'H336 — Peut provoquer somnolence ou vertiges' },
  { value: 'H340', label: 'H340 — Peut induire des anomalies génétiques' },
  { value: 'H341', label: "H341 — Susceptible d'induire des anomalies génétiques" },
  { value: 'H350', label: 'H350 — Peut provoquer le cancer' },
  { value: 'H350i', label: 'H350i — Peut provoquer le cancer par inhalation' },
  { value: 'H351', label: 'H351 — Susceptible de provoquer le cancer' },
  { value: 'H360', label: 'H360 — Peut nuire à la fertilité ou au fœtus' },
  { value: 'H360D', label: 'H360D — Peut nuire au fœtus' },
  { value: 'H360Df', label: 'H360Df — Peut nuire au fœtus. Susceptible de nuire à la fertilité' },
  { value: 'H360F', label: 'H360F — Peut nuire à la fertilité' },
  { value: 'H360FD', label: 'H360FD — Peut nuire à la fertilité. Peut nuire au fœtus' },
  { value: 'H360Fd', label: 'H360Fd — Peut nuire à la fertilité. Susceptible de nuire au fœtus' },
  { value: 'H361', label: 'H361 — Susceptible de nuire à la fertilité ou au fœtus' },
  { value: 'H361d', label: 'H361d — Susceptible de nuire au fœtus' },
  { value: 'H361f', label: 'H361f — Susceptible de nuire à la fertilité' },
  { value: 'H361fd', label: 'H361fd — Susceptible de nuire à la fertilité. Susceptible de nuire au fœtus' },
  { value: 'H362', label: 'H362 — Peut être nocif pour les bébés nourris au lait maternel' },
  { value: 'H370', label: "H370 — Risque avéré d'effets graves pour les organes" },
  { value: 'H371', label: "H371 — Risque présumé d'effets graves pour les organes" },
  { value: 'H372', label: "H372 — Risque avéré d'effets graves pour les organes" },
  { value: 'H373', label: "H373 — Risque présumé d'effets graves pour les organes" },
  { value: 'H400', label: 'H400 — Très toxique pour les organismes aquatiques' },
  { value: 'H410', label: 'H410 — Très toxique pour les organismes aquatiques, entraîne des effets à long terme' },
  { value: 'H411', label: 'H411 — Toxique pour les organismes aquatiques, entraîne des effets à long terme' },
  { value: 'H412', label: 'H412 — Nocif pour les organismes aquatiques, entraîne des effets à long terme' },
  { value: 'H413', label: 'H413 — Peut entraîner des effets néfastes à long terme pour les organismes aquatiques' },
];

function parseCsvList(raw: string | null | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function formatCsvList(values: string[]): string {
  const normalized = values.map((s) => s.trim()).filter(Boolean);
  return normalized.join(', ');
}

function MultiSelectMenu(props: {
  value: string | null | undefined;
  onChange: (next: string) => void;
  options: readonly MultiSelectOption[];
  placeholder: string;
  inputClassName: string;
}) {
  const { value, onChange, options, placeholder, inputClassName } = props;
  const [open, setOpen] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement | null>(null);

  const selected = React.useMemo(() => new Set(parseCsvList(value)), [value]);

  const labelByValue = React.useMemo(() => {
    const map = new Map<string, string>();
    options.forEach((o) => map.set(o.value, o.label));
    return map;
  }, [options]);

  React.useEffect(() => {
    if (!open) return;

    function onPointerDown(e: MouseEvent | TouchEvent) {
      const root = rootRef.current;
      const target = e.target as Node | null;
      if (!root || !target) return;
      if (!root.contains(target)) setOpen(false);
    }

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
    };
  }, [open]);

  const summary = React.useMemo(() => {
    const items = Array.from(selected);
    if (items.length === 0) return placeholder;
    if (items.length === 1) return labelByValue.get(items[0]) ?? items[0];
    return `${items.length} sélectionnés`;
  }, [labelByValue, placeholder, selected]);

  function toggle(option: string) {
    const next = new Set(selected);
    if (next.has(option)) next.delete(option);
    else next.add(option);
    onChange(formatCsvList(Array.from(next)));
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={
          inputClassName +
          ' flex items-center justify-between gap-3 text-left'
        }
      >
        <span className={selected.size ? 'text-chem-on-surface' : 'text-chem-outline'}>{summary}</span>
        <ChevronRight className={`h-4 w-4 shrink-0 text-chem-outline transition-transform ${open ? 'rotate-90' : ''}`} />
      </button>

      {open && (
        <div
          role="listbox"
          aria-multiselectable="true"
          className="absolute left-0 right-0 z-50 mt-2 overflow-hidden rounded-xl border border-chem-outline/20 bg-chem-surface-container-lowest shadow-[0px_12px_30px_rgba(13,30,37,0.10)]"
        >
          <div className="max-h-60 overflow-auto p-2">
            {options.map((opt) => {
              const checked = selected.has(opt.value);
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => toggle(opt.value)}
                  className="flex w-full items-start gap-3 rounded-lg px-3 py-2 text-left hover:bg-chem-surface-container-low transition"
                >
                  <div
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 ${
                      checked
                        ? 'border-chem-primary-container bg-chem-primary-container text-white'
                        : 'border-chem-outline-variant bg-white'
                    }`}
                  >
                    {checked && <CheckCircle2 className="h-3.5 w-3.5" />}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-chem-on-surface">{opt.label}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

const mapLabel = (value: string, options: Array<{ value: string; label: string }>) =>
  options.find((o) => o.value === value)?.label ?? value;

// ─────────────────────────────────────────────────────────────
// SCHEMA
// ─────────────────────────────────────────────────────────────

const schema = z
  .object({
    requesterName: z.string().min(2, 'Champ obligatoire'),
    department: z.string().min(2, 'Champ obligatoire'),
    projectName: z.string().min(2, 'Champ obligatoire'),
    desiredAvailabilityDate: z.string().min(1, 'Champ obligatoire'),
    urgency: z.enum(['NORMAL', 'URGENT']),
    urgencyJustification: z.string().optional(),

    commercialName: z.string().min(2, 'Champ obligatoire'),
    chemicalName: z.string().min(2, 'Champ obligatoire'),
    synonyms: z.string().optional(),
    casNumber: z
      .string()
      .trim()
      .min(1, 'Champ obligatoire'),
    ceNumber: z.string().optional(),
    suppliers: z.string().optional(),
    supplierCatalogReference: z.string().optional(),
    internalProductCode: z.string().optional(),

    needJustification: z.string().min(2, 'Champ obligatoire'),
    intendedUses: z
      .array(z.enum(['SYNTHESIS_REAGENT', 'SOLVENT', 'REFERENCE_MATERIAL', 'STANDARD', 'CLEANING_AGENT', 'OTHER']))
      .min(1, 'Champ obligatoire'),
    otherIntendedUse: z.string().optional(),
    usageLocations: z.array(z.string()).min(1, 'Champ obligatoire'),
    otherLocation: z.string().optional(),
    quantityPerManipulation: z.preprocess(
      (v) => (v === '' || v === null || typeof v === 'undefined' ? undefined : Number(v)),
      z
        .number({ required_error: 'Champ obligatoire', invalid_type_error: 'Nombre requis' })
        .min(0, 'Nombre requis')
        .refine((v) => Number.isFinite(v), { message: 'Nombre requis' }),
    ),
    manipulationFrequency: z.preprocess(
      (v) => (v === '' || v === null || typeof v === 'undefined' ? undefined : Number(v)),
      z
        .number({ required_error: 'Champ obligatoire', invalid_type_error: 'Nombre requis' })
        .min(0, 'Nombre requis')
        .refine((v) => Number.isFinite(v), { message: 'Nombre requis' }),
    ),
    manipulationFrequencyUnit: z.string().min(1, 'Champ obligatoire'),
    annualQuantity: z.preprocess(
      (v) => (v === '' || v === null || typeof v === 'undefined' ? undefined : Number(v)),
      z
        .number({ invalid_type_error: 'Nombre requis' })
        .min(0, 'Nombre requis')
        .refine((v) => Number.isFinite(v), { message: 'Nombre requis' })
        .optional(),
    ),
    quantityUnit: z.string().min(1, 'Champ obligatoire'),
    physicalForm: z.enum(['LIQUID', 'POWDER', 'SOLID', 'GAS', 'OTHER']),
    physicalFormOther: z.string().optional(),
    isFinePowder: z.preprocess(
      (v) => (v === '' || typeof v === 'undefined' ? undefined : v === 'true' ? true : v === 'false' ? false : v === 'na' ? null : v),
      z.union([z.boolean(), z.null()]).optional(),
    ),

    sdsProvided: z.boolean().refine((v) => v === true, { message: 'La FDS doit être jointe' }),
    sdsDocumentRef: z.string().optional(),

    clpHazards: z.array(
      z.enum([
        'FLAMMABLE',
        'OXIDIZING',
        'PRESSURIZED_GAS',
        'CORROSIVE',
        'TOXIC',
        'IRRITANT',
        'SENSITIZER',
        'HEALTH_HAZARD',
        'ENVIRONMENTAL',
        'EXPLOSIVE',
      ]),
    ),
    hazardStatements: z.string().min(1, 'Champ obligatoire'),
    isCMR: z.enum(['YES', 'NO', 'UNKNOWN']),
    cmrDetails: z.string().optional(),
    exposureRoutes: z.array(z.enum(['INHALATION', 'SKIN', 'EYE', 'INGESTION'])).min(1, 'Champ obligatoire'),
    storageConditions: z.string().min(1, 'Champ obligatoire'),
    incompatibleProducts: z.string().optional(),
    wasteType: z.string().min(1, 'Champ obligatoire'),

    // SECTION 5 : Stockage
    storageClosedTemperatures: z
      .array(z.enum(['MINUS_80', 'MINUS_20', 'RT', 'TEMP_4_8', 'OTHER']))
      .min(1, 'Champ obligatoire'),
    storageClosedTemperatureOther: z.string().optional(),
    storageClosedChemicalCabinet: z.boolean(),
    storageClosedRetentionTray: z.boolean(),
    storageClosedDoublePackaging: z.boolean(),

    storageOpenTemperatures: z
      .array(z.enum(['MINUS_80', 'MINUS_20', 'RT', 'TEMP_4_8', 'OTHER']))
      .min(1, 'Champ obligatoire'),
    storageOpenTemperatureOther: z.string().optional(),
    storageOpenChemicalCabinet: z.boolean(),
    storageOpenRetentionTray: z.boolean(),
    storageOpenDoublePackaging: z.boolean(),
    storageOpenParafilmCap: z.boolean(),

    processDescription: z.string().min(1, 'Champ obligatoire'),
    collectiveProtections: z.array(
      z.enum([
        'FUME_HOOD',
        'CHEMICAL_HOOD_D',
        'CHEMICAL_HOOD_F',
        'BIOSAFETY_CABINET',
        'GLOVE_BOX',
        'LOCAL_EXTRACTION',
        'GENERAL_VENTILATION',
        'OTHER',
      ]),
    ),
    otherCollectiveProtection: z.string().optional(),
    glovesType: z.string().min(1, 'Champ obligatoire'),
    labCoatType: z.string().min(1, 'Champ obligatoire'),
    safetyGlasses: z.boolean(),
    respiratoryProtection: z.string().optional(),
    faceMask: z.boolean(),
    otherPPE: z.string().optional(),
    organizationalMeasures: z.string().optional(),
    substitutionOptions: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.urgency === 'URGENT' && !data.urgencyJustification?.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Obligatoire si URGENT', path: ['urgencyJustification'] });
    }
    if (data.intendedUses.includes('OTHER') && !data.otherIntendedUse?.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Obligatoire si Autre est sélectionné', path: ['otherIntendedUse'] });
    }
    if (data.usageLocations.includes('OTHER') && !data.otherLocation?.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Obligatoire si Autre est sélectionné', path: ['otherLocation'] });
    }
    if (data.physicalForm === 'OTHER' && !data.physicalFormOther?.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Obligatoire si Autre est sélectionné', path: ['physicalFormOther'] });
    }
    if (data.physicalForm === 'POWDER' && typeof data.isFinePowder === 'undefined') {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Champ obligatoire', path: ['isFinePowder'] });
    }
    if (data.isCMR === 'YES' && !data.cmrDetails?.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Obligatoire si CMR = OUI', path: ['cmrDetails'] });
    }
    if (data.collectiveProtections.includes('OTHER') && !data.otherCollectiveProtection?.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Obligatoire si Autre est sélectionné', path: ['otherCollectiveProtection'] });
    }

    if (data.storageClosedTemperatures.includes('OTHER') && !data.storageClosedTemperatureOther?.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Obligatoire si Autre est sélectionné', path: ['storageClosedTemperatureOther'] });
    }
    if (data.storageOpenTemperatures.includes('OTHER') && !data.storageOpenTemperatureOther?.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Obligatoire si Autre est sélectionné', path: ['storageOpenTemperatureOther'] });
    }
  });

type FormValues = z.infer<typeof schema>;

type DraftData = {
  v: 1;
  updatedAt: number;
  step: number;
  values: Partial<FormValues>;
};

const DRAFT_STORAGE_KEY = 'submission_form_draft_v1';

function loadDraft(): DraftData | null {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.v !== 1) return null;
    if (!Number.isFinite(Number(parsed.updatedAt))) return null;
    if (!Number.isFinite(Number(parsed.step))) return null;
    if (!parsed.values || typeof parsed.values !== 'object') return null;
    return {
      v: 1,
      updatedAt: Number(parsed.updatedAt),
      step: Number(parsed.step),
      values: parsed.values as Partial<FormValues>,
    };
  } catch {
    return null;
  }
}

function clearDraft() {
  try {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    // ignore
  }
}

// ─────────────────────────────────────────────────────────────
// COMPONENTS
// ─────────────────────────────────────────────────────────────

function FieldGroup({ label, required, error, children, hint }: {
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="ml-1 flex items-center gap-1 text-xs font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">
        {label}
        {required && <span className="text-chem-error">*</span>}
      </label>
      {hint && <p className="text-xs text-chem-on-surface-variant">{hint}</p>}
      {children}
      {error && (
        <p className="flex items-center gap-1 text-xs text-chem-error">
          <AlertTriangle className="h-3 w-3" />
          {error}
        </p>
      )}
    </div>
  );
}

function SectionTitle({ icon: Icon, title, subtitle }: {
  icon: React.ElementType;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-6 border-b border-chem-surface-container-high pb-4">
      <h2 className="text-base font-headline font-bold text-chem-on-surface">{title}</h2>
      {subtitle && <p className="mt-1 text-sm text-chem-on-surface-variant">{subtitle}</p>}
    </div>
  );
}

function CardCheckbox({
  checked,
  onChange,
  label,
  icon,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
  icon?: string;
}) {
  return (
    <button
      type="button"
      onClick={onChange}
      className={`group relative flex w-full items-center gap-3 rounded-xl border-2 p-3 text-left transition-all duration-200 ${
        checked
          ? 'border-chem-primary-container bg-chem-surface-container shadow-md shadow-chem-primary/10'
          : 'border-chem-surface-container-high bg-chem-surface-container-lowest hover:border-chem-outline-variant hover:shadow-sm'
      }`}
    >
      <div
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-all ${
          checked
            ? 'border-chem-primary-container bg-chem-primary-container text-white'
            : 'border-chem-outline-variant bg-white group-hover:border-chem-outline'
        }`}
      >
        {checked && <CheckCircle2 className="h-3.5 w-3.5" />}
      </div>
      {icon && <span className="text-xl">{icon}</span>}
      <div className="min-w-0 flex-1">
        <div className={`text-sm font-medium ${checked ? 'text-chem-primary' : 'text-chem-on-surface'}`}>{label}</div>
      </div>
    </button>
  );
}

// ─────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────

export default function FormPage() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const navigate = useNavigate();

  const [draftFound, setDraftFound] = useState<DraftData | null>(null);
  const [showDraftPrompt, setShowDraftPrompt] = useState(false);
  const [draftReady, setDraftReady] = useState(false);
  const [lastDraftSavedAt, setLastDraftSavedAt] = useState<number | null>(null);

  const stepRef = useRef(step);
  useEffect(() => {
    stepRef.current = step;
  }, [step]);

  const saveTimerRef = useRef<number | null>(null);

  const defaultFormValues: Partial<FormValues> = {
    urgency: 'NORMAL',
    intendedUses: [],
    usageLocations: [],
    clpHazards: [],
    hazardStatements: '',
    exposureRoutes: [],
    collectiveProtections: [],
    physicalForm: 'LIQUID',
    physicalFormOther: '',
    isCMR: 'NO',
    isFinePowder: undefined,
    safetyGlasses: false,
    faceMask: false,
    sdsProvided: false,
    wasteType: '',
    quantityUnit: 'g',
    manipulationFrequencyUnit: 'fois/semaine',

    storageClosedTemperatures: [],
    storageClosedTemperatureOther: '',
    storageClosedChemicalCabinet: false,
    storageClosedRetentionTray: false,
    storageClosedDoublePackaging: false,

    storageOpenTemperatures: [],
    storageOpenTemperatureOther: '',
    storageOpenChemicalCabinet: false,
    storageOpenRetentionTray: false,
    storageOpenDoublePackaging: false,
    storageOpenParafilmCap: false,
  };

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
    reset,
    watch,
    trigger,
    setValue,
    getValues,
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    shouldUnregister: false,
    defaultValues: defaultFormValues as any,
  });

  // Some fields are toggled via custom buttons; explicitly register them so they are
  // always included in the payload (even when left to default values).
  useEffect(() => {
    register('storageClosedChemicalCabinet');
    register('storageClosedRetentionTray');
    register('storageClosedDoublePackaging');
    register('storageOpenChemicalCabinet');
    register('storageOpenRetentionTray');
    register('storageOpenDoublePackaging');
    register('storageOpenParafilmCap');
  }, [register]);

  // Load draft once on mount.
  useEffect(() => {
    const draft = loadDraft();
    if (draft) {
      setDraftFound(draft);
      setShowDraftPrompt(true);
      setDraftReady(false); // avoid overwriting draft before user decides
    } else {
      setDraftReady(true);
    }
  }, []);

  // Autosave draft (debounced) once enabled.
  useEffect(() => {
    if (!draftReady) return;

    const subscription = watch(() => {
      if (!isDirty) return;

      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
      }

      saveTimerRef.current = window.setTimeout(() => {
        try {
          const payload: DraftData = {
            v: 1,
            updatedAt: Date.now(),
            step: stepRef.current,
            values: getValues(),
          };
          localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(payload));
          setLastDraftSavedAt(payload.updatedAt);
        } catch {
          // ignore (storage disabled)
        }
      }, 600);
    });

    return () => {
      try {
        subscription.unsubscribe();
      } catch {
        // ignore
      }
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
    };
  }, [draftReady, watch, getValues, isDirty]);

  function resumeDraft() {
    const draft = draftFound;
    if (!draft) return;

    const nextStep = Math.max(0, Math.min(steps.length - 1, Number(draft.step) || 0));
    const mergedValues = { ...defaultFormValues, ...(draft.values || {}) } as any;
    reset(mergedValues);
    setStep(nextStep);
    setLastDraftSavedAt(draft.updatedAt);
    setShowDraftPrompt(false);
    setDraftReady(true);
  }

  function discardDraft() {
    clearDraft();
    setDraftFound(null);
    setLastDraftSavedAt(null);
    setShowDraftPrompt(false);
    setDraftReady(true);
  }

  const watchUrgency = watch('urgency');
  const watchUses = watch('intendedUses');
  const watchLocations = watch('usageLocations');
  const watchCmr = watch('isCMR');
  const watchProtections = watch('collectiveProtections');
  const watchClp = watch('clpHazards');
  const watchExposure = watch('exposureRoutes');
  const watchPhysicalForm = watch('physicalForm');
  const values = watch();

  const hasOtherUse = useMemo(() => watchUses?.includes('OTHER'), [watchUses]);
  const hasOtherLocation = useMemo(() => watchLocations?.includes('OTHER'), [watchLocations]);
  const hasOtherProtection = useMemo(() => watchProtections?.includes('OTHER'), [watchProtections]);

  useEffect(() => {
    if (watchPhysicalForm !== 'OTHER' && getValues('physicalFormOther')) {
      setValue('physicalFormOther', '', { shouldValidate: true });
    }
    if (watchPhysicalForm !== 'POWDER' && typeof getValues('isFinePowder') !== 'undefined') {
      setValue('isFinePowder', undefined as any, { shouldValidate: true });
    }
  }, [watchPhysicalForm, getValues, setValue]);

  const steps = [
    { title: 'Informations générales', icon: User, fields: ['requesterName', 'department', 'projectName', 'desiredAvailabilityDate', 'urgency', 'urgencyJustification'] as const },
    { title: 'Identification produit', icon: FlaskConical, fields: ['commercialName', 'chemicalName', 'synonyms', 'casNumber', 'ceNumber', 'suppliers', 'supplierCatalogReference', 'internalProductCode'] as const },
    { title: 'Justification et usage', icon: Target, fields: ['needJustification', 'intendedUses', 'otherIntendedUse', 'usageLocations', 'otherLocation', 'quantityPerManipulation', 'manipulationFrequency', 'manipulationFrequencyUnit', 'annualQuantity', 'quantityUnit', 'physicalForm', 'physicalFormOther', 'isFinePowder'] as const },
    { title: 'Informations sécurité', icon: ShieldAlert, fields: ['sdsProvided', 'sdsDocumentRef', 'clpHazards', 'hazardStatements', 'isCMR', 'cmrDetails', 'exposureRoutes'] as const },
    { title: 'Stockage', icon: Package, fields: ['storageClosedTemperatures', 'storageClosedTemperatureOther', 'storageOpenTemperatures', 'storageOpenTemperatureOther', 'storageConditions', 'incompatibleProducts', 'wasteType'] as const },
    { title: 'Analyse de risque', icon: FileSearch, fields: ['processDescription', 'collectiveProtections', 'otherCollectiveProtection', 'glovesType', 'labCoatType', 'safetyGlasses', 'respiratoryProtection', 'faceMask', 'otherPPE', 'organizationalMeasures', 'substitutionOptions'] as const },
    { title: 'Récapitulatif', icon: CheckCircle2, fields: [] as const },
  ];

  const stepCount = steps.length;

  // Toggle helpers for array fields
  const toggleArrayValue = <T extends string>(field: keyof FormValues, value: T) => {
    const current = (getValues(field) as T[]) || [];
    const updated = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
    setValue(field, updated as any, { shouldValidate: true });
  };

  async function goNext() {
    const current = steps[step];
    if (!current) return;
    if (current.fields.length) {
      const ok = await trigger(current.fields as any, { shouldFocus: true });
      if (!ok) return;
    }
    setStep((s) => Math.min(steps.length - 1, s + 1));
  }

  function goPrev() {
    setStep((s) => Math.max(0, s - 1));
  }

  async function goToStep(index: number) {
    if (index <= step) {
      setStep(index);
      return;
    }
    const current = steps[step];
    if (current?.fields.length) {
      const ok = await trigger(current.fields as any, { shouldFocus: true });
      if (!ok) return;
    }
    setStep(index);
  }

  async function onSubmit(values: FormValues) {
    setServerError(null);
    try {
      const res = await api.post('/public/submit', values);
      clearDraft();
      navigate(`/success?name=${encodeURIComponent(values.requesterName || '')}&id=${res.data.id}`);
      reset();
    } catch (e: any) {
      setServerError(e?.response?.data?.message || 'Erreur serveur');
    }
  }

  const finalSubmit = handleSubmit(onSubmit);
  function handleFormSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (step === stepCount - 1) {
      void finalSubmit(e);
    }
  }

  const inputCls =
    'w-full rounded-xl border border-chem-outline/20 bg-chem-surface-container-lowest px-4 py-4 text-sm text-chem-on-surface placeholder-chem-outline transition-all focus:ring-2 focus:ring-chem-primary-container focus:border-transparent outline-none';
  const selectCls = inputCls + ' appearance-none bg-[url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 20 20\'%3E%3Cpath stroke=\'%23767683\' stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'1.5\' d=\'m6 8 4 4 4-4\'/%3E%3C/svg%3E")] bg-[length:1.5rem] bg-[right_0.5rem_center] bg-no-repeat pr-10';

  return (
    <div className="min-h-screen bg-chem-surface font-body text-chem-on-surface pb-32">
      {/* TopNavBar */}
      <header className="flex items-center justify-between w-full px-8 py-4 max-w-full mx-auto bg-chem-surface">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-chem-primary to-chem-primary-container rounded-lg flex items-center justify-center shadow-lg">
            <FlaskConical className="h-5 w-5 text-white" />
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => navigate('/admin/login')}
            className="p-2 rounded-full hover:bg-chem-surface-container-low/50 transition-colors text-chem-primary-container"
          >
            <User className="h-6 w-6" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 mt-12">
        {showDraftPrompt && draftFound && (
          <div className="mb-8 rounded-2xl border border-chem-surface-container-high bg-chem-surface-container-lowest p-5 shadow-[0px_12px_30px_rgba(13,30,37,0.04)]">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="text-sm font-headline font-bold text-chem-on-surface">Brouillon détecté</div>
                <div className="mt-1 text-sm text-chem-on-surface-variant">
                  Sauvegardé le {new Date(draftFound.updatedAt).toLocaleString('fr-FR')} — reprendre là où vous vous étiez arrêté ?
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={discardDraft}
                  className="h-10 rounded-xl border border-chem-outline/20 bg-chem-surface-container-lowest px-4 text-sm font-semibold text-chem-on-surface hover:bg-chem-surface-container-low transition"
                >
                  Ignorer
                </button>
                <button
                  type="button"
                  onClick={resumeDraft}
                  className="h-10 rounded-xl px-4 text-sm font-semibold text-white shadow-md hover:brightness-110 transition"
                  style={{ background: 'linear-gradient(135deg, #000666 0%, #1a237e 100%)' }}
                >
                  Reprendre
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Form Header & Stepper */}
        <section className="mb-12 text-center">
          {step === 0 && (
            <h1 className="font-headline font-extrabold text-4xl mb-8 tracking-tight text-chem-on-surface">
              Demande de Référencement
            </h1>
          )}

          {/* Stepper */}
          <div className="relative flex justify-between items-center max-w-2xl mx-auto mb-4">
            {/* Background track */}
            <div className="absolute top-1/2 left-0 w-full h-1 bg-chem-surface-container-high -translate-y-1/2 z-0 rounded-full" />
            {/* Active track */}
            <div
              className="absolute top-1/2 left-0 h-1 -translate-y-1/2 z-0 rounded-full"
              style={{
                width: `${(step / (steps.length - 1)) * 100}%`,
                background: 'linear-gradient(135deg, #000666 0%, #1a237e 100%)',
              }}
            />
            {steps.map((s, index) => {
              const isActive = index === step;
              const isCompleted = index < step;
              return (
                <button
                  key={s.title}
                  type="button"
                  onClick={() => void goToStep(index)}
                  className="relative z-10 flex flex-col items-center"
                >
                  <div
                    className={`flex items-center justify-center rounded-full font-bold border-4 border-chem-surface transition-all ${
                      isActive
                        ? 'w-10 h-10 text-white shadow-xl text-sm'
                        : isCompleted
                          ? 'w-10 h-10 text-white text-sm'
                          : 'w-8 h-8 bg-chem-surface-container-high'
                    }`}
                    style={
                      isActive || isCompleted
                        ? { background: 'linear-gradient(135deg, #000666 0%, #1a237e 100%)' }
                        : undefined
                    }
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : isActive ? (
                      index + 1
                    ) : null}
                  </div>
                  {isActive && (
                    <span className="absolute top-12 whitespace-nowrap text-xs font-label font-bold text-chem-primary tracking-wider uppercase">
                      {s.title}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-16">
            <span className="inline-block px-4 py-1.5 rounded-full bg-chem-surface-container-low text-chem-primary-container font-semibold text-sm">
              Étape {step + 1} sur {stepCount}
            </span>

            {draftReady && lastDraftSavedAt && (
              <div className="mt-3 text-xs text-chem-on-surface-variant">
                Brouillon enregistré à {new Date(lastDraftSavedAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
              </div>
            )}
          </div>
        </section>

      {/* Form Content */}
      <div className="py-2">
        <form onSubmit={handleFormSubmit}>
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="p-2 md:p-4"
            >
              {/* ═══════════════════════════════════════════════════════════════
                  STEP 0: Informations générales
                 ═══════════════════════════════════════════════════════════════ */}
              {step === 0 && (
                <>
                  <div className="mx-auto w-full max-w-5xl rounded-3xl bg-chem-surface-container-lowest p-8 md:p-10 shadow-[0px_20px_50px_rgba(13,30,37,0.06)] border border-chem-surface-container-high">
                    <div className="grid gap-8 sm:grid-cols-2">
                    <FieldGroup label="Nom du demandeur" required error={errors.requesterName?.message}>
                      <div className="relative flex items-center">
                        <User className="absolute left-4 h-5 w-5 text-chem-outline" />
                        <input className={inputCls + ' pl-12'} placeholder="ex: Dr. Jean Dupont" {...register('requesterName')} />
                      </div>
                    </FieldGroup>

                    <FieldGroup label="Département" required error={errors.department?.message}>
                      <div className="relative flex items-center">
                        <Building2 className="absolute left-4 h-5 w-5 text-chem-outline z-10" />
                        <select className={selectCls + ' pl-12'} {...register('department')}>
                          <option value="">Sélectionnez un département</option>
                          <option value="R&D">R&D</option>
                          <option value="Production">Production</option>
                          <option value="Qualité">Qualité / Contrôle Qualité</option>
                          <option value="Analytique">Analytique</option>
                          <option value="Process">Process</option>
                          <option value="HSE">HSE</option>
                          <option value="Achats">Achats</option>
                          <option value="Autre">Autre</option>
                        </select>
                      </div>
                    </FieldGroup>

                    <FieldGroup label="Nom du projet" required error={errors.projectName?.message}>
                      <div className="relative flex items-center">
                        <FileText className="absolute left-4 h-5 w-5 text-chem-outline" />
                        <input className={inputCls + ' pl-12'} placeholder="ex: Synthèse Moléculaire Alpha" {...register('projectName')} />
                      </div>
                    </FieldGroup>

                    <FieldGroup label="Date de disponibilité souhaitée" required error={errors.desiredAvailabilityDate?.message}>
                      <div className="relative flex items-center">
                        <Calendar className="absolute left-4 h-5 w-5 text-chem-outline" />
                        <input type="date" className={inputCls + ' pl-12'} {...register('desiredAvailabilityDate')} />
                      </div>
                    </FieldGroup>

                    <div className="sm:col-span-2 pt-6">
                      <FieldGroup label="Niveau d'urgence" required>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                          {/* Standard Card */}
                          <label
                            className={`block cursor-pointer rounded-xl border-2 p-6 transition-all hover:shadow-md ${
                              watchUrgency === 'NORMAL'
                                ? 'border-chem-tertiary-container bg-chem-surface-container'
                                : 'border-chem-surface-container-high bg-chem-surface-container-lowest'
                            }`}
                          >
                            <input type="radio" value="NORMAL" {...register('urgency')} className="sr-only" />
                            <div className="flex items-center gap-4 mb-2">
                              <div className="w-10 h-10 rounded-full bg-chem-on-tertiary-container/10 flex items-center justify-center">
                                <CheckCircle2 className="h-5 w-5 text-chem-on-tertiary-container" />
                              </div>
                              <span className="font-headline font-bold text-lg text-chem-on-surface">Standard</span>
                            </div>
                            <p className="text-sm text-chem-on-surface-variant">Traitement dans les délais habituels (5-7 jours ouvrés).</p>
                          </label>
                          {/* Urgent Card */}
                          <label
                            className={`block cursor-pointer rounded-xl border-2 p-6 transition-all hover:shadow-md ${
                              watchUrgency === 'URGENT'
                                ? 'border-chem-error bg-chem-error-container/20'
                                : 'border-chem-surface-container-high bg-chem-surface-container-lowest'
                            }`}
                          >
                            <input type="radio" value="URGENT" {...register('urgency')} className="sr-only" />
                            <div className="flex items-center gap-4 mb-2">
                              <div className="w-10 h-10 rounded-full bg-chem-error-container flex items-center justify-center">
                                <AlertTriangle className="h-5 w-5 text-chem-error" />
                              </div>
                              <span className="font-headline font-bold text-lg text-chem-on-surface">Urgente</span>
                            </div>
                            <p className="text-sm text-chem-on-surface-variant">Traitement prioritaire requis pour des raisons critiques.</p>
                          </label>
                        </div>
                      </FieldGroup>
                    </div>

                    {watchUrgency === 'URGENT' && (
                      <div className="sm:col-span-2">
                        <div className="bg-chem-surface-container-low p-6 rounded-xl border-l-4 border-chem-error">
                          <FieldGroup label="Justification de l'urgence" required error={errors.urgencyJustification?.message}>
                            <textarea
                              className={inputCls + ' resize-none'}
                              rows={3}
                              placeholder="Veuillez expliquer pourquoi cette demande doit être traitée en priorité..."
                              {...register('urgencyJustification')}
                            />
                          </FieldGroup>
                        </div>
                      </div>
                    )}
                    </div>
                  </div>
                </>
              )}

              {/* ═══════════════════════════════════════════════════════════════
                  STEP 1: Identification du produit
                 ═══════════════════════════════════════════════════════════════ */}
              {step === 1 && (
                <>
                  <SectionTitle
                    icon={FlaskConical}
                    title="Identification du produit"
                    subtitle="Décrivez précisément le produit chimique demandé"
                  />

                  <div className="space-y-6">
                    {/* Informations de Nomenclature */}
                    <div className="rounded-xl bg-chem-surface-container-lowest p-6 shadow-[0px_12px_30px_rgba(13,30,37,0.04)]">
                      <div className="mb-5 flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-chem-surface-container-low">
                          <FileText className="h-4 w-4 text-chem-primary-container" />
                        </div>
                        <h3 className="text-sm font-headline font-bold text-chem-on-surface">Informations de Nomenclature</h3>
                      </div>

                      <div className="grid gap-8 sm:grid-cols-2">
                        <FieldGroup label="Nom commercial" required error={errors.commercialName?.message}>
                          <div className="relative flex items-center">
                            <Package className="absolute left-4 h-5 w-5 text-chem-outline" />
                            <input
                              className={inputCls + ' pl-12'}
                              placeholder="Ex: Solvant Industriel X-400"
                              {...register('commercialName')}
                            />
                          </div>
                        </FieldGroup>

                        <FieldGroup label="Nom chimique (IUPAC)" required error={errors.chemicalName?.message}>
                          <div className="relative flex items-center">
                            <FlaskConical className="absolute left-4 h-5 w-5 text-chem-outline" />
                            <input
                              className={inputCls + ' pl-12'}
                              placeholder="Ex: (2R)-2-acetamido-3-sulfanylpropanoic acid"
                              {...register('chemicalName')}
                            />
                          </div>
                        </FieldGroup>

                        <div className="sm:col-span-2">
                          <FieldGroup label="Synonymes" hint="Séparez les synonymes par des virgules…">
                            <textarea
                              className={inputCls}
                              rows={2}
                              placeholder="Séparez les synonymes par des virgules…"
                              {...register('synonyms')}
                            />
                          </FieldGroup>
                        </div>
                      </div>
                    </div>

                    {/* Identifiants réglementaires */}
                    <div className="rounded-xl bg-chem-surface-container-lowest p-6 shadow-[0px_12px_30px_rgba(13,30,37,0.04)]">
                      <div className="mb-5 flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-chem-surface-container-low">
                          <Hash className="h-4 w-4 text-chem-primary-container" />
                        </div>
                        <h3 className="text-sm font-headline font-bold text-chem-on-surface">Identifiants Réglementaires</h3>
                      </div>

                      <div className="grid gap-8 sm:grid-cols-2">
                        <FieldGroup label="Numéro CAS" required error={errors.casNumber?.message}>
                          <div className="relative flex items-center">
                            <Hash className="absolute left-4 h-5 w-5 text-chem-outline" />
                            <input
                              className={inputCls + ' pl-12'}
                              placeholder="0000-00-0"
                              {...register('casNumber')}
                            />
                          </div>
                        </FieldGroup>

                        <FieldGroup label="Numéro CE (EINECS)">
                          <div className="relative flex items-center">
                            <Hash className="absolute left-4 h-5 w-5 text-chem-outline" />
                            <input
                              className={inputCls + ' pl-12'}
                              placeholder="Optionnel si un numéro CAS est renseigné"
                              {...register('ceNumber')}
                            />
                          </div>
                        </FieldGroup>
                      </div>
                    </div>

                    {/* Sourcing & Logistique */}
                    <div className="rounded-xl bg-chem-surface-container-lowest p-6 shadow-[0px_12px_30px_rgba(13,30,37,0.04)]">
                      <div className="mb-5 flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-chem-surface-container-low">
                          <Building2 className="h-4 w-4 text-chem-primary-container" />
                        </div>
                        <h3 className="text-sm font-headline font-bold text-chem-on-surface">Sourcing & Logistique</h3>
                      </div>

                      <div className="grid gap-8 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                          <FieldGroup label="Fournisseurs potentiels">
                            <div className="relative flex items-center">
                              <Building2 className="absolute left-4 h-5 w-5 text-chem-outline" />
                              <textarea
                                className={inputCls + ' pl-12'}
                                rows={2}
                                placeholder="Rechercher ou ajouter un fournisseur…"
                                {...register('suppliers')}
                              />
                            </div>
                          </FieldGroup>
                        </div>

                        <FieldGroup label="Référence catalogue">
                          <div className="relative flex items-center">
                            <Package className="absolute left-4 h-5 w-5 text-chem-outline" />
                            <input
                              className={inputCls + ' pl-12'}
                              placeholder="REF-XXXX-000"
                              {...register('supplierCatalogReference')}
                            />
                          </div>
                        </FieldGroup>

                        <FieldGroup label="Code produit interne (si connu)">
                          <div className="relative flex items-center">
                            <Hash className="absolute left-4 h-5 w-5 text-chem-outline" />
                            <input
                              className={inputCls + ' pl-12'}
                              placeholder="CHEM-00123"
                              {...register('internalProductCode')}
                            />
                          </div>
                        </FieldGroup>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* ═══════════════════════════════════════════════════════════════
                  STEP 2: Justification et usage
                 ═══════════════════════════════════════════════════════════════ */}
              {step === 2 && (
                <>
                  <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
                    {/* LEFT */}
                    <div className="space-y-6">
                      {/* Justification du besoin */}
                      <div className="rounded-2xl bg-chem-surface-container-lowest p-6 shadow-[0px_12px_30px_rgba(13,30,37,0.04)]">
                        <div className="mb-4 flex items-center gap-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-chem-surface-container-low">
                            <FileText className="h-4 w-4 text-chem-primary-container" />
                          </div>
                          <div>
                            <div className="text-[11px] font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">
                              Description détaillée
                            </div>
                            <div className="text-sm font-headline font-bold text-chem-on-surface">Justification du besoin</div>
                          </div>
                        </div>

                        <FieldGroup label="Justification du besoin" required error={errors.needJustification?.message}>
                          <textarea
                            className={inputCls}
                            rows={3}
                            placeholder="Expliquez pourquoi ce produit est indispensable à vos travaux actuels..."
                            {...register('needJustification')}
                          />
                        </FieldGroup>
                      </div>

                      {/* Usages prévus */}
                      <div className="p-6">
                        <div className="mb-4 flex items-center gap-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-chem-surface-container-low">
                            <Beaker className="h-4 w-4 text-chem-primary-container" />
                          </div>
                          <div className="text-sm font-headline font-bold text-chem-on-surface">Usages prévus</div>
                        </div>

                        <FieldGroup label="Usages prévus" required error={errors.intendedUses?.message as string}>
                          <div className="mt-3 grid gap-3 sm:grid-cols-3">
                            {intendedUseOptions.map((opt) => {
                              const selected = watchUses?.includes(opt.value as any) || false;
                              return (
                                <button
                                  key={opt.value}
                                  type="button"
                                  onClick={() => toggleArrayValue('intendedUses', opt.value)}
                                  className={`flex flex-col items-center justify-center gap-2 rounded-2xl border-2 px-4 py-5 text-center transition-all ${
                                    selected
                                      ? 'border-chem-primary-container bg-chem-surface-container text-chem-primary shadow-sm'
                                      : 'border-chem-surface-container-high bg-chem-surface-container-lowest hover:border-chem-outline-variant'
                                  }`}
                                >
                                  <div className="text-xl">{opt.icon}</div>
                                  <div className="text-xs font-semibold text-chem-on-surface">{opt.label}</div>
                                </button>
                              );
                            })}
                          </div>
                        </FieldGroup>

                        {hasOtherUse && (
                          <div className="mt-4">
                            <FieldGroup label="Précisez l'autre usage" required error={errors.otherIntendedUse?.message}>
                              <input className={inputCls} {...register('otherIntendedUse')} />
                            </FieldGroup>
                          </div>
                        )}
                      </div>

                      {/* Quantités & État */}
                      <div className="rounded-2xl bg-chem-surface-container-low p-6 shadow-[0px_12px_30px_rgba(13,30,37,0.04)]">
                        <div className="mb-4 flex items-center gap-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-chem-surface-container-lowest">
                            <ClipboardList className="h-4 w-4 text-chem-primary-container" />
                          </div>
                          <div className="text-sm font-headline font-bold text-chem-on-surface">Quantités & État</div>
                        </div>

                        <div className="grid gap-5 lg:grid-cols-2">
                          {/* Forme physique */}
                          <div className="rounded-2xl bg-chem-surface-container-lowest p-5">
                            <div className="text-[11px] font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">
                              Forme physique
                            </div>
                            <div className="mt-4 space-y-3">
                              {([
                                { value: 'LIQUID', label: 'Liquide', icon: '💧' },
                                { value: 'POWDER', label: 'Poudre', icon: '🧂' },
                                { value: 'SOLID', label: 'Solide (non pulvérulent)', icon: '🧱' },
                                { value: 'GAS', label: 'Gaz', icon: '💨' },
                                { value: 'OTHER', label: 'Autre (préciser)', icon: '📦' },
                              ] as const).map((opt) => {
                                const checked = values.physicalForm === opt.value;
                                return (
                                  <label
                                    key={opt.value}
                                    className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 px-4 py-3 transition-all ${
                                      checked
                                        ? 'border-chem-primary-container bg-chem-surface-container'
                                        : 'border-chem-surface-container-high bg-chem-surface-container-lowest hover:border-chem-outline-variant'
                                    }`}
                                  >
                                    <input
                                      type="radio"
                                      value={opt.value}
                                      {...register('physicalForm')}
                                      className="h-4 w-4 accent-[color:var(--color-chem-primary-container)]"
                                    />
                                    <span className="text-base">{opt.icon}</span>
                                    <span className="text-sm font-semibold text-chem-on-surface">{opt.label}</span>
                                  </label>
                                );
                              })}
                            </div>

                            {values.physicalForm === 'OTHER' && (
                              <div className="mt-4">
                                <FieldGroup label="Autre (préciser)" required error={errors.physicalFormOther?.message as any}>
                                  <input className={inputCls} placeholder="Ex: pâte / granulés / ..." {...register('physicalFormOther')} />
                                </FieldGroup>
                              </div>
                            )}
                          </div>

                          {/* Quantités */}
                          <div className="space-y-4">
                            <div className="grid gap-4 sm:grid-cols-2">
                              <FieldGroup label="Quantité par manipulation" required error={errors.quantityPerManipulation?.message}>
                                <input
                                  type="number"
                                  min="0"
                                  step="any"
                                  className={inputCls}
                                  placeholder="0.00"
                                  {...register('quantityPerManipulation')}
                                />
                              </FieldGroup>

                              <FieldGroup label="Unité de quantité" required error={errors.quantityUnit?.message}>
                                <select className={selectCls} {...register('quantityUnit')}>
                                  <option value="g">g</option>
                                  <option value="kg">kg</option>
                                  <option value="mL">mL</option>
                                  <option value="L">L</option>
                                  <option value="mg">mg</option>
                                </select>
                              </FieldGroup>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                              <FieldGroup label="Fréquence d'utilisation" required error={errors.manipulationFrequency?.message}>
                                <input
                                  type="number"
                                  min="0"
                                  step="any"
                                  className={inputCls}
                                  placeholder="Ex: 3"
                                  {...register('manipulationFrequency')}
                                />
                              </FieldGroup>

                              <FieldGroup label="Période" required error={errors.manipulationFrequencyUnit?.message}>
                                <select className={selectCls} {...register('manipulationFrequencyUnit')}>
                                  <option value="fois/jour">Quotidienne</option>
                                  <option value="fois/semaine">Hebdomadaire</option>
                                  <option value="fois/mois">Mensuelle</option>
                                  <option value="fois/an">Annuelle</option>
                                </select>
                              </FieldGroup>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                              <FieldGroup label="Quantité annuelle totale" error={errors.annualQuantity?.message}>
                                <input
                                  type="number"
                                  min="0"
                                  step="any"
                                  className={inputCls}
                                  placeholder="Ex: 500"
                                  {...register('annualQuantity')}
                                />
                              </FieldGroup>

                              {values.physicalForm === 'POWDER' && (
                                <FieldGroup
                                  label="Si poudre, est-elle fine et pulvérulente ?"
                                  required
                                  error={errors.isFinePowder?.message as any}
                                >
                                  <select className={selectCls} {...register('isFinePowder')}>
                                    <option value="">Choisir…</option>
                                    <option value="true">Oui</option>
                                    <option value="false">Non</option>
                                    <option value="na">Non applicable</option>
                                  </select>
                                </FieldGroup>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* RIGHT SIDEBAR */}
                    <aside className="rounded-2xl bg-chem-primary-container p-6 text-chem-surface shadow-[0px_20px_40px_rgba(13,30,37,0.14)]">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="text-sm font-headline font-bold">Lieux d'utilisation</div>
                          <div className="mt-1 text-xs text-white/70">Site • Local</div>
                        </div>
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10">
                          <MapPin className="h-4 w-4 text-white" />
                        </div>
                      </div>

                      <div className="mt-6 space-y-5">
                        {locationGroups.map((group) => {
                          const groupLocs = usageLocationOptions.filter((l) => l.group === group);
                          return (
                            <div key={group}>
                              <div className="text-[11px] font-label font-bold uppercase tracking-widest text-white/70">
                                Site : {group}
                              </div>
                              <div className="mt-3 flex flex-wrap gap-2">
                                {groupLocs.map((loc) => {
                                  const selected = watchLocations?.includes(loc.value) || false;
                                  return (
                                    <button
                                      key={loc.value}
                                      type="button"
                                      onClick={() => toggleArrayValue('usageLocations', loc.value)}
                                      aria-pressed={selected}
                                      className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                                        selected
                                          ? 'border-transparent bg-chem-on-tertiary-container text-white shadow-sm'
                                          : 'border-white/20 bg-white/5 text-white/80 hover:bg-white/10 hover:text-white'
                                      }`}
                                    >
                                      {loc.label}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {errors.usageLocations && (
                        <div className="mt-4 rounded-xl border border-red-300/30 bg-red-500/10 p-3 text-xs text-red-100">
                          {(errors.usageLocations.message as string) || 'Champ obligatoire'}
                        </div>
                      )}

                      {hasOtherLocation && (
                        <div className="mt-4">
                          <FieldGroup label="Précisez l'autre lieu" required error={errors.otherLocation?.message}>
                            <input className={inputCls} {...register('otherLocation')} />
                          </FieldGroup>
                        </div>
                      )}

                      <div className="mt-6 rounded-2xl bg-white/5 p-4 text-xs text-white/75">
                        “L'emplacement exact doit être spécifié pour chaque manipulation afin de garantir la conformité
                        aux protocoles de sécurité du site sélectionné.”
                      </div>
                    </aside>
                  </div>
                </>
              )}

              {/* ═══════════════════════════════════════════════════════════════
                  STEP 3: Informations sécurité
                 ═══════════════════════════════════════════════════════════════ */}
              {step === 3 && (
                <>
                  <div className="space-y-6">
                    {/* FDS */}
                    <div className="rounded-2xl bg-chem-surface-container-low p-6">
                      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-4">
                          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-chem-primary shadow-[0px_14px_30px_rgba(0,6,102,0.25)]">
                            <FileText className="h-6 w-6 text-white" />
                          </div>
                          <div>
                            <div className="text-sm font-headline font-bold text-chem-on-surface">Fiche de Données de Sécurité (FDS)</div>
                            <div className="mt-1 text-xs text-chem-on-surface-variant">
                              Le dépôt d'une FDS conforme (format PDF) est obligatoire pour valider cette étape.
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-3">
                          <button
                            type="button"
                            className="inline-flex items-center justify-center gap-2 rounded-full border border-chem-outline-variant bg-chem-surface-container-lowest px-5 py-2 text-xs font-semibold text-chem-primary"
                          >
                            <ChevronRight className="h-4 w-4" />
                            Lien vers FDS
                          </button>
                        </div>
                      </div>

                      <div className="mt-5 grid gap-4 sm:grid-cols-2">
                        <label className="flex items-center gap-3 rounded-2xl bg-chem-surface-container-lowest px-4 py-3">
                          <input
                            type="checkbox"
                            {...register('sdsProvided')}
                            className="h-5 w-5 rounded border-chem-outline-variant accent-[color:var(--color-chem-primary-container)]"
                          />
                          <span className="text-sm font-semibold text-chem-on-surface">Je confirme joindre la FDS la plus récente</span>
                        </label>

                        <div>
                          <FieldGroup label="Référence / lien FDS (optionnel)" hint="Lien SharePoint, nom du fichier..." error={errors.sdsDocumentRef?.message}>
                            <input
                              className={inputCls}
                              placeholder="Ex: https://sharepoint.com/fds/acetone.pdf"
                              {...register('sdsDocumentRef')}
                            />
                          </FieldGroup>
                        </div>
                      </div>

                      {errors.sdsProvided && (
                        <div className="mt-3 rounded-xl border border-chem-error/30 bg-chem-error-container/40 p-3 text-xs text-chem-error">
                          {errors.sdsProvided.message as string}
                        </div>
                      )}
                    </div>

                    {/* Pictos + CMR */}
                    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
                      <div className="rounded-2xl bg-chem-surface-container-lowest p-6 shadow-[0px_12px_30px_rgba(13,30,37,0.04)]">
                        <div className="mb-4 flex items-center gap-2">
                          <AlertTriangle className="h-4 w-4 text-chem-error" />
                          <div className="text-sm font-headline font-bold text-chem-on-surface">Pictogrammes GHS / CLP</div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                          {CLP_PICTOGRAMS.map((item) => {
                            const checked = Array.isArray(watchClp) && watchClp.includes(item.hazard);
                            return (
                              <button
                                key={item.hazard}
                                type="button"
                                onClick={() => toggleArrayValue('clpHazards', item.hazard)}
                                aria-pressed={checked}
                                className={`group relative flex flex-col items-center rounded-2xl border-2 p-3 transition-all ${
                                  checked
                                    ? 'border-chem-primary-container bg-chem-surface-container'
                                    : 'border-chem-surface-container-high bg-chem-surface-container-lowest hover:border-chem-outline-variant'
                                }`}
                              >
                                <img src={item.src} alt={item.alt} className="h-14 w-14 object-contain" loading="lazy" />
                                <div className="mt-2 text-center">
                                  <div className={`text-[10px] font-bold ${checked ? 'text-chem-primary' : 'text-chem-on-surface-variant'}`}>{item.label}</div>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="rounded-2xl bg-chem-surface-container-lowest p-6 shadow-[0px_12px_30px_rgba(13,30,37,0.04)]">
                        <div className="mb-4 text-sm font-headline font-bold text-chem-on-surface">Produit CMR ?</div>

                        <div className="space-y-3">
                          {[
                            { value: 'YES', label: 'Oui' },
                            { value: 'NO', label: 'Non' },
                            { value: 'UNKNOWN', label: 'Inconnu' },
                          ].map((opt) => {
                            const selected = watchCmr === opt.value;
                            return (
                              <label
                                key={opt.value}
                                className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 px-4 py-3 text-sm font-semibold transition-all ${
                                  selected
                                    ? 'border-chem-primary-container bg-chem-surface-container text-chem-primary'
                                    : 'border-chem-surface-container-high bg-chem-surface-container-lowest hover:border-chem-outline-variant'
                                }`}
                              >
                                <input type="radio" value={opt.value} {...register('isCMR')} className="sr-only" />
                                <div className={`h-4 w-4 rounded-full border-2 ${selected ? 'border-chem-primary-container bg-chem-primary-container' : 'border-chem-outline-variant'}`} />
                                <span>{opt.label}</span>
                              </label>
                            );
                          })}
                        </div>

                        {watchCmr === 'YES' && (
                          <div className="mt-4">
                            <FieldGroup label="Détails CMR" required error={errors.cmrDetails?.message}>
                              <input className={inputCls} placeholder="Catégorie 1A, 1B, 2..." {...register('cmrDetails')} />
                            </FieldGroup>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* H + Exposition */}
                    <div className="grid gap-6 lg:grid-cols-2">
                      <div className="rounded-2xl bg-chem-surface-container-lowest p-6 shadow-[0px_12px_30px_rgba(13,30,37,0.04)]">
                        <FieldGroup label="Mentions de danger (H)" required error={errors.hazardStatements?.message}>
                          <input type="hidden" {...register('hazardStatements')} />
                          <MultiSelectMenu
                            value={watch('hazardStatements')}
                            onChange={(next) => setValue('hazardStatements', next, { shouldValidate: true })}
                            options={hazardStatementOptions}
                            placeholder="Sélectionner une ou plusieurs mentions de danger"
                            inputClassName={inputCls + ' min-h-[56px]'}
                          />
                        </FieldGroup>
                      </div>

                      <div className="rounded-2xl bg-chem-surface-container-lowest p-6 shadow-[0px_12px_30px_rgba(13,30,37,0.04)]">
                        <div className="mb-4 text-sm font-headline font-bold text-chem-on-surface">Voies d'exposition</div>
                        <FieldGroup label="Voies d'exposition principales" required error={errors.exposureRoutes?.message as string}>
                          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                            {exposureRouteOptions.map((route) => {
                              const Icon = route.icon;
                              const checked = watchExposure?.includes(route.value as any) || false;
                              return (
                                <button
                                  key={route.value}
                                  type="button"
                                  onClick={() => toggleArrayValue('exposureRoutes', route.value)}
                                  aria-pressed={checked}
                                  className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-4 text-left transition-all ${
                                    checked
                                      ? 'border-transparent bg-chem-primary-container text-white'
                                      : 'border-chem-surface-container-high bg-chem-surface-container-lowest hover:border-chem-outline-variant'
                                  }`}
                                >
                                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${checked ? 'bg-white/10 text-white' : 'bg-chem-surface-container-low text-chem-primary-container'}`}>
                                    <Icon className="h-5 w-5" />
                                  </div>
                                  <div className="flex-1">
                                    <div className={`text-sm font-semibold ${checked ? 'text-white' : 'text-chem-on-surface'}`}>{route.label}</div>
                                  </div>
                                  {checked && <CheckCircle2 className="h-5 w-5 text-white" />}
                                </button>
                              );
                            })}
                          </div>
                        </FieldGroup>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* ═══════════════════════════════════════════════════════════════
                  STEP 4: Stockage
                 ═══════════════════════════════════════════════════════════════ */}
              {step === 4 && (
                <>
                  <SectionTitle icon={Package} title="Stockage" />

                  <div className="space-y-6">
                    <div className="rounded-2xl bg-chem-surface-container-lowest p-6 shadow-[0px_12px_30px_rgba(13,30,37,0.04)]">
                      <div className="mb-4 text-sm font-headline font-bold text-chem-on-surface">SECTION 5 : Stockage</div>

                      <div className="space-y-8">
                        {/* 5.1 fermé */}
                        <div>
                          <div className="text-[11px] font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">5.1 — Comment stocker le produit fermé</div>

                          <div className="mt-4">
                            <FieldGroup label="Température" required error={errors.storageClosedTemperatures?.message as any}>
                              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                {storageTemperatureOptions.map((opt) => {
                                  const checked = (values.storageClosedTemperatures || []).includes(opt.value as any);
                                  return (
                                    <button
                                      key={opt.value}
                                      type="button"
                                      onClick={() => toggleArrayValue('storageClosedTemperatures', opt.value)}
                                      aria-pressed={checked}
                                      className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-4 text-left transition-all ${
                                        checked
                                          ? 'border-transparent bg-chem-primary-container text-white'
                                          : 'border-chem-surface-container-high bg-chem-surface-container-lowest hover:border-chem-outline-variant'
                                      }`}
                                    >
                                      <div
                                        className={`flex h-5 w-5 items-center justify-center rounded-md border-2 ${
                                          checked
                                            ? 'border-white/30 bg-white/10 text-white'
                                            : 'border-chem-outline-variant bg-white'
                                        }`}
                                      >
                                        {checked && <CheckCircle2 className="h-3.5 w-3.5" />}
                                      </div>
                                      <div className="text-sm font-semibold">{opt.label}</div>
                                    </button>
                                  );
                                })}
                              </div>
                            </FieldGroup>
                          </div>

                          {(values.storageClosedTemperatures || []).includes('OTHER' as any) && (
                            <div className="mt-4">
                              <FieldGroup label="Autre" required error={errors.storageClosedTemperatureOther?.message}>
                                <input className={inputCls} placeholder="Précisez…" {...register('storageClosedTemperatureOther')} />
                              </FieldGroup>
                            </div>
                          )}

                          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            <CardCheckbox
                              checked={watch('storageClosedChemicalCabinet')}
                              onChange={() => setValue('storageClosedChemicalCabinet', !getValues('storageClosedChemicalCabinet'), { shouldValidate: true })}
                              label="Armoire chimique"
                            />
                            <CardCheckbox
                              checked={watch('storageClosedRetentionTray')}
                              onChange={() => setValue('storageClosedRetentionTray', !getValues('storageClosedRetentionTray'), { shouldValidate: true })}
                              label="Bac de rétention"
                            />
                            <CardCheckbox
                              checked={watch('storageClosedDoublePackaging')}
                              onChange={() => setValue('storageClosedDoublePackaging', !getValues('storageClosedDoublePackaging'), { shouldValidate: true })}
                              label="Double emballage"
                            />
                          </div>
                        </div>

                        {/* 5.2 ouvert */}
                        <div>
                          <div className="text-[11px] font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">5.2 — Comment stocker le produit une fois ouvert</div>

                          <div className="mt-4">
                            <FieldGroup label="Température" required error={errors.storageOpenTemperatures?.message as any}>
                              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                {storageTemperatureOptions.map((opt) => {
                                  const checked = (values.storageOpenTemperatures || []).includes(opt.value as any);
                                  return (
                                    <button
                                      key={opt.value}
                                      type="button"
                                      onClick={() => toggleArrayValue('storageOpenTemperatures', opt.value)}
                                      aria-pressed={checked}
                                      className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-4 text-left transition-all ${
                                        checked
                                          ? 'border-transparent bg-chem-primary-container text-white'
                                          : 'border-chem-surface-container-high bg-chem-surface-container-lowest hover:border-chem-outline-variant'
                                      }`}
                                    >
                                      <div
                                        className={`flex h-5 w-5 items-center justify-center rounded-md border-2 ${
                                          checked
                                            ? 'border-white/30 bg-white/10 text-white'
                                            : 'border-chem-outline-variant bg-white'
                                        }`}
                                      >
                                        {checked && <CheckCircle2 className="h-3.5 w-3.5" />}
                                      </div>
                                      <div className="text-sm font-semibold">{opt.label}</div>
                                    </button>
                                  );
                                })}
                              </div>
                            </FieldGroup>
                          </div>

                          {(values.storageOpenTemperatures || []).includes('OTHER' as any) && (
                            <div className="mt-4">
                              <FieldGroup label="Autre" required error={errors.storageOpenTemperatureOther?.message}>
                                <input className={inputCls} placeholder="Précisez…" {...register('storageOpenTemperatureOther')} />
                              </FieldGroup>
                            </div>
                          )}

                          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            <CardCheckbox
                              checked={watch('storageOpenChemicalCabinet')}
                              onChange={() => setValue('storageOpenChemicalCabinet', !getValues('storageOpenChemicalCabinet'), { shouldValidate: true })}
                              label="Armoire chimique"
                            />
                            <CardCheckbox
                              checked={watch('storageOpenRetentionTray')}
                              onChange={() => setValue('storageOpenRetentionTray', !getValues('storageOpenRetentionTray'), { shouldValidate: true })}
                              label="Bac de rétention"
                            />
                            <CardCheckbox
                              checked={watch('storageOpenDoublePackaging')}
                              onChange={() => setValue('storageOpenDoublePackaging', !getValues('storageOpenDoublePackaging'), { shouldValidate: true })}
                              label="Double emballage"
                            />
                            <CardCheckbox
                              checked={watch('storageOpenParafilmCap')}
                              onChange={() => setValue('storageOpenParafilmCap', !getValues('storageOpenParafilmCap'), { shouldValidate: true })}
                              label="Parafilmer le bouchon"
                            />
                          </div>

                          <div className="mt-5 rounded-2xl border border-chem-surface-container-high bg-chem-surface-container-low p-4 text-xs text-chem-on-surface-variant">
                            Attention si le produit est aliquoté penser à reporter le nom du produit ainsi que les informations de danger.
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-2xl bg-chem-surface-container-lowest p-6 shadow-[0px_12px_30px_rgba(13,30,37,0.04)]">
                      <div className="mb-4 text-sm font-headline font-bold text-chem-on-surface">Stockage & déchets</div>
                      <div className="grid gap-5 sm:grid-cols-2">
                        <FieldGroup label="Conditions de stockage" required error={errors.storageConditions?.message}>
                          <input className={inputCls} placeholder="Ex: 15-25°C, à l'abri de la lumière..." {...register('storageConditions')} />
                        </FieldGroup>
                        <FieldGroup label="Produits incompatibles">
                          <input className={inputCls} placeholder="Ex: Acides forts, oxydants..." {...register('incompatibleProducts')} />
                        </FieldGroup>
                        <div className="sm:col-span-2">
                          <FieldGroup label="Type de déchet et Comment sera-t-il évacué ?" required error={errors.wasteType?.message}>
                            <input className={inputCls} placeholder="Ex: Solvants halogénés - Code 07 01 03*" {...register('wasteType')} />
                          </FieldGroup>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* ═══════════════════════════════════════════════════════════════
                  STEP 5: Analyse de risque
                 ═══════════════════════════════════════════════════════════════ */}
              {step === 5 && (
                <>
                  <SectionTitle
                    icon={FileSearch}
                    title="Analyse de risque"
                  />

                  <div className="space-y-6">
                    {/* Description du procédé */}
                    <div className="rounded-2xl bg-chem-surface-container-lowest p-6 shadow-[0px_12px_30px_rgba(13,30,37,0.04)]">
                      <div className="mb-4 flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-chem-surface-container-low">
                          <FileText className="h-4 w-4 text-chem-primary-container" />
                        </div>
                        <div>
                          <div className="text-[11px] font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">
                            Procédé & risques anticipés
                          </div>
                          <div className="text-sm font-headline font-bold text-chem-on-surface">Description du Procédé</div>
                        </div>
                      </div>

                      <FieldGroup
                        label="Description du procédé et risques anticipés"
                        required
                        error={errors.processDescription?.message}
                        hint="Décrivez les étapes clés du protocole et identifiez les risques spécifiques (inhalation, projections, exothermie…)"
                      >
                        <textarea
                          className={inputCls}
                          rows={4}
                          placeholder="Décrivez les étapes clés du protocole et identifiez les risques spécifiques (inhalation, projections, exothermie…)"
                          {...register('processDescription')}
                        />
                      </FieldGroup>
                    </div>

                    {/* EPC */}
                    <div className="rounded-2xl bg-chem-surface-container-lowest p-6 shadow-[0px_12px_30px_rgba(13,30,37,0.04)]">
                      <div className="flex gap-4">
                        <div className="w-1.5 shrink-0 rounded-full bg-chem-tertiary-container" />
                        <div className="flex-1">
                          <div className="mb-4 flex items-center gap-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-chem-surface-container-low">
                              <ShieldAlert className="h-4 w-4 text-chem-tertiary-container" />
                            </div>
                            <div className="text-sm font-headline font-bold text-chem-on-surface">Protections Collectives (EPC)</div>
                          </div>

                          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {collectiveProtectionOptions.map((prot) => {
                              const checked = watchProtections?.includes(prot.value as any) || false;
                              return (
                                <button
                                  key={prot.value}
                                  type="button"
                                  onClick={() => toggleArrayValue('collectiveProtections', prot.value)}
                                  aria-pressed={checked}
                                  className={`flex items-start gap-3 rounded-2xl border-2 px-4 py-4 text-left transition-all ${
                                    checked
                                      ? 'border-chem-tertiary-container bg-chem-surface-container'
                                      : 'border-chem-surface-container-high bg-chem-surface-container-lowest hover:border-chem-outline-variant'
                                  }`}
                                >
                                  <div
                                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 ${
                                      checked
                                        ? 'border-chem-tertiary-container bg-chem-tertiary-container text-white'
                                        : 'border-chem-outline-variant bg-white'
                                    }`}
                                  >
                                    {checked && <CheckCircle2 className="h-3.5 w-3.5" />}
                                  </div>
                                  <div className="min-w-0">
                                    <div className={`text-sm font-semibold ${checked ? 'text-chem-tertiary-container' : 'text-chem-on-surface'}`}>
                                      {prot.label}
                                    </div>
                                    <div className="mt-0.5 text-xs text-chem-on-surface-variant">Sélectionnez si applicable</div>
                                  </div>
                                </button>
                              );
                            })}
                          </div>

                          {hasOtherProtection && (
                            <div className="mt-4">
                              <FieldGroup label="Précisez l'autre protection" required error={errors.otherCollectiveProtection?.message}>
                                <input className={inputCls} {...register('otherCollectiveProtection')} />
                              </FieldGroup>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* EPI */}
                    <div className="rounded-2xl bg-chem-surface-container-lowest p-6 shadow-[0px_12px_30px_rgba(13,30,37,0.04)]">
                      <div className="mb-4 flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-chem-surface-container-low">
                          <Hand className="h-4 w-4 text-chem-primary-container" />
                        </div>
                        <div className="text-sm font-headline font-bold text-chem-on-surface">Protections Individuelles (EPI)</div>
                      </div>

                      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
                        <div className="grid gap-4 sm:grid-cols-2">
                          <FieldGroup label="Type de gants" required error={errors.glovesType?.message}>
                            <input type="hidden" {...register('glovesType')} />
                            <MultiSelectMenu
                              value={watch('glovesType')}
                              onChange={(next) => setValue('glovesType', next, { shouldValidate: true })}
                              options={epiGlovesOptions.map((v) => ({ value: v, label: v }))}
                              placeholder="Sélectionner un ou plusieurs gants"
                              inputClassName={inputCls}
                            />
                          </FieldGroup>
                          <FieldGroup label="Type de blouse / vêtements" required error={errors.labCoatType?.message}>
                            <input type="hidden" {...register('labCoatType')} />
                            <MultiSelectMenu
                              value={watch('labCoatType')}
                              onChange={(next) => setValue('labCoatType', next, { shouldValidate: true })}
                              options={epiLabCoatOptions.map((v) => ({ value: v, label: v }))}
                              placeholder="Sélectionner un ou plusieurs types"
                              inputClassName={inputCls}
                            />
                          </FieldGroup>
                          <FieldGroup label="Protection respiratoire">
                            <input type="hidden" {...register('respiratoryProtection')} />
                            <MultiSelectMenu
                              value={watch('respiratoryProtection')}
                              onChange={(next) => setValue('respiratoryProtection', next, { shouldValidate: true })}
                              options={epiRespiratoryOptions.map((v) => ({ value: v, label: v }))}
                              placeholder="Sélectionner une ou plusieurs protections"
                              inputClassName={inputCls}
                            />
                          </FieldGroup>
                          <FieldGroup label="Autres EPI">
                            <input type="hidden" {...register('otherPPE')} />
                            <MultiSelectMenu
                              value={watch('otherPPE')}
                              onChange={(next) => setValue('otherPPE', next, { shouldValidate: true })}
                              options={epiOtherOptions.map((v) => ({ value: v, label: v }))}
                              placeholder="Sélectionner un ou plusieurs EPI"
                              inputClassName={inputCls}
                            />
                          </FieldGroup>
                        </div>

                        <div className="space-y-3">
                          <label
                            className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 px-4 py-4 transition-all ${
                              watch('safetyGlasses')
                                ? 'border-chem-primary-container bg-chem-primary-container text-white'
                                : 'border-chem-surface-container-high bg-chem-surface-container-lowest hover:border-chem-outline-variant'
                            }`}
                          >
                            <input type="checkbox" {...register('safetyGlasses')} className="sr-only" />
                            <div
                              className={`flex h-5 w-5 items-center justify-center rounded-md border-2 ${
                                watch('safetyGlasses') ? 'border-white/30 bg-white/10 text-white' : 'border-chem-outline-variant'
                              }`}
                            >
                              {watch('safetyGlasses') && <CheckCircle2 className="h-3.5 w-3.5" />}
                            </div>
                            <Eye className={`h-4 w-4 ${watch('safetyGlasses') ? 'text-white' : 'text-chem-outline'}`} />
                            <div className="min-w-0">
                              <div className="text-sm font-semibold">Lunettes de sécurité</div>
                              <div className={`mt-0.5 text-xs ${watch('safetyGlasses') ? 'text-white/70' : 'text-chem-on-surface-variant'}`}>
                                Obligatoires pour la manipulation
                              </div>
                            </div>
                          </label>

                          <label
                            className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 px-4 py-4 transition-all ${
                              watch('faceMask')
                                ? 'border-chem-primary-container bg-chem-primary-container text-white'
                                : 'border-chem-surface-container-high bg-chem-surface-container-lowest hover:border-chem-outline-variant'
                            }`}
                          >
                            <input type="checkbox" {...register('faceMask')} className="sr-only" />
                            <div
                              className={`flex h-5 w-5 items-center justify-center rounded-md border-2 ${
                                watch('faceMask') ? 'border-white/30 bg-white/10 text-white' : 'border-chem-outline-variant'
                              }`}
                            >
                              {watch('faceMask') && <CheckCircle2 className="h-3.5 w-3.5" />}
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-semibold">Visière</div>
                              <div className={`mt-0.5 text-xs ${watch('faceMask') ? 'text-white/70' : 'text-chem-on-surface-variant'}`}>
                                Si requis par la FDS / protocole
                              </div>
                            </div>
                          </label>
                        </div>
                      </div>
                    </div>

                    {/* Mesures organisationnelles */}
                    <div className="rounded-2xl bg-chem-surface-container-lowest p-6 shadow-[0px_12px_30px_rgba(13,30,37,0.04)]">
                      <div className="mb-4 flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-chem-surface-container-low">
                          <ClipboardList className="h-4 w-4 text-chem-primary-container" />
                        </div>
                        <div>
                          <div className="text-sm font-headline font-bold text-chem-on-surface">Mesures Organisationnelles</div>
                        </div>
                      </div>

                      <div className="grid gap-5 sm:grid-cols-2">
                        <FieldGroup label="Mesures organisationnelles" >
                          <textarea className={inputCls} placeholder='Ex: Formation, consignes spécifiques...' rows={3} {...register('organizationalMeasures')} />
                        </FieldGroup>
                        <FieldGroup label="Options de substitution envisagées" >
                          <textarea className={inputCls} placeholder='Ex: Produits moins dangereux possibles...' rows={3} {...register('substitutionOptions')} />
                        </FieldGroup>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* ═══════════════════════════════════════════════════════════════
                  STEP 6: Récapitulatif
                 ═══════════════════════════════════════════════════════════════ */}
              {step === 6 && (
                <>
                  <div className="space-y-6">
                    <div className="text-center">
                      <h2 className="font-headline font-extrabold text-3xl tracking-tight text-chem-on-surface">
                        Récapitulatif de votre demande
                      </h2>
                      <p className="mt-2 text-sm text-chem-on-surface-variant">
                        Veuillez vérifier les informations ci-dessous avant de soumettre votre dossier.
                      </p>
                    </div>

                    <div className="grid gap-6 lg:grid-cols-3">
                      {/* Informations générales */}
                      <div className="rounded-2xl bg-chem-surface-container-lowest p-6 shadow-[0px_12px_30px_rgba(13,30,37,0.04)] lg:col-span-2">
                        <div className="mb-5 flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-chem-surface-container-low">
                            <ClipboardList className="h-4 w-4 text-chem-primary-container" />
                          </div>
                          <div className="text-sm font-headline font-bold text-chem-on-surface">Informations Générales</div>
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2">
                          <div>
                            <div className="text-[11px] font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">Demandeur</div>
                            <div className="mt-1 text-sm font-semibold text-chem-on-surface">{values.requesterName || '—'}</div>
                          </div>
                          <div>
                            <div className="text-[11px] font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">Département</div>
                            <div className="mt-1 text-sm font-semibold text-chem-on-surface">{values.department || '—'}</div>
                          </div>
                          <div>
                            <div className="text-[11px] font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">Référence projet</div>
                            <div className="mt-1 text-sm font-semibold text-chem-on-surface">{values.projectName || '—'}</div>
                          </div>
                          <div>
                            <div className="text-[11px] font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">Date souhaitée</div>
                            <div className="mt-1 text-sm font-semibold text-chem-on-surface">{values.desiredAvailabilityDate || '—'}</div>
                          </div>
                        </div>
                      </div>

                      {/* Urgence */}
                      <div
                        className={`rounded-2xl p-6 shadow-[0px_12px_30px_rgba(13,30,37,0.04)] ${
                          values.urgency === 'URGENT' ? 'bg-chem-primary text-white' : 'bg-chem-surface-container-lowest'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <div
                              className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-label font-bold uppercase tracking-widest ${
                                values.urgency === 'URGENT'
                                  ? 'bg-white/10 text-white'
                                  : 'bg-chem-surface-container-low text-chem-primary'
                              }`}
                            >
                              {values.urgency === 'URGENT' ? 'Priorité haute' : 'Priorité normale'}
                            </div>
                            <div className={`mt-3 text-base font-headline font-extrabold ${values.urgency === 'URGENT' ? 'text-white' : 'text-chem-on-surface'}`}>
                              {values.urgency === 'URGENT' ? 'Urgence signalée' : 'Traitement standard'}
                            </div>
                            <div className={`mt-2 text-xs ${values.urgency === 'URGENT' ? 'text-white/70' : 'text-chem-on-surface-variant'}`}>
                              {values.urgency === 'URGENT'
                                ? 'Cette demande a été marquée comme prioritaire.'
                                : 'Cette demande suit le circuit de traitement habituel.'}
                            </div>
                          </div>
                          <div className={`flex h-10 w-10 items-center justify-center rounded-2xl ${values.urgency === 'URGENT' ? 'bg-white/10' : 'bg-chem-surface-container-low'}`}>
                            <AlertTriangle className={`h-5 w-5 ${values.urgency === 'URGENT' ? 'text-white' : 'text-chem-primary-container'}`} />
                          </div>
                        </div>

                        {values.urgency === 'URGENT' && values.urgencyJustification && (
                          <div className="mt-4 rounded-2xl bg-white/10 p-4 text-xs text-white/80">
                            {values.urgencyJustification}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="grid gap-6 lg:grid-cols-3">
                      {/* Produit */}
                      <div className="rounded-2xl bg-chem-surface-container-lowest p-6 shadow-[0px_12px_30px_rgba(13,30,37,0.04)]">
                        <div className="mb-5 flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-chem-surface-container-low">
                            <FlaskConical className="h-4 w-4 text-chem-primary-container" />
                          </div>
                          <div className="text-sm font-headline font-bold text-chem-on-surface">Produit</div>
                        </div>

                        <div className="space-y-3">
                          <div>
                            <div className="text-[11px] font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">Nom commercial</div>
                            <div className="mt-1 text-sm font-semibold text-chem-on-surface">{values.commercialName || '—'}</div>
                          </div>
                          <div>
                            <div className="text-[11px] font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">Nom chimique</div>
                            <div className="mt-1 text-sm font-semibold text-chem-on-surface">{values.chemicalName || '—'}</div>
                          </div>

                          {values.synonyms && (
                            <div>
                              <div className="text-[11px] font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">Synonymes</div>
                              <div className="mt-1 text-sm text-chem-on-surface">{values.synonyms}</div>
                            </div>
                          )}

                          <div className="mt-2 grid gap-3 sm:grid-cols-2">
                            <div className="rounded-2xl bg-chem-surface-container-low p-4">
                              <div className="text-[11px] font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">CAS</div>
                              <div className="mt-1 text-sm font-semibold text-chem-on-surface">{values.casNumber || '—'}</div>
                            </div>
                            <div className="rounded-2xl bg-chem-surface-container-low p-4">
                              <div className="text-[11px] font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">CE</div>
                              <div className="mt-1 text-sm font-semibold text-chem-on-surface">{values.ceNumber || '—'}</div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Sécurité & risque CLP */}
                      <div className="rounded-2xl bg-chem-surface-container-lowest p-6 shadow-[0px_12px_30px_rgba(13,30,37,0.04)] lg:col-span-2">
                        <div className="mb-5 flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-chem-surface-container-low">
                            <ShieldAlert className="h-4 w-4 text-chem-primary-container" />
                          </div>
                          <div className="text-sm font-headline font-bold text-chem-on-surface">Sécurité & Risque CLP</div>
                        </div>

                        <div className="grid gap-5 lg:grid-cols-[1fr_240px]">
                          <div>
                            <div className="text-[11px] font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">Pictogrammes</div>
                            <div className="mt-3 flex flex-wrap gap-3">
                              {(values.clpHazards || []).slice(0, 4).map((hazard) => {
                                const picto = getClpPictogram(hazard);
                                return picto ? (
                                  <div
                                    key={hazard}
                                    className="flex items-center gap-2 rounded-2xl border border-chem-surface-container-high bg-chem-surface-container-lowest px-3 py-2"
                                  >
                                    <img src={picto.src} alt={picto.alt} className="h-10 w-10" />
                                    <div className="text-xs font-semibold text-chem-on-surface">{picto.ghs}</div>
                                  </div>
                                ) : null;
                              })}
                              {(values.clpHazards || []).length > 4 && (
                                <div className="flex items-center rounded-2xl border border-chem-surface-container-high bg-chem-surface-container-lowest px-3 py-2 text-xs font-semibold text-chem-on-surface-variant">
                                  +{(values.clpHazards || []).length - 4}
                                </div>
                              )}
                              {(values.clpHazards || []).length === 0 && (
                                <div className="text-sm text-chem-on-surface-variant">—</div>
                              )}
                            </div>

                            {values.hazardStatements && (
                              <div className="mt-5">
                                <div className="text-[11px] font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">Mentions H</div>
                                <div className="mt-2 rounded-2xl bg-chem-surface-container-low p-4 text-sm text-chem-on-surface">
                                  {values.hazardStatements}
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="space-y-3">
                            <div className="rounded-2xl bg-chem-surface-container-low p-4">
                              <div className="text-[11px] font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">FDS jointe</div>
                              <div className={`mt-1 text-sm font-semibold ${values.sdsProvided ? 'text-chem-tertiary-container' : 'text-chem-error'}`}>
                                {values.sdsProvided ? 'Oui' : 'Non'}
                              </div>
                            </div>
                            <div className="rounded-2xl bg-chem-surface-container-low p-4">
                              <div className="text-[11px] font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">CMR</div>
                              <div className={`mt-1 text-sm font-semibold ${values.isCMR === 'YES' ? 'text-chem-error' : 'text-chem-on-surface'}`}>
                                {values.isCMR === 'YES' ? 'OUI' : values.isCMR === 'NO' ? 'NON' : 'INCONNU'}
                              </div>
                              {values.isCMR === 'YES' && values.cmrDetails && (
                                <div className="mt-2 text-xs text-chem-on-surface-variant">{values.cmrDetails}</div>
                              )}
                            </div>
                            <div className="rounded-2xl bg-chem-surface-container-low p-4">
                              <div className="text-[11px] font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">Exposition</div>
                              <div className="mt-1 text-sm font-semibold text-chem-on-surface">
                                {(values.exposureRoutes || []).map((v) => mapLabel(v, exposureRouteOptions)).join(', ') || '—'}
                              </div>
                            </div>

                            <div className="rounded-2xl bg-chem-surface-container-low p-4">
                              <div className="text-[11px] font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">Stockage</div>
                              <div className="mt-1 text-sm font-semibold text-chem-on-surface">{values.storageConditions || '—'}</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Usage & quantités + Sourcing */}
                    <div className="grid gap-6 lg:grid-cols-3">
                      <div className="rounded-2xl bg-chem-surface-container-lowest p-6 shadow-[0px_12px_30px_rgba(13,30,37,0.04)] lg:col-span-2">
                        <div className="mb-5 flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-chem-surface-container-low">
                            <Target className="h-4 w-4 text-chem-primary-container" />
                          </div>
                          <div className="text-sm font-headline font-bold text-chem-on-surface">Usage & Quantités</div>
                        </div>

                        <div className="grid gap-5 lg:grid-cols-2">
                          <div>
                            <div className="text-[11px] font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">Justification du besoin</div>
                            <div className="mt-2 rounded-2xl bg-chem-surface-container-low p-4 text-sm text-chem-on-surface">
                              {values.needJustification || '—'}
                            </div>
                          </div>

                          <div className="space-y-4">
                            <div>
                              <div className="text-[11px] font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">Usages</div>
                              <div className="mt-2 flex flex-wrap gap-2">
                                {(values.intendedUses || []).length ? (
                                  (values.intendedUses || []).map((v) => (
                                    <span
                                      key={v}
                                      className="rounded-full border border-chem-surface-container-high bg-chem-surface-container-lowest px-3 py-1 text-xs font-semibold text-chem-on-surface"
                                    >
                                      {mapLabel(v, intendedUseOptions)}
                                    </span>
                                  ))
                                ) : (
                                  <span className="text-sm text-chem-on-surface-variant">—</span>
                                )}
                                {values.otherIntendedUse && (
                                  <span className="rounded-full border border-chem-surface-container-high bg-chem-surface-container-lowest px-3 py-1 text-xs font-semibold text-chem-on-surface">
                                    {values.otherIntendedUse}
                                  </span>
                                )}
                              </div>
                            </div>

                            <div>
                              <div className="text-[11px] font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">Lieux</div>
                              <div className="mt-2 flex flex-wrap gap-2">
                                {(values.usageLocations || []).length ? (
                                  (values.usageLocations || []).map((v) => (
                                    <span
                                      key={v}
                                      className="rounded-full border border-chem-surface-container-high bg-chem-surface-container-lowest px-3 py-1 text-xs font-semibold text-chem-on-surface"
                                    >
                                      {mapLabel(v, usageLocationOptions)}
                                    </span>
                                  ))
                                ) : (
                                  <span className="text-sm text-chem-on-surface-variant">—</span>
                                )}
                                {values.otherLocation && (
                                  <span className="rounded-full border border-chem-surface-container-high bg-chem-surface-container-lowest px-3 py-1 text-xs font-semibold text-chem-on-surface">
                                    {values.otherLocation}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                          <div className="rounded-2xl bg-chem-surface-container-low p-4">
                            <div className="text-[11px] font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">Qté / manipulation</div>
                            <div className="mt-1 text-sm font-semibold text-chem-on-surface">
                              {values.quantityPerManipulation ?? '—'} {values.quantityUnit}
                            </div>
                          </div>
                          <div className="rounded-2xl bg-chem-surface-container-low p-4">
                            <div className="text-[11px] font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">Fréquence</div>
                            <div className="mt-1 text-sm font-semibold text-chem-on-surface">
                              {values.manipulationFrequency ?? '—'} {values.manipulationFrequencyUnit}
                            </div>
                          </div>
                          <div className="rounded-2xl bg-chem-surface-container-low p-4">
                            <div className="text-[11px] font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">Qté annuelle</div>
                            <div className="mt-1 text-sm font-semibold text-chem-on-surface">
                              {values.annualQuantity ?? '—'} {values.quantityUnit}
                            </div>
                          </div>
                          <div className="rounded-2xl bg-chem-surface-container-low p-4">
                            <div className="text-[11px] font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">Forme</div>
                            <div className="mt-1 text-sm font-semibold text-chem-on-surface">
                              {values.physicalForm === 'LIQUID'
                                ? 'Liquide'
                                : values.physicalForm === 'POWDER'
                                  ? 'Poudre'
                                  : values.physicalForm === 'SOLID'
                                    ? 'Solide (non pulvérulent)'
                                    : values.physicalForm === 'GAS'
                                      ? 'Gaz'
                                      : values.physicalForm === 'OTHER'
                                        ? 'Autre'
                                        : values.physicalForm || '—'}
                              {values.physicalForm === 'OTHER' && values.physicalFormOther ? ` • ${values.physicalFormOther}` : ''}
                              {values.physicalForm === 'POWDER' && typeof values.isFinePowder !== 'undefined'
                                ? values.isFinePowder === true
                                  ? ' • Oui'
                                  : values.isFinePowder === false
                                    ? ' • Non'
                                    : ' • Non applicable'
                                : ''}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="rounded-2xl bg-chem-surface-container-lowest p-6 shadow-[0px_12px_30px_rgba(13,30,37,0.04)]">
                        <div className="mb-5 flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-chem-surface-container-low">
                            <Building2 className="h-4 w-4 text-chem-primary-container" />
                          </div>
                          <div className="text-sm font-headline font-bold text-chem-on-surface">Sourcing</div>
                        </div>

                        <div className="space-y-3">
                          <div>
                            <div className="text-[11px] font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">Fournisseurs</div>
                            <div className="mt-1 text-sm text-chem-on-surface">{values.suppliers || '—'}</div>
                          </div>
                          <div className="rounded-2xl bg-chem-surface-container-low p-4">
                            <div className="text-[11px] font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">Référence catalogue</div>
                            <div className="mt-1 text-sm font-semibold text-chem-on-surface">{values.supplierCatalogReference || '—'}</div>
                          </div>
                          <div className="rounded-2xl bg-chem-surface-container-low p-4">
                            <div className="text-[11px] font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">Code interne</div>
                            <div className="mt-1 text-sm font-semibold text-chem-on-surface">{values.internalProductCode || '—'}</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Analyse de risque */}
                    <div className="grid gap-6 lg:grid-cols-3">
                      <div className="rounded-2xl bg-chem-surface-container-lowest p-6 shadow-[0px_12px_30px_rgba(13,30,37,0.04)] lg:col-span-2">
                        <div className="mb-5 flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-chem-surface-container-low">
                            <FileSearch className="h-4 w-4 text-chem-primary-container" />
                          </div>
                          <div className="text-sm font-headline font-bold text-chem-on-surface">Analyse de risque</div>
                        </div>

                        <div>
                          <div className="text-[11px] font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">Description du procédé</div>
                          <div className="mt-2 rounded-2xl bg-chem-surface-container-low p-4 text-sm text-chem-on-surface">
                            {values.processDescription || '—'}
                          </div>
                        </div>

                        <div className="mt-5 grid gap-4 sm:grid-cols-2">
                          <div className="rounded-2xl bg-chem-surface-container-low p-4">
                            <div className="text-[11px] font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">EPC</div>
                            <div className="mt-2 flex flex-wrap gap-2">
                              {(values.collectiveProtections || []).length ? (
                                (values.collectiveProtections || []).map((v) => (
                                  <span key={v} className="rounded-full bg-chem-surface-container-lowest px-3 py-1 text-xs font-semibold text-chem-on-surface">
                                    {mapLabel(v, collectiveProtectionOptions)}
                                  </span>
                                ))
                              ) : (
                                <span className="text-sm text-chem-on-surface-variant">—</span>
                              )}
                              {values.otherCollectiveProtection && (
                                <span className="rounded-full bg-chem-surface-container-lowest px-3 py-1 text-xs font-semibold text-chem-on-surface">
                                  {values.otherCollectiveProtection}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="rounded-2xl bg-chem-surface-container-low p-4">
                            <div className="text-[11px] font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">EPI</div>
                            <div className="mt-1 text-sm text-chem-on-surface">
                              <span className="font-semibold">Gants:</span> {values.glovesType || '—'}
                            </div>
                            <div className="mt-1 text-sm text-chem-on-surface">
                              <span className="font-semibold">Blouse:</span> {values.labCoatType || '—'}
                            </div>
                            <div className="mt-1 text-sm text-chem-on-surface">
                              <span className="font-semibold">Lunettes:</span> {values.safetyGlasses ? 'Oui' : 'Non'}
                            </div>
                            <div className="mt-1 text-sm text-chem-on-surface">
                              <span className="font-semibold">Visière:</span> {values.faceMask ? 'Oui' : 'Non'}
                            </div>
                            <div className="mt-1 text-sm text-chem-on-surface">
                              <span className="font-semibold">Respiratoire:</span> {values.respiratoryProtection || '—'}
                            </div>
                            <div className="mt-1 text-sm text-chem-on-surface">
                              <span className="font-semibold">Autres:</span> {values.otherPPE || '—'}
                            </div>
                          </div>
                        </div>

                        <div className="mt-5 grid gap-4 sm:grid-cols-2">
                          <div className="rounded-2xl bg-chem-surface-container-low p-4">
                            <div className="text-[11px] font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">Mesures organisationnelles</div>
                            <div className="mt-2 text-sm text-chem-on-surface">{values.organizationalMeasures || '—'}</div>
                          </div>
                          <div className="rounded-2xl bg-chem-surface-container-low p-4">
                            <div className="text-[11px] font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">Substitution</div>
                            <div className="mt-2 text-sm text-chem-on-surface">{values.substitutionOptions || '—'}</div>
                          </div>
                        </div>
                      </div>

                      <div className="rounded-2xl bg-chem-surface-container-lowest p-6 shadow-[0px_12px_30px_rgba(13,30,37,0.04)]">
                        <div className="mb-5 flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-chem-surface-container-low">
                            <Package className="h-4 w-4 text-chem-primary-container" />
                          </div>
                          <div className="text-sm font-headline font-bold text-chem-on-surface">Stockage & Déchets</div>
                        </div>

                        <div className="space-y-3">
                          <div className="rounded-2xl bg-chem-surface-container-low p-4">
                            <div className="text-[11px] font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">Lien / réf. FDS</div>
                            <div className="mt-1 text-sm font-semibold text-chem-on-surface break-words">{values.sdsDocumentRef || '—'}</div>
                          </div>

                          <div className="rounded-2xl bg-chem-surface-container-low p-4">
                            <div className="text-[11px] font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">SECTION 5 — Stockage (produit fermé)</div>
                            <div className="mt-1 text-sm text-chem-on-surface">
                              {(values.storageClosedTemperatures || []).length
                                ? (values.storageClosedTemperatures || [])
                                    .map((v) => (v === 'OTHER' && values.storageClosedTemperatureOther ? `Autre : ${values.storageClosedTemperatureOther}` : mapLabel(v, storageTemperatureOptions as any)))
                                    .join(', ')
                                : '—'}
                            </div>
                            <div className="mt-2 text-xs text-chem-on-surface-variant">
                              {(
                                [
                                  values.storageClosedChemicalCabinet ? 'Armoire chimique' : null,
                                  values.storageClosedRetentionTray ? 'Bac de rétention' : null,
                                  values.storageClosedDoublePackaging ? 'Double emballage' : null,
                                ].filter(Boolean) as string[]
                              ).join(' • ') || '—'}
                            </div>
                          </div>

                          <div className="rounded-2xl bg-chem-surface-container-low p-4">
                            <div className="text-[11px] font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">SECTION 5 — Stockage (produit ouvert)</div>
                            <div className="mt-1 text-sm text-chem-on-surface">
                              {(values.storageOpenTemperatures || []).length
                                ? (values.storageOpenTemperatures || [])
                                    .map((v) => (v === 'OTHER' && values.storageOpenTemperatureOther ? `Autre : ${values.storageOpenTemperatureOther}` : mapLabel(v, storageTemperatureOptions as any)))
                                    .join(', ')
                                : '—'}
                            </div>
                            <div className="mt-2 text-xs text-chem-on-surface-variant">
                              {(
                                [
                                  values.storageOpenChemicalCabinet ? 'Armoire chimique' : null,
                                  values.storageOpenRetentionTray ? 'Bac de rétention' : null,
                                  values.storageOpenDoublePackaging ? 'Double emballage' : null,
                                  values.storageOpenParafilmCap ? 'Parafilmer le bouchon' : null,
                                ].filter(Boolean) as string[]
                              ).join(' • ') || '—'}
                            </div>
                          </div>

                          <div className="rounded-2xl bg-chem-surface-container-low p-4">
                            <div className="text-[11px] font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">Incompatibilités</div>
                            <div className="mt-1 text-sm text-chem-on-surface">{values.incompatibleProducts || '—'}</div>
                          </div>
                          <div className="rounded-2xl bg-chem-surface-container-low p-4">
                            <div className="text-[11px] font-label font-bold uppercase tracking-widest text-chem-on-surface-variant">Type de déchet</div>
                            <div className="mt-1 text-sm text-chem-on-surface">{values.wasteType || '—'}</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Guide / bandeau final */}
                    <div className="rounded-2xl bg-chem-tertiary-container p-6 text-white shadow-[0px_16px_32px_rgba(0,55,49,0.25)]">
                      <div className="flex items-start gap-4">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/10">
                          <CheckCircle2 className="h-5 w-5 text-white" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-headline font-extrabold">Dernière vérification terminée</div>
                          <div className="mt-1 text-sm text-white/80">
                            Assurez-vous que toutes les informations fournies correspondent aux données officielles de votre laboratoire.
                            Les demandes incomplètes peuvent retarder le processus de référencement.
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Error */}
          {serverError && (
            <div className="mt-6 flex items-center gap-3 rounded-xl border-2 border-chem-error/30 bg-chem-error-container p-4 text-chem-error">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}
        </form>
      </div>

      </main>

      {/* Bottom NavBar */}
      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-between items-center px-10 py-6 bg-white/80 backdrop-blur-md shadow-[0px_-10px_30px_rgba(13,30,37,0.04)] rounded-t-3xl border-t border-chem-surface-container-low/20">
        <button
          type="button"
          onClick={goPrev}
          disabled={step === 0}
          className="flex items-center gap-3 text-chem-on-surface bg-chem-surface-container-low rounded-full px-8 py-3 hover:scale-105 transition-transform duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="h-5 w-5" />
          <span className="font-semibold text-sm uppercase tracking-wider">Précédent</span>
        </button>

        {step < stepCount - 1 ? (
          <button
            type="button"
            onClick={goNext}
            className="flex items-center gap-3 text-white rounded-full px-10 py-3 shadow-lg hover:scale-105 transition-transform duration-300 active:scale-95"
            style={{ background: 'linear-gradient(135deg, #000666 0%, #1a237e 100%)' }}
          >
            <span className="font-semibold text-sm uppercase tracking-wider">Suivant</span>
            <ChevronRight className="h-5 w-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => void finalSubmit()}
            disabled={isSubmitting}
            className="flex items-center gap-3 text-white rounded-full px-10 py-3 shadow-lg hover:scale-105 transition-transform duration-300 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
            style={{ background: 'linear-gradient(135deg, #000666 0%, #1a237e 100%)' }}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                <span className="font-semibold text-sm uppercase tracking-wider">Envoi...</span>
              </>
            ) : (
              <>
                <span className="font-semibold text-sm uppercase tracking-wider">Confirmer & Envoyer</span>
                <Send className="h-5 w-5" />
              </>
            )}
          </button>
        )}
      </nav>
    </div>
  );
}
