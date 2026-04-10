import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { EhsDecision } from '@prisma/client';
import { PrismaService } from '../infra/prisma/prisma.service';
import { AdminNotifsGateway } from '../realtime/admin-notifs.gateway';
import { CreateChemicalProductRequestDto, PhysicalForm } from './dto/create-submission.dto';
import { UpdateAdminSectionsDto } from './dto/update-admin.dto';

type AdminSubmissionStatus =
  | 'NOT_EVALUATED'
  | 'PENDING'
  | 'APPROVED'
  | 'APPROVED_ALL'
  | 'APPROVED_WITH_CONDITIONS'
  | 'REJECTED';

function normalizeStatus(input?: string): AdminSubmissionStatus | undefined {
  if (!input) return undefined;
  const value = input.toUpperCase();
  const allowed: AdminSubmissionStatus[] = [
    'NOT_EVALUATED',
    'PENDING',
    'APPROVED',
    'APPROVED_ALL',
    'APPROVED_WITH_CONDITIONS',
    'REJECTED',
  ];
  return (allowed as string[]).includes(value) ? (value as AdminSubmissionStatus) : undefined;
}

function normalizeUrgency(input?: string): 'NORMAL' | 'URGENT' | undefined {
  if (!input) return undefined;
  const value = input.toUpperCase();
  if (value === 'NORMAL' || value === 'URGENT') return value as 'NORMAL' | 'URGENT';
  return undefined;
}

function normalizeTruthy(input?: string): boolean {
  if (!input) return false;
  const value = input.trim().toLowerCase();
  return value === '1' || value === 'true' || value === 'yes' || value === 'y';
}

function computeStatus(item: {
  ehsDecision?: EhsDecision | null;
}): AdminSubmissionStatus {
  switch (item.ehsDecision) {
    case EhsDecision.APPROVED:
      return 'APPROVED';
    case EhsDecision.APPROVED_WITH_CONDITIONS:
      return 'APPROVED_WITH_CONDITIONS';
    case EhsDecision.PENDING:
      return 'PENDING';
    case EhsDecision.REJECTED:
      return 'REJECTED';
    default:
      return 'NOT_EVALUATED';
  }
}

@Injectable()
export class SubmissionsService {
  private readonly logger = new Logger(SubmissionsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly notifs: AdminNotifsGateway,
  ) {}

  async create(dto: CreateChemicalProductRequestDto) {
    const created = await this.prisma.chemicalProductRequest.create({
      data: {
        requesterName: dto.requesterName,
        department: dto.department,
        projectName: dto.projectName,
        desiredAvailabilityDate: new Date(dto.desiredAvailabilityDate),
        urgency: dto.urgency,
        urgencyJustification: dto.urgencyJustification ?? null,

        commercialName: dto.commercialName,
        chemicalName: dto.chemicalName,
        synonyms: dto.synonyms ?? null,
        casNumber: dto.casNumber ?? null,
        ceNumber: dto.ceNumber ?? null,
        suppliers: dto.suppliers ?? null,
        supplierCatalogReference: dto.supplierCatalogReference ?? null,
        internalProductCode: dto.internalProductCode ?? null,

        needJustification: dto.needJustification,
        intendedUses: dto.intendedUses,
        otherIntendedUse: dto.otherIntendedUse ?? null,
        usageLocations: dto.usageLocations,
        otherLocation: dto.otherLocation ?? null,
        quantityPerManipulation: dto.quantityPerManipulation,
        manipulationFrequency: dto.manipulationFrequency,
        manipulationFrequencyUnit: dto.manipulationFrequencyUnit,
        annualQuantity: dto.annualQuantity ?? null,
        quantityUnit: dto.quantityUnit,
        physicalForm: dto.physicalForm,
        physicalFormOther: dto.physicalForm === PhysicalForm.OTHER ? (dto.physicalFormOther ?? null) : null,
        isFinePowder: dto.physicalForm === PhysicalForm.POWDER ? (dto.isFinePowder ?? null) : null,

        sdsProvided: dto.sdsProvided,
        sdsDocumentRef: dto.sdsDocumentRef ?? null,
        clpHazards: dto.clpHazards,
        hazardStatements: dto.hazardStatements ?? null,
        isCMR: dto.isCMR,
        cmrDetails: dto.cmrDetails ?? null,
        exposureRoutes: dto.exposureRoutes,
        storageConditions: dto.storageConditions,
        incompatibleProducts: dto.incompatibleProducts ?? null,
        wasteType: dto.wasteType ?? null,

        storageClosedTemperatures: dto.storageClosedTemperatures,
        storageClosedTemperatureOther: dto.storageClosedTemperatureOther ?? null,
        storageClosedChemicalCabinet: dto.storageClosedChemicalCabinet,
        storageClosedRetentionTray: dto.storageClosedRetentionTray,
        storageClosedDoublePackaging: dto.storageClosedDoublePackaging,

        storageOpenTemperatures: dto.storageOpenTemperatures,
        storageOpenTemperatureOther: dto.storageOpenTemperatureOther ?? null,
        storageOpenChemicalCabinet: dto.storageOpenChemicalCabinet,
        storageOpenRetentionTray: dto.storageOpenRetentionTray,
        storageOpenDoublePackaging: dto.storageOpenDoublePackaging,
        storageOpenParafilmCap: dto.storageOpenParafilmCap,

        processDescription: dto.processDescription,
        collectiveProtections: dto.collectiveProtections,
        otherCollectiveProtection: dto.otherCollectiveProtection ?? null,
        glovesType: dto.glovesType,
        labCoatType: dto.labCoatType,
        safetyGlasses: dto.safetyGlasses,
        respiratoryProtection: dto.respiratoryProtection ?? null,
        faceMask: dto.faceMask,
        otherPPE: dto.otherPPE ?? null,
        organizationalMeasures: dto.organizationalMeasures ?? null,
        substitutionOptions: dto.substitutionOptions ?? null,
      },
    });

    try {
      this.notifs.emitSubmissionCreated({
        id: created.id,
        createdAt: created.createdAt,
        requesterName: created.requesterName,
        department: created.department,
        projectName: created.projectName,
        urgency: created.urgency,
      });
    } catch (e) {
      // Ne doit pas casser la création si le canal temps réel a un souci.
      this.logger.warn('Failed to emit submission.created event');
    }

    return created;
  }

