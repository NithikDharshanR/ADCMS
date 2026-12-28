import prisma from '../config/prisma';
import { requestRepository } from '../repositories/requestRepository';
import { AppError, ValidationError, NotFoundError, ForbiddenError } from '../utils/errors';
import { Prisma } from '@prisma/client';

export type Request = Prisma.RequestGetPayload<{
  include: {
    student: {
      include: { user: true, department: true }
    },
    session: true,
    approvals: {
      include: { role: true, department: true, user: true }
    }
  }
}>;

export type Approval = Prisma.ApprovalGetPayload<{
  include: {
    role: true,
    department: true,
    user: true
  }
}>;

export class RequestService {
  async createRequest(userId: number, sessionId: number | null, requestType: string) {
    // 1. Get student details
    const student = await prisma.student.findFirst({
      where: { userId },
      include: { department: true }
    });

    if (!student) {
      throw new ForbiddenError('Only students can create clearance requests');
    }

    // 2. Prevent duplicate active requests of the same type
    const activeRequest = await prisma.request.findFirst({
      where: {
        studentId: student.id,
        type: requestType,
        status: { in: ['PENDING', 'IN_PROGRESS'] }
      }
    });

    if (activeRequest) {
      throw new ValidationError(`You already have an active ${requestType?.replace('_', ' ') || 'clearance'} request`);
    }

    // 3. Use Transaction
    return await prisma.$transaction(async (tx) => {
      // 4. Create Request
      const request = await tx.request.create({
        data: {
          studentId: student.id,
          sessionId: sessionId || null,
          type: requestType,
          status: 'PENDING',
        }
      });

      // 5. Define Approvals
      const approvalEntries: { deptName?: string; roleName?: string }[] = [
        { deptName: 'Library', roleName: 'LIBRARY_STAFF' },
        { deptName: 'Finance', roleName: 'FINANCE_STAFF' }
      ];

      if (student.usesTransport) {
        approvalEntries.push({ deptName: 'Transport', roleName: 'TRANSPORT_STAFF' });
      }

      if (student.department.name) {
        approvalEntries.push({ deptName: student.department.name, roleName: 'FACULTY' });
        approvalEntries.push({ deptName: student.department.name, roleName: 'HOD' });
      }

      // 6. Insert Approvals
      for (const entry of approvalEntries) {
        const dept = entry.deptName ? await tx.department.findUnique({ where: { name: entry.deptName } }) : null;
        const role = entry.roleName ? await tx.role.findUnique({ where: { name: entry.roleName } }) : null;

        await tx.approval.create({
          data: {
            requestId: request.id,
            departmentId: dept?.id || null,
            roleId: role?.id || null,
            status: 'PENDING',
          }
        });
      }

      return request;
    });
  }

  async getMyRequests(userId: number) {
    const student = await prisma.student.findFirst({ where: { userId } });
    if (!student) return [];
    return requestRepository.findByStudentId(student.id);
  }

  async getRequestById(id: number, userId: number, roles: string[]) {
    const request = await requestRepository.findWithDetails(id);
    if (!request) {
      throw new NotFoundError('Request not found');
    }

    // Authorization check: student can only see their own, staff can see if they are involved
    const isOwner = request.student.userId === userId;
    const isStaff = roles.some(r => r !== 'STUDENT');

    if (!isOwner && !isStaff) {
      throw new ForbiddenError();
    }

    return request;
  }

  async reapplyRequest(id: number, userId: number) {
    const request = await prisma.request.findUnique({
      where: { id },
      include: { student: true }
    });

    if (!request) throw new NotFoundError('Request not found');
    if (request.student.userId !== userId) throw new ForbiddenError();
    if (request.status !== 'REJECTED') throw new ValidationError('Only rejected requests can be reapplied');

    return await prisma.$transaction(async (tx) => {
      await tx.approval.updateMany({
        where: { requestId: id, status: 'REJECTED' },
        data: {
          status: 'PENDING',
          remarks: null,
          actionedAt: null,
          approverId: null,
        }
      });

      return tx.request.update({
        where: { id },
        data: {
          status: 'IN_PROGRESS',
          updatedAt: new Date(),
        }
      });
    });
  }

  async getAllRequests(userId: number, roles: string[]) {
    const where: any = {};
    
    if (roles.includes('HOD') && !roles.includes('ADMIN') && !roles.includes('SUPER_ADMIN')) {
      const hodAssignment = await prisma.roleAssignment.findFirst({
        where: { userId, role: { name: 'HOD' } }
      });
      if (hodAssignment?.departmentId) {
        where.student = { departmentId: hodAssignment.departmentId };
      }
    }

    const requests = await prisma.request.findMany({
      where,
      include: {
        student: {
          include: { user: true, department: true }
        },
        session: true,
      },
      orderBy: { createdAt: 'desc' }
    });

    return requests.map(r => ({
      ...r,
      studentName: `${r.student.user.firstName} ${r.student.user.lastName}`,
      studentEmail: r.student.user.email,
      rollNo: r.student.rollNo,
      departmentName: r.student.department.name,
      sessionName: r.session?.name || 'N/A'
    }));
  }
}

export const requestService = new RequestService();
