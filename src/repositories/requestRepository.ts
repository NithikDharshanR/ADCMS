import { Request } from '@prisma/client';
import prisma from '../config/prisma';
import { BaseRepository } from './baseRepository';

export class RequestRepository extends BaseRepository<Request> {
  constructor() {
    super(prisma.request);
  }

  async findByStudentId(studentId: number) {
    return this.model.findMany({
      where: { studentId },
      include: {
        session: true,
        approvals: {
          include: {
            role: true,
            department: true,
            user: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findWithDetails(id: number) {
    return this.model.findUnique({
      where: { id },
      include: {
        student: {
          include: {
            user: true,
            department: true,
          },
        },
        session: true,
        approvals: {
          include: {
            role: true,
            department: true,
            user: true,
          },
        },
      },
    });
  }
}

export const requestRepository = new RequestRepository();
