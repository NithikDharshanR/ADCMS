import { Approval } from '@prisma/client';
import prisma from '../config/prisma';
import { BaseRepository } from './baseRepository';

export class ApprovalRepository extends BaseRepository<Approval> {
  constructor() {
    super(prisma.approval);
  }

  async findPendingByRoleAndDept(roleId: number, departmentId?: number) {
    return this.model.findMany({
      where: {
        status: 'PENDING',
        roleId,
        departmentId: departmentId || null,
      },
      include: {
        request: {
          include: {
            student: {
              include: {
                user: true,
                department: true,
              },
            },
            session: true,
          },
        },
      },
    });
  }

  async findByRequestId(requestId: number) {
    return this.model.findMany({
      where: { requestId },
      include: {
        role: true,
        department: true,
        user: true,
      },
      orderBy: { id: 'asc' },
    });
  }
}

export const approvalRepository = new ApprovalRepository();
