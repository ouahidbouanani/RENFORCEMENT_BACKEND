import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, getStoredToken, setAuthToken } from '../api/client';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Download,
  User,
  FlaskConical,
  Target,
  ShieldAlert,
  FileSearch,
  Package,
  ClipboardCheck,
  ShoppingCart,
  Calendar,
  Building2,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  Loader2,
  FileText,
  MapPin,
  Beaker,
  Wind,
  Hand,
  Eye,
  Save,
  ChevronDown,
} from 'lucide-react';
import { getClpPictogram } from '../lib/ghs';

type ChemicalProductRequest = {
  id: number;
  createdAt: string;
  requesterName: string;
  department: string;
  projectName: string;
  desiredAvailabilityDate: string;
  urgency: 'NORMAL' | 'URGENT';
  urgencyJustification: string | null;
  commercialName: string;
  chemicalName: string;
  synonyms: string | null;
  casNumber: string | null;
  ceNumber: string | null;
  suppliers: string | null;
  supplierCatalogReference: string | null;
  internalProductCode: string | null;
  needJustification: string;
  intendedUses: string[];
  otherIntendedUse: string | null;
  usageLocations: string[];
  otherLocation: string | null;
  quantityPerManipulation: number;
  manipulationFrequency: number;
  manipulationFrequencyUnit: string | null;
  annualQuantity: number;
  quantityUnit: string | null;
  physicalForm: 'LIQUID' | 'POWDER' | 'SOLID' | 'GAS' | 'OTHER';
  isFinePowder: boolean | null;
  sdsProvided: boolean;
  sdsDocumentRef: string | null;
  clpHazards: string[];
  hazardStatements: string | null;
  isCMR: 'YES' | 'NO' | 'UNKNOWN';
  cmrDetails: string | null;
  exposureRoutes: string[];
  storageConditions: string;
  incompatibleProducts: string | null;
  wasteType: string | null;
  storageClosedTemperatures: string[] | null;
  storageClosedTemperatureOther: string | null;
  storageClosedChemicalCabinet: boolean;
  storageClosedRetentionTray: boolean;
  storageClosedDoublePackaging: boolean;
  storageOpenTemperatures: string[] | null;
  storageOpenTemperatureOther: string | null;
  storageOpenChemicalCabinet: boolean;
  storageOpenRetentionTray: boolean;
  storageOpenDoublePackaging: boolean;
  storageOpenParafilmCap: boolean;
  processDescription: string;
  collectiveProtections: string[];
  otherCollectiveProtection: string | null;
  glovesType: string;
  labCoatType: string;
  safetyGlasses: boolean;
  respiratoryProtection: string | null;
  faceMask: boolean;
  otherPPE: string | null;
  organizationalMeasures: string | null;
  substitutionOptions: string | null;
  ehsReviewerName: string | null;
  sdsCompliant: boolean | null;
  intrinsicRisk: 'LOW' | 'MODERATE' | 'HIGH' | 'VERY_HIGH' | null;
  usageRisk: 'LOW' | 'MODERATE' | 'HIGH' | null;
  ehsComments: string | null;
  ehsDecision: 'APPROVED' | 'APPROVED_WITH_CONDITIONS' | 'PENDING' | 'REJECTED' | null;
  rejectionJustification: string | null;
  ehsDecisionDate: string | null;
  ehsSignature: string | null;
  purchasingDecision: 'REFERENCED' | 'NOT_REFERENCED' | null;
  internalCode: string | null;
  purchasingJustification: string | null;
  referencingDate: string | null;
  purchasingSignature: string | null;
};

type AdminFormState = {
  ehsReviewerName: string;
  sdsCompliant: '' | 'true' | 'false';
  intrinsicRisk: '' | 'LOW' | 'MODERATE' | 'HIGH' | 'VERY_HIGH';
  usageRisk: '' | 'LOW' | 'MODERATE' | 'HIGH';
  ehsComments: string;
  ehsDecision: '' | 'APPROVED' | 'APPROVED_WITH_CONDITIONS' | 'PENDING' | 'REJECTED';
  rejectionJustification: string;
  ehsDecisionDate: string;
  ehsSignature: string;
  purchasingDecision: '' | 'REFERENCED' | 'NOT_REFERENCED';
  internalCode: string;
  purchasingJustification: string;
  referencingDate: string;
  purchasingSignature: string;
};

function downloadBlob(data: Blob, filename: string) {
  const url = window.URL.createObjectURL(data);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}

const formatDateInput = (value: string | null) => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
};

const boolLabel = (val: boolean | null) => {
  if (val === null || typeof val === 'undefined') return 'N/A';
  return val ? 'Oui' : 'Non';
};