  async listAdmin(params: {
    page: number;
    pageSize: number;
    search?: string;
    department?: string;
    urgency?: string;
    after?: Date;
    status?: string;
    decisionAfter?: Date;
    urgentOpen?: string;
  }) {
    const page = Math.max(1, params.page);
    const pageSize = Math.min(100, Math.max(1, params.pageSize));
    const skip = (page - 1) * pageSize;

    const status = normalizeStatus(params.status);
    const urgency = normalizeUrgency(params.urgency);
    const urgentOpen = normalizeTruthy(params.urgentOpen);

    const decisionAfter = params.decisionAfter;
    const decisionAfterWhere =
      decisionAfter && (status === 'APPROVED_ALL' || status === 'APPROVED' || status === 'APPROVED_WITH_CONDITIONS' || status === 'REJECTED')
        ? {
            OR: [
              { ehsDecisionDate: { gte: decisionAfter } },
              { ehsDecisionDate: null, updatedAt: { gte: decisionAfter } },
            ],
          }
        : {};

    const and: any[] = [];

    if (params.search) {
      and.push({
        OR: [
          { requesterName: { contains: params.search } },
          { department: { contains: params.search } },
          { projectName: { contains: params.search } },
          { commercialName: { contains: params.search } },
          { chemicalName: { contains: params.search } },
          { casNumber: { contains: params.search } },
        ],
      });
    }

    if (params.department) and.push({ department: params.department });
    if (urgency) and.push({ urgency });
    if (params.after) and.push({ createdAt: { gt: params.after } });

    if (status === 'NOT_EVALUATED') and.push({ ehsDecision: null });
    if (status === 'PENDING') and.push({ ehsDecision: EhsDecision.PENDING });
    if (status === 'APPROVED_ALL') {
      and.push({ ehsDecision: { in: [EhsDecision.APPROVED, EhsDecision.APPROVED_WITH_CONDITIONS] } });
    }
    if (status === 'APPROVED') and.push({ ehsDecision: EhsDecision.APPROVED });
    if (status === 'APPROVED_WITH_CONDITIONS') and.push({ ehsDecision: EhsDecision.APPROVED_WITH_CONDITIONS });
    if (status === 'REJECTED') and.push({ ehsDecision: EhsDecision.REJECTED });

    if (urgentOpen) {
      and.push({ urgency: 'URGENT' });
      and.push({ OR: [{ ehsDecision: null }, { ehsDecision: EhsDecision.PENDING }] });
    }

    if (Object.keys(decisionAfterWhere).length) and.push(decisionAfterWhere);

    const where = and.length ? { AND: and } : {};

    const [total, items] = await Promise.all([
      this.prisma.chemicalProductRequest.count({ where }),
      this.prisma.chemicalProductRequest.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: pageSize,
      }),
    ]);

    return {
      page,
      pageSize,
      total,
      items: items.map((i: any) => ({
        ...i,
        status: computeStatus(i),
      })),
    };
  }

  async getByIdAdmin(id: number) {
    const item = await this.prisma.chemicalProductRequest.findUnique({ where: { id } });
    if (!item) throw new NotFoundException('Request not found');
    return item;
  }

  async getStats() {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const [total, notEvaluated, pending, urgentOpen, recent7d, approvedMonth, rejectedMonth, recentItems] =
      await Promise.all([
        this.prisma.chemicalProductRequest.count(),
        this.prisma.chemicalProductRequest.count({ where: { ehsDecision: null } }),
        this.prisma.chemicalProductRequest.count({ where: { ehsDecision: EhsDecision.PENDING } }),
        this.prisma.chemicalProductRequest.count({
          where: {
            urgency: 'URGENT',
            OR: [{ ehsDecision: null }, { ehsDecision: EhsDecision.PENDING }],
          },
        }),
        this.prisma.chemicalProductRequest.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
        this.prisma.chemicalProductRequest.count({
          where: {
            ehsDecision: { in: [EhsDecision.APPROVED, EhsDecision.APPROVED_WITH_CONDITIONS] },
            OR: [
              { ehsDecisionDate: { gte: startOfMonth } },
              { ehsDecisionDate: null, updatedAt: { gte: startOfMonth } },
            ],
          },
        }),
        this.prisma.chemicalProductRequest.count({
          where: {
            ehsDecision: EhsDecision.REJECTED,
            OR: [
              { ehsDecisionDate: { gte: startOfMonth } },
              { ehsDecisionDate: null, updatedAt: { gte: startOfMonth } },
            ],
          },
        }),
        this.prisma.chemicalProductRequest.findMany({
          orderBy: { createdAt: 'desc' },
          take: 5,
          select: {
            id: true,
            requesterName: true,
            department: true,
            projectName: true,
            commercialName: true,
            urgency: true,
            createdAt: true,
            ehsDecision: true,
          },
        }),
      ]);

    return {
      total,
      notEvaluated,
      pending,
      urgentOpen,
      recent7d,
      approvedMonth,
      rejectedMonth,
      recentItems: recentItems.map((i) => ({ ...i, status: computeStatus(i) })),
    };
  }

  async updateAdmin(id: number, dto: UpdateAdminSectionsDto) {
    const existing = await this.getByIdAdmin(id);

    const shouldAutoSetDecisionDate =
      dto.ehsDecision !== undefined &&
      dto.ehsDecisionDate === undefined &&
      (
        !existing.ehsDecisionDate ||
        existing.ehsDecision !== dto.ehsDecision
      );

    const nextEhsDecisionDate =
      dto.ehsDecisionDate !== undefined
        ? new Date(dto.ehsDecisionDate)
        : shouldAutoSetDecisionDate
          ? new Date()
          : undefined;

    const nextReferencingDate =
      dto.referencingDate !== undefined
        ? new Date(dto.referencingDate)
        : undefined;

    return this.prisma.chemicalProductRequest.update({
      where: { id },
      data: {
        ehsReviewerName: dto.ehsReviewerName ?? null,
        sdsCompliant: typeof dto.sdsCompliant === 'boolean' ? dto.sdsCompliant : null,
        intrinsicRisk: dto.intrinsicRisk ?? null,
        usageRisk: dto.usageRisk ?? null,
        ehsComments: dto.ehsComments ?? null,
        ehsDecision: dto.ehsDecision ?? null,
        rejectionJustification: dto.rejectionJustification ?? null,
        ehsDecisionDate: nextEhsDecisionDate,
        ehsSignature: dto.ehsSignature ?? null,
        purchasingDecision: dto.purchasingDecision ?? null,
        internalCode: dto.internalCode ?? null,
        purchasingJustification: dto.purchasingJustification ?? null,
        referencingDate: nextReferencingDate,
        purchasingSignature: dto.purchasingSignature ?? null,
      },
    });
  }
}
