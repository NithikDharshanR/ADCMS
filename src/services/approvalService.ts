import prisma from '../config/prisma';
import { approvalRepository } from '../repositories/approvalRepository';
import { AppError, ValidationError, NotFoundError, ForbiddenError } from '../utils/errors';
import { generateDeclarationPDF, PDFData } from '../utils/pdfGenerator';

export class ApprovalService {
  async actionApproval(approvalId: number, userId: number, status: 'APPROVED' | 'REJECTED', remarks?: string) {
    if (status === 'REJECTED' && !remarks) {
      throw new ValidationError('Remarks are mandatory for rejection');
    }

    const approval = await prisma.approval.findUnique({
      where: { id: approvalId },
      include: {
        role: true,
        department: true,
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

    if (!approval) throw new NotFoundError('Approval record not found');

    // Authorization check: User must have the role and department required for this approval
    const userRoleAssignments = await prisma.roleAssignment.findMany({
      where: { userId },
      include: { role: true, department: true }
    });

    const hasPermission = userRoleAssignments.some(ra => 
      (ra.roleId === approval.roleId) && 
      (!approval.departmentId || ra.departmentId === approval.departmentId)
    );

    if (!hasPermission) {
      throw new ForbiddenError('You do not have permission to action this approval');
    }

    return await prisma.$transaction(async (tx) => {
      // 1. Update Approval
      const updatedApproval = await tx.approval.update({
        where: { id: approvalId },
        data: {
          status,
          remarks: remarks || null,
          approverId: userId,
          actionedAt: new Date(),
          updatedAt: new Date(),
        },
      });

      // 2. Update Request Status Logic
      const requestId = approval.requestId;
      const allApprovals = await tx.approval.findMany({
        where: { requestId },
        include: { role: true }
      });

      let newRequestStatus = 'IN_PROGRESS';

      if (allApprovals.some(a => a.status === 'REJECTED')) {
        newRequestStatus = 'REJECTED';
      } else {
        const stage1Roles = ['FACULTY', 'LIBRARY_STAFF', 'FINANCE_STAFF', 'TRANSPORT_STAFF'];
        const stage1Approvals = allApprovals.filter(a => a.role && stage1Roles.includes(a.role.name));
        const hodApproval = allApprovals.find(a => a.role?.name === 'HOD');

        const stage1Complete = stage1Approvals.every(a => a.status === 'APPROVED' || a.status === 'NOT_APPLICABLE');
        const hodComplete = hodApproval ? (hodApproval.status === 'APPROVED' || hodApproval.status === 'NOT_APPLICABLE') : true;

        if (stage1Complete && hodComplete) {
          newRequestStatus = 'APPROVED_BY_HOD';
        } else if (stage1Complete) {
          newRequestStatus = 'APPROVED_PENDING_HOD';
        } else {
          newRequestStatus = 'IN_PROGRESS';
        }
      }

      await tx.request.update({
        where: { id: requestId },
        data: { status: newRequestStatus, updatedAt: new Date() }
      });

      // 3. Trigger PDF Generation if status is APPROVED_BY_HOD
      if (newRequestStatus === 'APPROVED_BY_HOD') {
        const request = approval.request;
        const student = request.student;
        
        // Fetch all approvals with details for PDF
        const approvalsWithDetails = await tx.approval.findMany({
          where: { requestId },
          include: {
            role: true,
            department: true,
            user: true,
          }
        });

        const hodApprovalDetail = approvalsWithDetails.find(a => a.role?.name === 'HOD');

        const pdfData: PDFData = {
          studentName: `${student.user.firstName} ${student.user.lastName}`,
          rollNo: student.rollNo,
          department: student.department.name,
          requestType: request.type,
          sessionName: request.session?.name || 'N/A',
          hodName: hodApprovalDetail?.user ? `${hodApprovalDetail.user.firstName} ${hodApprovalDetail.user.lastName}` : undefined,
          issueDate: new Date().toLocaleDateString(),
          approvals: approvalsWithDetails.map(app => ({
            role: app.role?.name || 'Staff',
            department: app.department?.name || 'N/A',
            approverName: app.user ? `${app.user.firstName} ${app.user.lastName}` : 'N/A',
            status: app.status,
            date: app.actionedAt ? app.actionedAt.toLocaleDateString() : 'N/A'
          }))
        };

        const filePath = await generateDeclarationPDF(pdfData, requestId);
        
        await tx.request.update({
          where: { id: requestId },
          data: { declarationPath: filePath }
        });
      }

      return { message: `Request ${status.toLowerCase()} successfully`, newRequestStatus };
    });
  }

  async getPendingApprovals(userId: number, roles: string[]) {
    const userRoleAssignments = await prisma.roleAssignment.findMany({
      where: { userId },
      include: { role: true, department: true }
    });

    if (roles.includes('PRINCIPAL')) {
      // Principal sees all requests
      const requests = await prisma.request.findMany({
        include: {
          student: {
            include: { user: true, department: true }
          },
          session: true,
        },
        orderBy: { createdAt: 'desc' }
      });

      return requests.map(r => ({
        id: r.id,
        requestId: r.id,
        status: r.status,
        studentName: `${r.student.user.firstName} ${r.student.user.lastName}`,
        studentEmail: r.student.user.email,
        rollNo: r.student.rollNo,
        department: r.student.department.name,
        requestStatus: r.status,
        requestType: r.type,
        createdAt: r.createdAt
      }));
    }

    // For other staff, find pending approvals they are authorized for
    const results = [];
    for (const ra of userRoleAssignments) {
      const pending = await approvalRepository.findPendingByRoleAndDept(ra.roleId, ra.departmentId || undefined);
      
      // Filter based on request status (HOD only sees if stage 1 is complete)
      const filtered = pending.filter(a => {
        if (ra.role.name === 'HOD') {
          return a.request.status === 'APPROVED_PENDING_HOD';
        }
        return ['PENDING', 'IN_PROGRESS'].includes(a.request.status);
      });

      results.push(...filtered);
    }

    // Deduplicate and format
    const uniqueApprovals = Array.from(new Map(results.map(a => [a.id, a])).values());

    return uniqueApprovals.map(a => ({
      id: a.id,
      requestId: a.requestId,
      status: a.status,
      studentName: `${a.request.student.user.firstName} ${a.request.student.user.lastName}`,
      studentEmail: a.request.student.user.email,
      rollNo: a.request.student.rollNo,
      department: a.request.student.department.name,
      role: a.role?.name,
      requestStatus: a.request.status,
      requestType: a.request.type,
      createdAt: a.request.createdAt
    }));
  }

  async getApprovalsByRequestId(requestId: number) {
    return approvalRepository.findByRequestId(requestId);
  }

  async bulkActionApprovals(rows: any[], approverId: number) {
    const results = { success: 0, failed: 0, errors: [] as string[] };

    for (const row of rows) {
      try {
        const student = await prisma.student.findUnique({
          where: { rollNo: row.Roll_No },
          include: { user: true }
        });

        if (!student) {
          results.failed++;
          results.errors.push(`Student with Roll_No ${row.Roll_No} not found`);
          continue;
        }

        const request = await prisma.request.findFirst({
          where: {
            studentId: student.id,
            status: { in: ['PENDING', 'IN_PROGRESS', 'REJECTED'] }
          }
        });

        if (!request) {
          results.failed++;
          results.errors.push(`No active request found for student ${row.Roll_No}`);
          continue;
        }

        const userRoleAssignments = await prisma.roleAssignment.findMany({
          where: { userId: approverId },
          include: { role: true }
        });

        const roleIds = userRoleAssignments.map(ra => ra.roleId);

        const approval = await prisma.approval.findFirst({
          where: {
            requestId: request.id,
            OR: [
              { approverId: approverId },
              { roleId: { in: roleIds } }
            ]
          }
        });

        if (!approval) {
          results.failed++;
          results.errors.push(`No pending approval found for you for student ${row.Roll_No}`);
          continue;
        }

        await this.actionApproval(approval.id, approverId, row.Status, row.Remarks);
        results.success++;
      } catch (err: any) {
        results.failed++;
        results.errors.push(`Error processing Roll_No ${row.Roll_No}: ${err.message}`);
      }
    }

    return results;
  }
}

export const approvalService = new ApprovalService();
