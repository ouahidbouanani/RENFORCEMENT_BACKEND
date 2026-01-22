import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { CreateSubmissionDto } from './dto/create-submission.dto';

@Injectable()
export class SubmissionsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateSubmissionDto) {
    if (!dto.acceptedConfidentiality) {
      throw new BadRequestException('You must accept confidentiality');
    }
    if (!dto.acceptedTerms) {
      throw new BadRequestException('You must accept terms');
    }

    return this.prisma.submission.create({
      data: {
        fullName: dto.fullName,
        email: dto.email,
        department: dto.department,
        message: dto.message ?? null,
        acceptedConfidentiality: dto.acceptedConfidentiality,
        acceptedTerms: dto.acceptedTerms,
        wantsNewsletter: dto.wantsNewsletter ?? false,
      },
    });
  }

  async listAdmin(params: { page: number; pageSize: number; search?: string }) {
    const page = Math.max(1, params.page);
    const pageSize = Math.min(100, Math.max(1, params.pageSize));
    const skip = (page - 1) * pageSize;

    const where = params.search
      ? {
          OR: [
            { fullName: { contains: params.search } },
            { email: { contains: params.search } },
            { department: { contains: params.search } },
          ],
        }
      : {};

    const [total, items] = await Promise.all([
      this.prisma.submission.count({ where }),
      this.prisma.submission.findMany({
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
      items,
    };
  }

  async getByIdAdmin(id: number) {
    const item = await this.prisma.submission.findUnique({ where: { id } });
    if (!item) throw new NotFoundException('Submission not found');
    return item;
  }
}
