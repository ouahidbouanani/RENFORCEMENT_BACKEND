import { Injectable } from '@nestjs/common';
import puppeteer from 'puppeteer';

export type SubmissionForPdf = {
  id: number;
  createdAt: Date;
  requesterName: string;
  department: string;
  projectName: string;
  desiredAvailabilityDate: Date;
  urgency: string;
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
  intendedUses: unknown;
  otherIntendedUse: string | null;
  usageLocations: unknown;
  otherLocation: string | null;
  quantityPerManipulation: number;
  manipulationFrequency: number;
  manipulationFrequencyUnit: string | null;
  annualQuantity: number | null;
  quantityUnit: string | null;
  physicalForm: string;
  physicalFormOther: string | null;
  isFinePowder: boolean | null;
  sdsProvided: boolean;
  sdsDocumentRef: string | null;
  clpHazards: unknown;
  hazardStatements: string | null;
  isCMR: string;
  cmrDetails: string | null;
  exposureRoutes: unknown;
  storageConditions: string;
  incompatibleProducts: string | null;
  wasteType: string | null;
  storageClosedTemperatures: unknown | null;
  storageClosedTemperatureOther: string | null;
  storageClosedChemicalCabinet: boolean;
  storageClosedRetentionTray: boolean;
  storageClosedDoublePackaging: boolean;
  storageOpenTemperatures: unknown | null;
  storageOpenTemperatureOther: string | null;
  storageOpenChemicalCabinet: boolean;
  storageOpenRetentionTray: boolean;
  storageOpenDoublePackaging: boolean;
  storageOpenParafilmCap: boolean;
  processDescription: string;
  collectiveProtections: unknown;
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
  intrinsicRisk: string | null;
  usageRisk: string | null;
  ehsComments: string | null;
  ehsDecision: string | null;
  rejectionJustification: string | null;
  ehsDecisionDate: Date | null;
  ehsSignature: string | null;
  purchasingDecision: string | null;
  internalCode: string | null;
  purchasingJustification: string | null;
  referencingDate: Date | null;
  purchasingSignature: string | null;
};

