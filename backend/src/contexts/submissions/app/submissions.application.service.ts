/**
 * Application - Submissions Context
 * Service métier pour les soumissions
 */

import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../core/infrastructure/database/prisma.service';
import type { CreateChemicalProductRequestDto } from '../api/dto/create-submission.dto';

@Injectable()
export class SubmissionsApplicationService {
  private readonly logger = new Logger(SubmissionsApplicationService.name);

  constructor(private readonly prisma: PrismaService) {}

  async createSubmission(dto: CreateChemicalProductRequestDto) {
    try {
      const created = await this.prisma.chemicalProductRequest.create({
        data: {
          requesterName: dto.requesterName,
          department: dto.department,
          projectName: dto.projectName,
          desiredAvailabilityDate: new Date(dto.desiredAvailabilityDate),
          urgency: dto.urgency,
          commercialName: dto.commercialName,
          chemicalName: dto.chemicalName,
          // ... autres champs
        },
      });
      return created;
    } catch (error) {
      this.logger.error('Erreur lors de la création de la soumission', error);
      throw error;
    }
  }

  async getSubmissionById(id: number) {
    const submission = await this.prisma.chemicalProductRequest.findUnique({
      where: { id },
    });

    if (!submission) {
      throw new NotFoundException(`Submission ${id} not found`);
    }

    return submission;
  }

  async getSubmissions(page: number = 1, pageSize: number = 10) {
    const skip = (page - 1) * pageSize;

    const [data, total] = await Promise.all([
      this.prisma.chemicalProductRequest.findMany({
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.chemicalProductRequest.count(),
    ]);

    return {
      data,
      total,
      page,
      pageSize,
      pages: Math.ceil(total / pageSize),
    };
  }
}