const labelMaps = {
  urgency: { NORMAL: 'Normale', URGENT: 'Urgente' },
  physicalForm: { LIQUID: 'Liquide', POWDER: 'Poudre', SOLID: 'Solide', GAS: 'Gaz', OTHER: 'Autre' },
  cmr: { YES: 'Oui', NO: 'Non', UNKNOWN: 'Inconnu' },
  intendedUse: {
    SYNTHESIS_REAGENT: 'Réactif de synthèse',
    SOLVENT: 'Solvant',
    REFERENCE_MATERIAL: 'Matériau de référence',
    STANDARD: 'Étalon',
    CLEANING_AGENT: 'Nettoyant',
    OTHER: 'Autre',
  },
  location: {
    RND_BERSOL: 'R&D Bersol',
    PRECULTURE_BERSOL: 'Préculture Bersol',
    ANALYTICAL_BERSOL: 'Analytique Bersol',
    PROCESS_DEV_BERSOL: 'Process dév. Bersol',
    ROOBLES: 'Roobles',
    ROOBLES_BIS: 'Roobles bis',
    FROG_CAVE: 'Frog cave',
    LAVERIE_BERSOL: 'Laverie Bersol',
    ANALYTICAL_STADIUM: 'Analytique Stadium',
    BIOPHYSICS_STADIUM: 'Biophysique Stadium',
    IMAGING_STADIUM: 'Imagerie Stadium',
    LAVERIE_STADIUM: 'Laverie Stadium',
    RND_MONT_BLANC: 'R&D Mont Blanc',
    RND_MONT_FUJI: 'R&D Mont Fuji',
    GAVARNIE: 'Gavarnie',
    DENALI: 'Denali',
    PHYSICS_WORKSHOP: 'Atelier Physique',
    ETCHING_WORKSHOP: 'Atelier Etching',
    CHIP_ASSEMBLY: 'Montage puces',
    OTHER: 'Autre',
  },
  clp: {
    FLAMMABLE: 'Inflammable',
    OXIDIZING: 'Comburant',
    PRESSURIZED_GAS: 'Gaz sous pression',
    CORROSIVE: 'Corrosif',
    TOXIC: 'Toxique',
    IRRITANT: 'Irritant',
    SENSITIZER: 'Sensibilisant',
    HEALTH_HAZARD: 'Danger santé',
    ENVIRONMENTAL: 'Environnement',
    EXPLOSIVE: 'Explosif',
  },
  exposure: { INHALATION: 'Inhalation', SKIN: 'Peau', EYE: 'Yeux', INGESTION: 'Ingestion' },
  storageTemp: { MINUS_80: '-80°C', MINUS_20: '-20°C', RT: 'RT', TEMP_4_8: '4-8°C', OTHER: 'Autre' },
  collective: {
    FUME_HOOD: 'Sorbonne',
    CHEMICAL_HOOD_D: 'Hotte D',
    CHEMICAL_HOOD_F: 'Hotte F',
    BIOSAFETY_CABINET: 'PSM',
    GLOVE_BOX: 'Boîte à gants',
    LOCAL_EXTRACTION: 'Extraction locale',
    GENERAL_VENTILATION: 'Ventilation générale',
    OTHER: 'Autre',
  },
};

const mapValue = (value: string, map?: Record<string, string>) => map?.[value] ?? value;
const listValue = (values: string[], map?: Record<string, string>) =>
  values?.length ? values.map((v) => mapValue(v, map)).join(', ') : '—';

const storageTempsValue = (temps: string[] | null | undefined, other: string | null) => {
  const arr = Array.isArray(temps) ? temps : [];
  if (!arr.length) return '—';
  const base = arr.filter((v) => v !== 'OTHER').map((v) => mapValue(v, labelMaps.storageTemp));
  if (arr.includes('OTHER')) {
    base.push(other?.trim() ? `Autre : ${other.trim()}` : 'Autre');
  }
  return base.join(', ') || '—';
};

const storageMeasuresValue = (measures: Array<{ label: string; value: boolean }>) => {
  const items = measures.filter((m) => m.value).map((m) => m.label);
  return items.length ? items.join(', ') : '—';
};

// ────────────────────────────────────────────────────────────────────────────────
// Components
// ────────────────────────────────────────────────────────────────────────────────