@Injectable()
export class PdfService {
  private renderHtml(s: SubmissionForPdf): string {
    const esc = (v: string) =>
      v
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');

    const created = new Date(s.createdAt).toLocaleString('fr-FR');
    const desiredDate = new Date(s.desiredAvailabilityDate).toLocaleDateString('fr-FR');
    const ehsDate = s.ehsDecisionDate ? new Date(s.ehsDecisionDate).toLocaleDateString('fr-FR') : '';
    const referencingDate = s.referencingDate ? new Date(s.referencingDate).toLocaleDateString('fr-FR') : '';

    const mapValue = (value: string, map?: Record<string, string>) => (map?.[value] ?? value);

    const maps = {
      urgency: {
        NORMAL: 'Normale',
        URGENT: 'Urgente',
      },
      intendedUse: {
        SYNTHESIS_REAGENT: 'Réactif de synthèse',
        SOLVENT: 'Solvant',
        REFERENCE_MATERIAL: 'Matériau de référence',
        STANDARD: 'Étalon',
        CLEANING_AGENT: 'Nettoyant / Agent de décontamination',
        OTHER: 'Autre',
      },
      location: {
        RND_BERSOL: 'Laboratoire R&D Bersol',
        PRECULTURE_BERSOL: 'Laboratoire préculture Bersol',
        ANALYTICAL_BERSOL: 'Laboratoire analytique Bersol',
        PROCESS_DEV_BERSOL: 'Laboratoire process développement Bersol',
        ROOBLES: 'Roobles',
        ROOBLES_BIS: 'Roobles bis',
        FROG_CAVE: 'Frog cave',
        LAVERIE_BERSOL: 'Laverie Bersol',
        ANALYTICAL_STADIUM: 'Laboratoire analytique Stadium',
        BIOPHYSICS_STADIUM: 'Laboratoire Biophysique Stadium',
        IMAGING_STADIUM: 'Laboratoire imagerie Stadium',
        LAVERIE_STADIUM: 'Laverie Stadium',
        RND_MONT_BLANC: 'Laboratoire R&D Mont Blanc Stadium',
        RND_MONT_FUJI: 'Laboratoire R&D Mont Fuji Stadium',
        GAVARNIE: 'Laboratoire Gavarnie Stadium',
        DENALI: 'Laboratoire Denali Stadium',
        PHYSICS_WORKSHOP: 'Atelier de Physique',
        ETCHING_WORKSHOP: 'Atelier Etching',
        CHIP_ASSEMBLY: 'Atelier de montage des puces',
        OTHER: 'Autre',
      },
      physicalForm: {
        LIQUID: 'Liquide',
        POWDER: 'Poudre',
        SOLID: 'Solide (non pulvérulent)',
        GAS: 'Gaz',
        OTHER: 'Autre',
      },
      clp: {
        FLAMMABLE: 'Inflammable',
        OXIDIZING: 'Comburant',
        PRESSURIZED_GAS: 'Gaz sous pression',
        CORROSIVE: 'Corrosif',
        TOXIC: 'Toxique',
        IRRITANT: 'Nocif / Irritant',
        SENSITIZER: 'Sensibilisant',
        HEALTH_HAZARD: 'Danger pour la santé',
        ENVIRONMENTAL: "Danger pour l'environnement",
        EXPLOSIVE: 'Explosif',
      },
      cmr: {
        YES: 'Oui',
        NO: 'Non',
        UNKNOWN: 'Inconnu',
      },
      exposure: {
        INHALATION: 'Inhalation',
        SKIN: 'Contact cutané',
        EYE: 'Contact oculaire',
        INGESTION: 'Ingestion',
      },
      storageTemp: {
        MINUS_80: '-80°C',
        MINUS_20: '-20°C',
        RT: 'RT',
        TEMP_4_8: '4-8°C',
        OTHER: 'Autre',
      },
      collective: {
        FUME_HOOD: 'Sorbonne',
        CHEMICAL_HOOD_D: 'Hotte chimique (type de filtre : D)',
        CHEMICAL_HOOD_F: 'Hotte chimique (type de filtre : F)',
        BIOSAFETY_CABINET: 'Poste de Sécurité Microbiologique (PSM)',
        GLOVE_BOX: 'Enceinte confinée / Boîte à gants',
        LOCAL_EXTRACTION: "Système d'extraction localisé",
        GENERAL_VENTILATION: 'Ventilation générale du local',
        OTHER: 'Autre',
      },
      intrinsicRisk: {
        LOW: 'Faible',
        MODERATE: 'Modéré',
        HIGH: 'Élevé',
        VERY_HIGH: 'Très élevé (CMR)',
      },
      usageRisk: {
        LOW: 'Faible',
        MODERATE: 'Modéré',
        HIGH: 'Élevé',
      },
      ehsDecision: {
        APPROVED: 'Validé sans restriction',
        APPROVED_WITH_CONDITIONS: 'Validé avec restrictions/conditions',
        PENDING: 'Validation en attente',
        REJECTED: 'Refusé',
      },
      purchasingDecision: {
        REFERENCED: 'Produit référencé',
        NOT_REFERENCED: 'Produit non référencé',
      },
    };

    const toArray = (value: unknown): string[] => {
      if (Array.isArray(value)) return value.map(String);
      return [];
    };

    const list = (values: unknown, map?: Record<string, string>) => {
      const items = toArray(values).map((v) => mapValue(v, map));
      if (!items.length) return '<span class="muted">—</span>';
      return `<ul>${items.map((v) => `<li>${esc(v)}</li>`).join('')}</ul>`;
    };

    const storageTemps = (values: unknown | null, other: string | null) => {
      const items = toArray(values).map((v) => mapValue(v, maps.storageTemp));
      const hasOther = toArray(values).includes('OTHER') && other?.trim();
      const safeOther = hasOther ? other!.trim() : '';
      const normalized = items
        .filter((v) => v !== 'Autre')
        .concat(hasOther ? [`Autre : ${safeOther}`] : items.includes('Autre') ? ['Autre'] : []);
      if (!normalized.length) return '<span class="muted">—</span>';
      return `<ul>${normalized.map((v) => `<li>${esc(v)}</li>`).join('')}</ul>`;
    };

    const storageMeasures = (measures: Array<{ label: string; value: boolean }>) => {
      const items = measures.filter((m) => m.value).map((m) => m.label);
      if (!items.length) return '<span class="muted">—</span>';
      return `<ul>${items.map((v) => `<li>${esc(v)}</li>`).join('')}</ul>`;
    };

    const boolBadge = (val: boolean | null) => {
      if (val === null || typeof val === 'undefined') return '<span class="badge muted">N/A</span>';
      return `<span class="badge ${val ? 'success' : 'danger'}">${val ? 'Oui' : 'Non'}</span>`;
    };

    const qtyWithUnit = (value: number | null, unit: string | null) => {
      if (value === null || typeof value === 'undefined') return '<span class="muted">—</span>';
      return `${esc(String(value))}${unit ? ` ${esc(unit)}` : ''}`;
    };

    return `
<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Submission #${s.id}</title>
  <style>
    body { font-family: Arial, Helvetica, sans-serif; padding: 28px; color: #111; }
    h1 { font-size: 20px; margin: 0 0 16px 0; }
    .meta { font-size: 12px; color: #444; margin-bottom: 18px; }
    h2 { font-size: 15px; margin: 18px 0 8px; color: #111; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 6px; }
    td { vertical-align: top; padding: 10px 12px; border: 1px solid #ddd; font-size: 13px; }
    td.key { width: 28%; font-weight: bold; background: #f7f7f7; }
    ul { margin: 0; padding-left: 18px; }
    li { margin: 2px 0; }
    .badge { display: inline-block; padding: 3px 8px; border-radius: 999px; border: 1px solid #ccc; font-size: 12px; }
    .badge.success { border-color: #b7e3c3; background: #e8f8ec; color: #1a7f37; }
    .badge.danger { border-color: #f1b7b7; background: #fdecec; color: #b42318; }
    .badge.muted { border-color: #e4e4e7; background: #f4f4f5; color: #71717a; }
    .muted { color: #71717a; font-size: 12px; }
    .footer { margin-top: 18px; font-size: 11px; color: #555; }
  </style>
</head>
<body>
  <h1>FORMULAIRE DE DEMANDE DE RÉFÉRENCEMENT NOUVEAU PRODUIT CHIMIQUE</h1>
  
  <div class="meta">Soumis le ${esc(created)} • Dossier #${s.id}</div>

  <h2>SECTION 1 : Informations Générales de la Demande</h2>
  <table>
    <tr><td class="key">1.2. Nom du demandeur</td><td>${esc(s.requesterName)}</td></tr>
    <tr><td class="key">1.3. Service / Département d’utilisation</td><td>${esc(s.department)}</td></tr>
    <tr><td class="key">1.4. Projet associé à la demande</td><td>${esc(s.projectName)}</td></tr>
    <tr><td class="key">1.5. Date souhaitée de disponibilité du produit</td><td>${esc(desiredDate)}</td></tr>
    <tr><td class="key">1.6. Urgence de la demande</td><td><span class="badge">${esc(mapValue(s.urgency, maps.urgency))}</span></td></tr>
    <tr><td class="key">Justification de l'urgence</td><td>${esc(s.urgencyJustification ?? '')}</td></tr>
  </table>

  <h2>SECTION 2 : Identification du Produit Chimique</h2>
  <table>
    <tr><td class="key">2.1. Nom commercial du produit</td><td>${esc(s.commercialName)}</td></tr>
    <tr><td class="key">2.2. Nom chimique (IUPAC si connu)</td><td>${esc(s.chemicalName)}</td></tr>
    <tr><td class="key">2.3. Synonymes / Autres noms</td><td>${esc(s.synonyms ?? '')}</td></tr>
    <tr><td class="key">2.4. N° CAS</td><td>${esc(s.casNumber ?? '')}</td></tr>
    <tr><td class="key">2.5. N° CE / EINECS</td><td>${esc(s.ceNumber ?? '')}</td></tr>
    <tr><td class="key">2.6. Fournisseur(s) proposé(s)</td><td>${esc(s.suppliers ?? '')}</td></tr>
    <tr><td class="key">2.7. Référence catalogue fournisseur</td><td>${esc(s.supplierCatalogReference ?? '')}</td></tr>
    <tr><td class="key">2.8. Code produit interne envisagé (si connu)</td><td>${esc(s.internalProductCode ?? '')}</td></tr>
  </table>

  <h2>SECTION 3 : Justification du Besoin et Utilisation Prévue</h2>
  <table>
    <tr><td class="key">3.1. Justification</td><td>${esc(s.needJustification)}</td></tr>
    <tr><td class="key">3.2. Utilisation(s) principale(s)</td><td>${list(s.intendedUses, maps.intendedUse)}</td></tr>
    <tr><td class="key">Autre (préciser)</td><td>${esc(s.otherIntendedUse ?? '')}</td></tr>
    <tr><td class="key">3.3. Localisation(s) d'utilisation</td><td>${list(s.usageLocations, maps.location)}</td></tr>
    <tr><td class="key">Autre localisation (spécifier)</td><td>${esc(s.otherLocation ?? '')}</td></tr>
    <tr><td class="key">3.4. Quantité par manipulation</td><td>${esc(String(s.quantityPerManipulation))}${s.quantityUnit ? ` ${esc(s.quantityUnit)}` : ''}</td></tr>
    <tr><td class="key">3.4. Fréquence de manipulation</td><td>${esc(String(s.manipulationFrequency))}${s.manipulationFrequencyUnit ? ` ${esc(s.manipulationFrequencyUnit)}` : ''}</td></tr>
    <tr><td class="key">3.4. Quantité annuelle totale</td><td>${qtyWithUnit(s.annualQuantity, s.quantityUnit)}</td></tr>
    <tr><td class="key">3.5. Forme physique (tel que reçu)</td><td><span class="badge">${esc(mapValue(s.physicalForm, maps.physicalForm))}</span></td></tr>
    <tr><td class="key">Autre (préciser)</td><td>${esc(s.physicalFormOther ?? '')}</td></tr>
    <tr><td class="key">Si poudre : fine et pulvérulente ?</td><td>${boolBadge(s.isFinePowder)}</td></tr>
  </table>

  <h2>SECTION 4 : Informations de Sécurité</h2>
  <table>
    <tr><td class="key">FDS jointe</td><td>${boolBadge(s.sdsProvided)}</td></tr>
    <tr><td class="key">Référence / lien FDS</td><td>${esc(s.sdsDocumentRef ?? '')}</td></tr>
    <tr><td class="key">4.1. Classification CLP (pictogrammes)</td><td>${list(s.clpHazards, maps.clp)}</td></tr>
    <tr><td class="key">Mentions de danger (phrases H) principales</td><td>${esc(s.hazardStatements ?? '')}</td></tr>
    <tr><td class="key">4.2. Produit classé CMR cat. 1A/1B ?</td><td><span class="badge">${esc(mapValue(s.isCMR, maps.cmr))}</span></td></tr>
    <tr><td class="key">Détails CMR (catégories + mention H)</td><td>${esc(s.cmrDetails ?? '')}</td></tr>
    <tr><td class="key">4.3. Voies d'exposition principales</td><td>${list(s.exposureRoutes, maps.exposure)}</td></tr>
    <tr><td class="key">4.4. Conditions de stockage spécifiques</td><td>${esc(s.storageConditions)}</td></tr>
    <tr><td class="key">4.5. Produits incompatibles / à éviter</td><td>${esc(s.incompatibleProducts ?? '')}</td></tr>
    <tr><td class="key">4.6. Type de déchets générés</td><td>${esc(s.wasteType ?? '')}</td></tr>
  </table>

  <h2>SECTION 5 : Stockage</h2>
  <table>
    <tr><td class="key">5.1. Comment stocker le produit fermé</td><td>${storageTemps(s.storageClosedTemperatures, s.storageClosedTemperatureOther)}</td></tr>
    <tr><td class="key">5.1. Conditions</td><td>${storageMeasures([
      { label: 'Armoire chimique', value: s.storageClosedChemicalCabinet },
      { label: 'Bac de rétention', value: s.storageClosedRetentionTray },
      { label: 'Double emballage', value: s.storageClosedDoublePackaging },
    ])}</td></tr>
    <tr><td class="key">5.2. Comment stocker le produit une fois ouvert</td><td>${storageTemps(s.storageOpenTemperatures, s.storageOpenTemperatureOther)}</td></tr>
    <tr><td class="key">5.2. Conditions</td><td>${storageMeasures([
      { label: 'Armoire chimique', value: s.storageOpenChemicalCabinet },
      { label: 'Bac de rétention', value: s.storageOpenRetentionTray },
      { label: 'Double emballage', value: s.storageOpenDoublePackaging },
      { label: 'Parafilmer le bouchon', value: s.storageOpenParafilmCap },
    ])}</td></tr>
    <tr><td class="key">Attention</td><td>Attention si le produit est aliquoté, penser à reporter le nom du produit ainsi que les informations de danger.</td></tr>
  </table>

  <h2>SECTION 6 : Analyse Préliminaire des Risques et Mesures Envisagées</h2>
  <table>
    <tr><td class="key">6.1. Étapes clés / risques anticipés</td><td>${esc(s.processDescription)}</td></tr>
    <tr><td class="key">6.2. EPC envisagés</td><td>${list(s.collectiveProtections, maps.collective)}</td></tr>
    <tr><td class="key">Autre EPC (préciser)</td><td>${esc(s.otherCollectiveProtection ?? '')}</td></tr>
    <tr><td class="key">6.3. EPI – Gants (matière)</td><td>${esc(s.glovesType)}</td></tr>
    <tr><td class="key">6.3. EPI – Blouse/vêtements de protection (type)</td><td>${esc(s.labCoatType)}</td></tr>
    <tr><td class="key">6.3. EPI – Lunettes de sécurité</td><td>${boolBadge(s.safetyGlasses)}</td></tr>
    <tr><td class="key">6.3. EPI – Protection respiratoire (type de filtre)</td><td>${esc(s.respiratoryProtection ?? '')}</td></tr>
    <tr><td class="key">6.3. EPI – Masque facial</td><td>${boolBadge(s.faceMask)}</td></tr>
    <tr><td class="key">6.3. EPI – Autre (préciser)</td><td>${esc(s.otherPPE ?? '')}</td></tr>
    <tr><td class="key">6.4. Mesures d'organisation (décrire)</td><td>${esc(s.organizationalMeasures ?? '')}</td></tr>
    <tr><td class="key">6.5. Options de substitution (décrire)</td><td>${esc(s.substitutionOptions ?? '')}</td></tr>
  </table>

  <h2>SECTION 7 : Validation EHS</h2>
  <table>
    <tr><td class="key">7.1. Nom du responsable EHS évaluateur</td><td>${esc(s.ehsReviewerName ?? '')}</td></tr>
    <tr><td class="key">7.3. Conformité de la FDS jointe</td><td>${boolBadge(s.sdsCompliant)}</td></tr>
    <tr><td class="key">7.4. Risque intrinsèque du produit</td><td>${s.intrinsicRisk ? `<span class="badge">${esc(mapValue(s.intrinsicRisk, maps.intrinsicRisk))}</span>` : '<span class="muted">—</span>'}</td></tr>
    <tr><td class="key">7.4. Risque lié à l'utilisation prévue</td><td>${s.usageRisk ? `<span class="badge">${esc(mapValue(s.usageRisk, maps.usageRisk))}</span>` : '<span class="muted">—</span>'}</td></tr>
    <tr><td class="key">7.5. Commentaires et exigences EHS</td><td>${esc(s.ehsComments ?? '')}</td></tr>
    <tr><td class="key">7.6. Décision du Service EHS</td><td>${s.ehsDecision ? `<span class="badge">${esc(mapValue(s.ehsDecision, maps.ehsDecision))}</span>` : '<span class="muted">—</span>'}</td></tr>
    <tr><td class="key">7.7. Justification / actions avant validation</td><td>${esc(s.rejectionJustification ?? '')}</td></tr>
    <tr><td class="key">7.8. Date de décision EHS</td><td>${esc(ehsDate)}</td></tr>
    <tr><td class="key">7.9. Signature du Responsable EHS</td><td>${esc(s.ehsSignature ?? '')}</td></tr>
  </table>

  <h2>SECTION 8 : Validation Finale (Service Achat / Logistique)</h2>
  <table>
    <tr><td class="key">8.1. Décision Achat/Logistique</td><td>${s.purchasingDecision ? `<span class="badge">${esc(mapValue(s.purchasingDecision, maps.purchasingDecision))}</span>` : '<span class="muted">—</span>'}</td></tr>
    <tr><td class="key">Code interne</td><td>${esc(s.internalCode ?? '')}</td></tr>
    <tr><td class="key">Justification (si non référencé)</td><td>${esc(s.purchasingJustification ?? '')}</td></tr>
    <tr><td class="key">8.2. Date de référencement</td><td>${esc(referencingDate)}</td></tr>
    <tr><td class="key">8.3. Signature</td><td>${esc(s.purchasingSignature ?? '')}</td></tr>
  </table>

  <div class="footer">Document genere automatiquement.</div>
</body>
</html>
    `.trim();
  }

  async generateSubmissionPdf(s: SubmissionForPdf): Promise<Buffer> {
    const html = this.renderHtml(s);

    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
    try {
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: 'networkidle0' });
      const pdf = await page.pdf({ format: 'A4', printBackground: true });
      return Buffer.from(pdf);
    } finally {
      await browser.close();
    }
  }
}
