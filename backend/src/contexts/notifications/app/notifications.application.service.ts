/**
 * Application - Notifications Context
 * Service métier pour les notifications
 */

import { Injectable } from '@nestjs/common';
import { AdminNotifsGateway } from '../infra/admin-notifs.gateway';

@Injectable()
export class NotificationsApplicationService {
  constructor(private readonly gateway: AdminNotifsGateway) {}

  notifySubmissionCreated(submission: any) {
    this.gateway.broadcastToAdmin('submission:created', {
      id: submission.id,
      requesterName: submission.requesterName,
      department: submission.department,
      projectName: submission.projectName,
      createdAt: submission.createdAt,
    });
  }

  notifySubmissionUpdated(submission: any) {
    this.gateway.broadcastToAdmin('submission:updated', {
      id: submission.id,
      status: submission.status,
      updatedAt: new Date(),
    });
  }

  notifyError(error: string) {
    this.gateway.broadcastToAdmin('error', {
      message: error,
      timestamp: new Date(),
    });
  }
}