function SectionCard({
  icon: Icon,
  title,
  color,
  children,
  defaultOpen = true,
}: {
  icon: React.ElementType;
  title: string;
  color: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  void color;

  return (
    <div className="overflow-hidden rounded-2xl border border-chem-surface-container-high bg-chem-surface-container-lowest shadow-sm">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-3 border-b border-chem-surface-container-high bg-chem-surface-container-low px-5 py-3 text-left transition-colors hover:bg-chem-surface-container"
      >
        <div className="flex items-center gap-3">
          <Icon className="h-5 w-5 text-chem-on-surface-variant" />
          <h2 className="text-sm font-bold text-chem-on-surface">{title}</h2>
        </div>
        <ChevronDown className={`h-4 w-4 text-chem-on-surface-variant transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="p-5">{children}</div>}
    </div>
  );
}

function GroupBlock({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-chem-surface-container-high bg-chem-surface-container-lowest shadow-sm">
      <div className="flex items-center gap-2 border-b border-chem-surface-container-high bg-chem-surface-container-low px-5 py-3">
        <Icon className="h-4 w-4 text-chem-on-surface-variant" />
        <div className="text-sm font-bold text-chem-on-surface">{title}</div>
      </div>
      <div className="space-y-7 p-6">{children}</div>
    </div>
  );
}

function InfoField({ label, value, fullWidth }: { label: string; value: React.ReactNode; fullWidth?: boolean }) {
  return (
    <div className={fullWidth ? 'col-span-full' : ''}>
      <div className="text-[11px] font-semibold text-chem-on-surface-variant mb-1">{label}</div>
      <div className="text-sm text-chem-on-surface">{value || '—'}</div>
    </div>
  );
}

function Badge({ children, variant }: { children: React.ReactNode; variant: 'success' | 'warning' | 'danger' | 'info' | 'neutral' }) {
  const variants = {
    success: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    warning: 'bg-amber-100 text-amber-700 border-amber-200',
    danger: 'bg-red-100 text-red-700 border-red-200',
    info: 'bg-blue-100 text-blue-700 border-blue-200',
    neutral: 'bg-chem-surface-container text-chem-on-surface border-chem-outline/20',
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold ${variants[variant]}`}>
      {children}
    </span>
  );
}

function AdminField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-chem-on-surface-variant mb-1.5">{label}</label>
      {children}
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────────────
// Main Component
// ────────────────────────────────────────────────────────────────────────────────

export default function SubmissionDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState<ChemicalProductRequest | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [view, setView] = useState<'form' | 'decision'>('form');
  const [adminForm, setAdminForm] = useState<AdminFormState>({
    ehsReviewerName: '',
    sdsCompliant: '',
    intrinsicRisk: '',
    usageRisk: '',
    ehsComments: '',
    ehsDecision: '',
    rejectionJustification: '',
    ehsDecisionDate: '',
    ehsSignature: '',
    purchasingDecision: '',
    internalCode: '',
    purchasingJustification: '',
    referencingDate: '',
    purchasingSignature: '',
  });

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      navigate('/admin/login');
      return;
    }
    setAuthToken(token);

    async function load() {
      setError(null);
      setSaveSuccess(null);
      try {
        const res = await api.get(`/admin/submissions/${id}`);
        setItem(res.data);
      } catch (e: any) {
        setError(e?.response?.data?.message || 'Erreur');
        if (e?.response?.status === 401) navigate('/admin/login');
      }
    }

    void load();
  }, [id, navigate]);

  useEffect(() => {
    if (!item) return;
    setAdminForm({
      ehsReviewerName: item.ehsReviewerName ?? '',
      sdsCompliant: item.sdsCompliant === null ? '' : item.sdsCompliant ? 'true' : 'false',
      intrinsicRisk: item.intrinsicRisk ?? '',
      usageRisk: item.usageRisk ?? '',
      ehsComments: item.ehsComments ?? '',
      ehsDecision: item.ehsDecision ?? '',
      rejectionJustification: item.rejectionJustification ?? '',
      ehsDecisionDate: formatDateInput(item.ehsDecisionDate),
      ehsSignature: item.ehsSignature ?? '',
      purchasingDecision: item.purchasingDecision ?? '',
      internalCode: item.internalCode ?? '',
      purchasingJustification: item.purchasingJustification ?? '',
      referencingDate: formatDateInput(item.referencingDate),
      purchasingSignature: item.purchasingSignature ?? '',
    });
  }, [item]);

  async function downloadPdf() {
    if (!id) return;
    setBusy(true);
    setError(null);
    try {
      const res = await api.get(`/admin/submissions/${id}/pdf`, { responseType: 'blob' });
      downloadBlob(res.data, `demande-${id}.pdf`);
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Erreur PDF');
      if (e?.response?.status === 401) navigate('/admin/login');
    } finally {
      setBusy(false);
    }
  }

  async function saveAdminSections() {
    if (!id) return;
    setSaving(true);
    setError(null);
    setSaveSuccess(null);
    try {
      const payload = {
        ehsReviewerName: adminForm.ehsReviewerName || undefined,
        sdsCompliant: adminForm.sdsCompliant === '' ? null : adminForm.sdsCompliant === 'true',
        intrinsicRisk: adminForm.intrinsicRisk || undefined,
        usageRisk: adminForm.usageRisk || undefined,
        ehsComments: adminForm.ehsComments || undefined,
        ehsDecision: adminForm.ehsDecision || undefined,
        rejectionJustification: adminForm.rejectionJustification || undefined,
        ehsDecisionDate: adminForm.ehsDecisionDate || undefined,
        ehsSignature: adminForm.ehsSignature || undefined,
        purchasingDecision: adminForm.purchasingDecision || undefined,
        internalCode: adminForm.internalCode || undefined,
        purchasingJustification: adminForm.purchasingJustification || undefined,
        referencingDate: adminForm.referencingDate || undefined,
        purchasingSignature: adminForm.purchasingSignature || undefined,
      };
      const res = await api.patch(`/admin/submissions/${id}`, payload);
      setItem(res.data);
      setSaveSuccess('Modifications enregistrées.');
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Erreur');
      if (e?.response?.status === 401) navigate('/admin/login');
    } finally {
      setSaving(false);
    }
  }

  const createdLabel = useMemo(() => (item ? new Date(item.createdAt).toLocaleString('fr-FR') : ''), [item]);

  const inputCls =
    'w-full rounded-xl border border-chem-outline/20 bg-chem-surface-container-lowest px-3 py-2.5 text-sm text-chem-on-surface transition-all focus:ring-2 focus:ring-chem-primary-container focus:border-transparent outline-none';

  if (error && !item) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen bg-chem-surface font-body p-6">
        <div className="mx-auto w-full lg:w-4/5">
          <div className="rounded-2xl border-2 border-red-200 bg-red-50 p-6 text-center">
            <XCircle className="mx-auto h-12 w-12 text-chem-error" />
            <p className="mt-3 text-chem-error font-medium">{error}</p>
            <button
              onClick={() => navigate('/admin/submissions')}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-chem-error px-4 py-2 text-sm font-semibold text-white hover:brightness-110"
            >
              <ArrowLeft className="h-4 w-4" />
              Retour
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  if (!item) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-screen bg-chem-surface font-body flex items-center justify-center"
      >
        <div className="text-center">
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-chem-primary-container" />
          <p className="mt-4 text-chem-on-surface-variant font-medium">Chargement...</p>
        </div>
      </motion.div>
    );
  }

  const getEhsStatusBadge = () => {
    switch (item.ehsDecision) {
      case 'APPROVED':
        return <Badge variant="success"><CheckCircle2 className="h-3 w-3" /> Validé</Badge>;
      case 'APPROVED_WITH_CONDITIONS':
        return <Badge variant="warning"><AlertTriangle className="h-3 w-3" /> Validé avec conditions</Badge>;
      case 'PENDING':
        return <Badge variant="info"><Clock className="h-3 w-3" /> En attente</Badge>;
      case 'REJECTED':
        return <Badge variant="danger"><XCircle className="h-3 w-3" /> Refusé</Badge>;
      default:
        return <Badge variant="neutral">Non évalué</Badge>;
    }
  };

  const getPurchasingStatusBadge = () => {
    switch (item.purchasingDecision) {
      case 'REFERENCED':
        return <Badge variant="success">Achat: référencé</Badge>;
      case 'NOT_REFERENCED':
        return <Badge variant="neutral">Achat: non référencé</Badge>;
      default:
        return <Badge variant="neutral">Achat: non évalué</Badge>;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="min-h-screen bg-chem-surface font-body text-chem-on-surface"
    >
      {/* Header */}
      <div className="px-6 pt-6">
        <div className="mx-auto w-full lg:w-4/5">
          <div className="rounded-2xl border border-chem-surface-container-high bg-chem-surface-container-lowest p-5 shadow-sm">
            <button
              onClick={() => navigate('/admin/submissions')}
              className="mb-4 inline-flex items-center gap-2 rounded-xl border border-chem-outline/20 bg-chem-surface-container-low px-3 py-1.5 text-sm font-semibold text-chem-on-surface hover:bg-chem-surface-container transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Retour au tableau de bord
            </button>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-3">
                  <h1 className="font-headline text-2xl font-extrabold tracking-tight text-chem-on-surface">Demande #{String(item.id).padStart(3, '0')}</h1>
                  {getEhsStatusBadge()}
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-chem-on-surface-variant">
                  <span className="flex items-center gap-1.5">
                    <User className="h-4 w-4 text-chem-outline" />
                    {item.requesterName}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Building2 className="h-4 w-4 text-chem-outline" />
                    {item.department}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-chem-outline" />
                    {createdLabel}
                  </span>
                </div>
              </div>

              <button
                onClick={downloadPdf}
                disabled={busy}
                className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed transition-all"
                style={{ background: 'linear-gradient(135deg, #000666 0%, #1a237e 100%)' }}
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                {busy ? 'Génération…' : 'Télécharger PDF'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto w-full lg:w-4/5 px-6 py-8">
        {error && (
          <div className="mb-6 rounded-2xl border border-chem-error/20 bg-chem-error-container p-4 flex items-center gap-3 text-chem-error">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-8">
          {/* Tab selector */}
          <div className="rounded-2xl border border-chem-surface-container-high bg-chem-surface-container-lowest p-4 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="inline-flex w-full sm:w-auto rounded-xl border border-chem-outline/20 bg-chem-surface-container-low p-1">
                <button
                  type="button"
                  onClick={() => setView('form')}
                  className={
                    view === 'form'
                      ? 'flex-1 sm:flex-none rounded-lg px-4 py-2 text-sm font-semibold text-white'
                      : 'flex-1 sm:flex-none rounded-lg px-4 py-2 text-sm font-semibold text-chem-on-surface-variant hover:bg-chem-surface-container'
                  }
                  style={view === 'form' ? { background: 'linear-gradient(135deg, #000666 0%, #1a237e 100%)' } : undefined}
                >
                  Infos du formulaire
                </button>
                <button
                  type="button"
                  onClick={() => setView('decision')}
                  className={
                    view === 'decision'
                      ? 'flex-1 sm:flex-none rounded-lg px-4 py-2 text-sm font-semibold text-white'
                      : 'flex-1 sm:flex-none rounded-lg px-4 py-2 text-sm font-semibold text-chem-on-surface-variant hover:bg-chem-surface-container'
                  }
                  style={view === 'decision' ? { background: 'linear-gradient(135deg, #000666 0%, #1a237e 100%)' } : undefined}
                >
                  Donner une décision
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {getEhsStatusBadge()}
                {getPurchasingStatusBadge()}
              </div>
            </div>
            <div className="mt-2 text-xs text-chem-on-surface-variant">
              {view === 'form'
                ? 'Étape 1 — Consulte les informations soumises.'
                : 'Étape 2 — Renseigne la décision et enregistre.'}
            </div>
          </div>

          {/* Risk Summary Banner */}
          <div className="rounded-2xl border border-chem-surface-container-high bg-chem-surface-container-lowest p-5 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-chem-on-surface-variant mb-4">Résumé rapide</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              <div className="rounded-xl bg-chem-surface-container-low p-3 text-center">
                <div className="text-[11px] font-semibold text-chem-on-surface-variant mb-1">Urgence</div>
                <div className={`text-sm font-bold ${item.urgency === 'URGENT' ? 'text-chem-error' : 'text-chem-on-surface'}`}>
                  {item.urgency === 'URGENT' ? 'URGENTE' : 'Normale'}
                </div>
              </div>
              <div className="rounded-xl bg-chem-surface-container-low p-3 text-center">
                <div className="text-[11px] font-semibold text-chem-on-surface-variant mb-1">CMR</div>
                <div className={`text-sm font-bold ${item.isCMR === 'YES' ? 'text-chem-error' : item.isCMR === 'UNKNOWN' ? 'text-amber-600' : 'text-chem-on-surface'}`}>
                  {item.isCMR === 'YES' ? 'OUI' : item.isCMR === 'NO' ? 'Non' : 'Inconnu'}
                </div>
              </div>
              <div className="rounded-xl bg-chem-surface-container-low p-3 text-center">
                <div className="text-[11px] font-semibold text-chem-on-surface-variant mb-1">FDS</div>
                <div className={`text-sm font-bold ${item.sdsProvided ? 'text-emerald-600' : 'text-chem-error'}`}>
                  {item.sdsProvided ? 'Jointe' : 'Manquante'}
                </div>
              </div>
              <div className="rounded-xl bg-chem-surface-container-low p-3 text-center">
                <div className="text-[11px] font-semibold text-chem-on-surface-variant mb-1">Dangers CLP</div>
                <div className={`text-sm font-bold ${(item.clpHazards?.length || 0) > 0 ? 'text-amber-600' : 'text-chem-on-surface'}`}>
                  {item.clpHazards?.length || 0} picto{(item.clpHazards?.length || 0) > 1 ? 's' : ''}
                </div>
              </div>
              <div className="rounded-xl bg-chem-surface-container-low p-3 text-center">
                <div className="text-[11px] font-semibold text-chem-on-surface-variant mb-1">Qté annuelle</div>
                <div className="text-sm font-bold text-chem-on-surface">
                  {item.annualQuantity} {item.quantityUnit}
                </div>
              </div>
              <div className="rounded-xl bg-chem-surface-container-low p-3 text-center">
                <div className="text-[11px] font-semibold text-chem-on-surface-variant mb-1">Risque</div>
                <div className={`text-sm font-bold ${
                  item.intrinsicRisk === 'VERY_HIGH' || item.intrinsicRisk === 'HIGH' ? 'text-chem-error'
                  : item.intrinsicRisk === 'MODERATE' ? 'text-amber-600'
                  : item.intrinsicRisk === 'LOW' ? 'text-emerald-600'
                  : 'text-chem-on-surface-variant'
                }`}>
                  {item.intrinsicRisk ? mapValue(item.intrinsicRisk, { LOW: 'Faible', MODERATE: 'Modéré', HIGH: 'Élevé', VERY_HIGH: 'Très élevé' }) : 'Non évalué'}
                </div>
              </div>
            </div>
          </div>

          {/* Formulaire */}
          {view === 'form' && (
            <GroupBlock icon={FileText} title="Informations saisies dans le formulaire">

            {/* Section 1 - Informations générales */}
            <SectionCard icon={User} title="Informations générales" color="blue">
              <div className="grid grid-cols-2 gap-4">
                <InfoField label="Demandeur" value={item.requesterName} />
                <InfoField label="Département" value={item.department} />
                <InfoField label="Projet" value={item.projectName} />
                <InfoField
                  label="Date souhaitée"
                  value={new Date(item.desiredAvailabilityDate).toLocaleDateString('fr-FR')}
                />
                <InfoField
                  label="Urgence"
                  value={
                    item.urgency === 'URGENT' ? (
                      <Badge variant="danger">URGENTE</Badge>
                    ) : (
                      <Badge variant="success">Normale</Badge>
                    )
                  }
                />
                <InfoField label="Date soumission" value={createdLabel} />
                {item.urgencyJustification && (
                  <InfoField label="Justification urgence" value={item.urgencyJustification} fullWidth />
                )}
              </div>
            </SectionCard>

            {/* Section 2 - Identification produit */}
            <SectionCard icon={FlaskConical} title="Identification du produit" color="indigo">
              <div className="grid grid-cols-2 gap-4">
                <InfoField label="Nom commercial" value={item.commercialName} />
                <InfoField label="Nom chimique" value={item.chemicalName} />
                <InfoField label="CAS" value={item.casNumber} />
                <InfoField label="CE" value={item.ceNumber} />
                {item.synonyms && <InfoField label="Synonymes" value={item.synonyms} fullWidth />}
                <InfoField label="Fournisseurs" value={item.suppliers} fullWidth />
                <InfoField label="Réf. catalogue" value={item.supplierCatalogReference} />
                <InfoField label="Code interne" value={item.internalProductCode} />
              </div>
            </SectionCard>

            {/* Section 3 - Usage */}
            <SectionCard icon={Target} title="Justification et usage" color="violet">
              <div className="space-y-4">
                <InfoField label="Justification du besoin" value={item.needJustification} fullWidth />
                <InfoField label="Usages prévus" value={listValue(item.intendedUses, labelMaps.intendedUse)} fullWidth />
                {item.otherIntendedUse && <InfoField label="Autre usage" value={item.otherIntendedUse} fullWidth />}
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-chem-outline mt-0.5 shrink-0" />
                  <InfoField label="Lieux d'utilisation" value={listValue(item.usageLocations, labelMaps.location)} fullWidth />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-lg bg-chem-surface-container-low p-3 text-center">
                    <div className="text-lg font-bold text-chem-on-surface">{item.quantityPerManipulation}</div>
                    <div className="text-xs text-chem-on-surface-variant">{item.quantityUnit}/manip</div>
                  </div>
                  <div className="rounded-lg bg-chem-surface-container-low p-3 text-center">
                    <div className="text-lg font-bold text-chem-on-surface">{item.manipulationFrequency}</div>
                    <div className="text-xs text-chem-on-surface-variant">{item.manipulationFrequencyUnit}</div>
                  </div>
                  <div className="rounded-lg bg-chem-surface-container-low p-3 text-center">
                    <div className="text-lg font-bold text-chem-on-surface">{item.annualQuantity}</div>
                    <div className="text-xs text-chem-on-surface-variant">{item.quantityUnit}/an</div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <InfoField label="Forme physique" value={mapValue(item.physicalForm, labelMaps.physicalForm)} />
                  <InfoField label="Poudre fine" value={boolLabel(item.isFinePowder)} />
                </div>
              </div>
            </SectionCard>

            {/* Section 4 - Sécurité */}
            <SectionCard icon={ShieldAlert} title="Informations sécurité" color="red">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <InfoField
                    label="FDS jointe"
                    value={item.sdsProvided ? <Badge variant="success">Oui</Badge> : <Badge variant="danger">Non</Badge>}
                  />
                  <InfoField label="Réf. FDS" value={item.sdsDocumentRef} />
                </div>

                {/* CLP Pictogrammes */}
                {item.clpHazards && item.clpHazards.length > 0 && (
                  <div>
                    <div className="text-xs font-medium text-chem-on-surface-variant mb-2">Pictogrammes CLP</div>
                    <div className="flex flex-wrap gap-2">
                      {item.clpHazards.map((hazard) => {
                        const picto = getClpPictogram(hazard);
                        return picto ? (
                          <div
                            key={hazard}
                            className="flex flex-col items-center gap-1 rounded-lg border border-red-200 bg-red-50 p-2"
                          >
                            <img src={picto.src} alt={picto.alt} className="h-10 w-10" />
                            <span className="text-[10px] font-bold text-red-700">{picto.ghs}</span>
                          </div>
                        ) : null;
                      })}
                    </div>
                  </div>
                )}

                <InfoField label="Mentions de danger (H)" value={item.hazardStatements} fullWidth />

                <div className="grid grid-cols-2 gap-4">
                  <InfoField
                    label="Produit CMR"
                    value={
                      item.isCMR === 'YES' ? (
                        <Badge variant="danger">OUI</Badge>
                      ) : item.isCMR === 'NO' ? (
                        <Badge variant="success">NON</Badge>
                      ) : (
                        <Badge variant="neutral">Inconnu</Badge>
                      )
                    }
                  />
                  {item.cmrDetails && <InfoField label="Détails CMR" value={item.cmrDetails} />}
                </div>

                {/* Voies d'exposition */}
                <div>
                  <div className="text-xs font-medium text-chem-on-surface-variant mb-2">Voies d'exposition</div>
                  <div className="flex flex-wrap gap-2">
                    {item.exposureRoutes?.map((route) => {
                      const icons: Record<string, React.ElementType> = { INHALATION: Wind, SKIN: Hand, EYE: Eye, INGESTION: Beaker };
                      const Icon = icons[route] || Beaker;
                      return (
                        <span key={route} className="inline-flex items-center gap-1.5 rounded-full bg-chem-surface-container px-2.5 py-1 text-xs font-medium text-chem-on-surface">
                          <Icon className="h-3 w-3" />
                          {mapValue(route, labelMaps.exposure)}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <InfoField label="Conditions stockage" value={item.storageConditions} />
                  <InfoField label="Produits incompatibles" value={item.incompatibleProducts} />
                  <InfoField label="Type de déchet" value={item.wasteType} />
                </div>
              </div>
            </SectionCard>

            {/* Section 5 - Stockage */}
            <SectionCard icon={Package} title="Stockage" color="amber">
              <div className="space-y-4">
                <div className="rounded-2xl border border-chem-surface-container-high bg-chem-surface-container-low p-4">
                  <div className="text-xs font-semibold text-chem-on-surface-variant mb-2">5.1 — Produit fermé</div>
                  <div className="grid grid-cols-2 gap-4">
                    <InfoField
                      label="Température"
                      value={storageTempsValue(item.storageClosedTemperatures, item.storageClosedTemperatureOther)}
                    />
                    <InfoField
                      label="Conditions"
                      value={storageMeasuresValue([
                        { label: 'Armoire chimique', value: !!item.storageClosedChemicalCabinet },
                        { label: 'Bac de rétention', value: !!item.storageClosedRetentionTray },
                        { label: 'Double emballage', value: !!item.storageClosedDoublePackaging },
                      ])}
                    />
                  </div>
                </div>

                <div className="rounded-2xl border border-chem-surface-container-high bg-chem-surface-container-low p-4">
                  <div className="text-xs font-semibold text-chem-on-surface-variant mb-2">5.2 — Produit ouvert</div>
                  <div className="grid grid-cols-2 gap-4">
                    <InfoField
                      label="Température"
                      value={storageTempsValue(item.storageOpenTemperatures, item.storageOpenTemperatureOther)}
                    />
                    <InfoField
                      label="Conditions"
                      value={storageMeasuresValue([
                        { label: 'Armoire chimique', value: !!item.storageOpenChemicalCabinet },
                        { label: 'Bac de rétention', value: !!item.storageOpenRetentionTray },
                        { label: 'Double emballage', value: !!item.storageOpenDoublePackaging },
                        { label: 'Parafilmer le bouchon', value: !!item.storageOpenParafilmCap },
                      ])}
                    />
                  </div>

                  <div className="mt-4 rounded-xl border border-chem-surface-container-high bg-chem-surface-container-lowest p-3 text-xs text-chem-on-surface-variant">
                    Attention si le produit est aliquoté, penser à reporter le nom du produit ainsi que les informations de danger.
                  </div>
                </div>
              </div>
            </SectionCard>

            {/* Section 6 - Analyse de risque */}
            <SectionCard icon={FileSearch} title="Analyse de risque" color="amber">
              <div className="space-y-4">
                <InfoField label="Description du procédé" value={item.processDescription} fullWidth />
                <InfoField
                  label="Protections collectives"
                  value={listValue(item.collectiveProtections, labelMaps.collective)}
                  fullWidth
                />
                {item.otherCollectiveProtection && (
                  <InfoField label="Autre protection collective" value={item.otherCollectiveProtection} fullWidth />
                )}

                <div className="grid grid-cols-2 gap-4">
                  <InfoField label="Type de gants" value={item.glovesType} />
                  <InfoField label="Type de blouse" value={item.labCoatType} />
                  <InfoField
                    label="Lunettes sécurité"
                    value={item.safetyGlasses ? <Badge variant="success">Oui</Badge> : <Badge variant="neutral">Non</Badge>}
                  />
                  <InfoField label="Protection respiratoire" value={item.respiratoryProtection} />
                  <InfoField
                    label="Masque facial"
                    value={item.faceMask ? <Badge variant="success">Oui</Badge> : <Badge variant="neutral">Non</Badge>}
                  />
                  <InfoField label="Autre EPI" value={item.otherPPE} />
                </div>

                <InfoField label="Mesures organisationnelles" value={item.organizationalMeasures} fullWidth />
                <InfoField label="Options de substitution" value={item.substitutionOptions} fullWidth />
              </div>
            </SectionCard>
            </GroupBlock>
          )}

          {/* Admin */}
          {view === 'decision' && (
            <GroupBlock icon={ClipboardCheck} title="Informations saisies par l’admin">

            {/* Quick Action Status Buttons */}
            <div className="rounded-2xl border border-chem-surface-container-high bg-chem-surface-container-lowest p-6 shadow-sm">
              <h3 className="text-xs font-bold uppercase tracking-wider text-chem-on-surface-variant mb-4">Action rapide — Décision EHS</h3>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {([
                  { value: 'PENDING', label: 'En attente', icon: Clock, border: 'border-sky-300', bg: 'bg-sky-50', text: 'text-sky-700', activeBg: 'bg-sky-600' },
                  { value: 'APPROVED', label: 'Validé', icon: CheckCircle2, border: 'border-emerald-300', bg: 'bg-emerald-50', text: 'text-emerald-700', activeBg: 'bg-emerald-600' },
                  { value: 'APPROVED_WITH_CONDITIONS', label: 'Validé avec conditions', icon: AlertTriangle, border: 'border-amber-300', bg: 'bg-amber-50', text: 'text-amber-700', activeBg: 'bg-amber-600' },
                  { value: 'REJECTED', label: 'Refusé', icon: XCircle, border: 'border-red-300', bg: 'bg-red-50', text: 'text-red-700', activeBg: 'bg-red-600' },
                ] as const).map((opt) => {
                  const isActive = adminForm.ehsDecision === opt.value;
                  const OptIcon = opt.icon;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setAdminForm((s) => ({ ...s, ehsDecision: opt.value }))}
                      className={`flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all ${
                        isActive
                          ? `${opt.activeBg} border-transparent text-white shadow-lg scale-[1.02]`
                          : `${opt.border} ${opt.bg} ${opt.text} hover:shadow-md`
                      }`}
                    >
                      <OptIcon className="h-6 w-6" />
                      <span className="text-xs font-bold text-center">{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5">
                <label className="block text-xs font-semibold text-chem-on-surface-variant mb-1.5">Commentaire / Motif de la décision</label>
                <textarea
                  className={inputCls + ' resize-none'}
                  rows={3}
                  placeholder="Ajoutez un commentaire interne (visible uniquement par les admins)…"
                  value={adminForm.ehsComments}
                  onChange={(e) => setAdminForm((s) => ({ ...s, ehsComments: e.target.value }))}
                />
              </div>

              {adminForm.ehsDecision === 'REJECTED' && (
                <div className="mt-3">
                  <label className="block text-xs font-semibold text-red-600 mb-1.5">Justification du refus *</label>
                  <textarea
                    className={inputCls + ' resize-none border-red-300 focus:ring-red-200'}
                    rows={2}
                    placeholder="Indiquez les raisons du refus…"
                    value={adminForm.rejectionJustification}
                    onChange={(e) => setAdminForm((s) => ({ ...s, rejectionJustification: e.target.value }))}
                  />
                </div>
              )}
            </div>

            <SectionCard icon={ShoppingCart} title="Décision Achat" color="slate">
              <div className="grid grid-cols-2 gap-4">
                <AdminField label="Décision">
                  <select
                    className={inputCls}
                    value={adminForm.purchasingDecision}
                    onChange={(e) => setAdminForm((s) => ({ ...s, purchasingDecision: e.target.value as AdminFormState['purchasingDecision'] }))}
                  >
                    <option value="">—</option>
                    <option value="REFERENCED">Référencé</option>
                    <option value="NOT_REFERENCED">Non référencé</option>
                  </select>
                </AdminField>
              </div>
            </SectionCard>

            {/* Section 6 - Admin EHS */}
            <SectionCard icon={ClipboardCheck} title="Validation EHS" color="emerald">
              <div className="grid grid-cols-2 gap-4">
                <AdminField label="Réviseur EHS">
                  <input
                    className={inputCls}
                    value={adminForm.ehsReviewerName}
                    onChange={(e) => setAdminForm((s) => ({ ...s, ehsReviewerName: e.target.value }))}
                  />
                </AdminField>
                <AdminField label="FDS conforme">
                  <select
                    className={inputCls}
                    value={adminForm.sdsCompliant}
                    onChange={(e) => setAdminForm((s) => ({ ...s, sdsCompliant: e.target.value as AdminFormState['sdsCompliant'] }))}
                  >
                    <option value="">—</option>
                    <option value="true">Oui</option>
                    <option value="false">Non</option>
                  </select>
                </AdminField>
                <AdminField label="Risque intrinsèque">
                  <select
                    className={inputCls}
                    value={adminForm.intrinsicRisk}
                    onChange={(e) => setAdminForm((s) => ({ ...s, intrinsicRisk: e.target.value as AdminFormState['intrinsicRisk'] }))}
                  >
                    <option value="">—</option>
                    <option value="LOW">Faible</option>
                    <option value="MODERATE">Modéré</option>
                    <option value="HIGH">Élevé</option>
                    <option value="VERY_HIGH">Très élevé</option>
                  </select>
                </AdminField>
                <AdminField label="Risque d'usage">
                  <select
                    className={inputCls}
                    value={adminForm.usageRisk}
                    onChange={(e) => setAdminForm((s) => ({ ...s, usageRisk: e.target.value as AdminFormState['usageRisk'] }))}
                  >
                    <option value="">—</option>
                    <option value="LOW">Faible</option>
                    <option value="MODERATE">Modéré</option>
                    <option value="HIGH">Élevé</option>
                  </select>
                </AdminField>
                <AdminField label="Date décision">
                  <input
                    type="date"
                    className={inputCls}
                    value={adminForm.ehsDecisionDate}
                    onChange={(e) => setAdminForm((s) => ({ ...s, ehsDecisionDate: e.target.value }))}
                  />
                </AdminField>
                <AdminField label="Signature EHS">
                  <input
                    className={inputCls}
                    value={adminForm.ehsSignature}
                    onChange={(e) => setAdminForm((s) => ({ ...s, ehsSignature: e.target.value }))}
                  />
                </AdminField>
              </div>
            </SectionCard>

            {/* Section 7 - Admin Achat */}
            <SectionCard icon={ShoppingCart} title="Validation finale" color="slate">
              <div className="grid grid-cols-2 gap-4">
                <AdminField label="Code interne">
                  <input
                    className={inputCls}
                    value={adminForm.internalCode}
                    onChange={(e) => setAdminForm((s) => ({ ...s, internalCode: e.target.value }))}
                  />
                </AdminField>
                <div className="col-span-2">
                  <AdminField label="Justification achats">
                    <textarea
                      className={inputCls}
                      rows={2}
                      value={adminForm.purchasingJustification}
                      onChange={(e) => setAdminForm((s) => ({ ...s, purchasingJustification: e.target.value }))}
                    />
                  </AdminField>
                </div>
                <AdminField label="Date référencement">
                  <input
                    type="date"
                    className={inputCls}
                    value={adminForm.referencingDate}
                    onChange={(e) => setAdminForm((s) => ({ ...s, referencingDate: e.target.value }))}
                  />
                </AdminField>
                <AdminField label="Signature">
                  <input
                    className={inputCls}
                    value={adminForm.purchasingSignature}
                    onChange={(e) => setAdminForm((s) => ({ ...s, purchasingSignature: e.target.value }))}
                  />
                </AdminField>
              </div>
            </SectionCard>

            {saveSuccess && (
              <div className="rounded-xl border border-chem-primary-container bg-chem-primary-container/20 p-4 flex items-center gap-3 text-chem-primary">
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                <span className="font-medium">{saveSuccess}</span>
              </div>
            )}

            {/* Save Button */}
            <div className="flex justify-end">
              <button
                type="button"
                onClick={saveAdminSections}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white shadow-sm disabled:opacity-60 disabled:cursor-not-allowed transition-all"
                style={{ background: 'linear-gradient(135deg, #000666 0%, #1a237e 100%)' }}
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                {saving ? 'Enregistrement…' : 'Enregistrer les modifications'}
              </button>
            </div>
            </GroupBlock>
          )}
        </div>
      </div>
    </motion.div>
  );
}
