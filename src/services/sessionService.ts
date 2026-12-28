import prisma from '../config/prisma';
import { AppError, ValidationError, NotFoundError, ForbiddenError } from '../utils/errors';
import * as XLSX from 'xlsx';
import { Prisma } from '@prisma/client';

export type Session = Prisma.SessionGetPayload<{
  include: {
    _count: {
      select: {
        requests: true
      }
    }
  }
}>;

export class SessionService {
  async getSessions() {
    return prisma.session.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: {
            requests: {
              where: { type: 'EXAM_SESSION' }
            }
          }
        }
      }
    });
  }

  async createSession(data: { name: string; startDate: Date; endDate: Date }) {
    const duplicate = await prisma.session.findUnique({ where: { name: data.name } });
    if (duplicate) {
      throw new ValidationError('Session name already exists');
    }

    return prisma.session.create({
      data: {
        ...data,
        isActive: true,
      }
    });
  }

  async getSessionById(id: number) {
    const session = await prisma.session.findUnique({
      where: { id },
      include: {
        requests: {
          where: { type: 'EXAM_SESSION' },
          include: {
            student: {
              include: { user: true }
            }
          }
        }
      }
    });

    if (!session) throw new NotFoundError('Session not found');
    return session;
  }

  async updateSession(id: number, data: Partial<{ name: string; startDate: Date; endDate: Date; isActive: boolean }>) {
    const session = await prisma.session.findUnique({ where: { id } });
    if (!session) throw new NotFoundError('Session not found');

    return prisma.session.update({
      where: { id },
      data
    });
  }

  private async getDepartmentForRole(tx: Prisma.TransactionClient, roleName: string) {
    const prefix = roleName.split('_')[0];
    const deptName = prefix.charAt(0) + prefix.slice(1).toLowerCase();
    return tx.department.findUnique({ where: { name: deptName } });
  }

  async enrollStudents(sessionId: number, studentLoginIds: string[], hodUserId: number) {
    const hodAssignment = await prisma.roleAssignment.findFirst({
      where: { userId: hodUserId, role: { name: 'HOD' } },
      include: { department: true }
    });

    if (!hodAssignment) throw new ForbiddenError('Only HODs can enroll students');

    const results = { success: 0, failed: 0, errors: [] as string[] };

    await prisma.$transaction(async (tx) => {
      for (const loginId of studentLoginIds) {
        const student = await tx.student.findFirst({
          where: { user: { email: loginId } },
          include: { user: true, department: true }
        });

        if (!student) {
          results.failed++;
          results.errors.push(`Student with Login ID ${loginId} not found`);
          continue;
        }

        const existing = await tx.request.findFirst({
          where: { studentId: student.id, sessionId }
        });

        if (existing) continue;

        const request = await tx.request.create({
          data: {
            studentId: student.id,
            sessionId,
            type: 'EXAM_SESSION',
            status: 'PENDING',
          }
        });

        // Create standard approvals
        const standardRoles = ['LIBRARY_STAFF', 'FINANCE_STAFF'];
        if (student.usesTransport) standardRoles.push('TRANSPORT_STAFF');

        for (const roleName of standardRoles) {
          const role = await tx.role.findUnique({ where: { name: roleName } });
          const dept = await this.getDepartmentForRole(tx, roleName);
          
          if (role) {
            await tx.approval.create({
              data: {
                requestId: request.id,
                departmentId: dept?.id || null,
                roleId: role.id,
                status: 'PENDING',
              }
            });
          }
        }

        // Faculty Approvals
        const facultyRole = await tx.role.findUnique({ where: { name: 'FACULTY' } });
        if (facultyRole) {
          const assignments = await tx.roleAssignment.findMany({
            where: { sessionId, roleId: facultyRole.id, departmentId: student.departmentId }
          });

          if (assignments.length > 0) {
            for (const assign of assignments) {
              await tx.approval.create({
                data: {
                  requestId: request.id,
                  departmentId: student.departmentId,
                  roleId: facultyRole.id,
                  approverId: assign.userId,
                  subject: assign.subject,
                  status: 'PENDING',
                }
              });
            }
          } else {
            await tx.approval.create({
              data: {
                requestId: request.id,
                departmentId: student.departmentId,
                roleId: facultyRole.id,
                status: 'PENDING',
              }
            });
          }
        }

        // HOD Approval
        const hodRole = await tx.role.findUnique({ where: { name: 'HOD' } });
        if (hodRole) {
          await tx.approval.create({
            data: {
              requestId: request.id,
              departmentId: student.departmentId,
              roleId: hodRole.id,
              status: 'PENDING',
            }
          });
        }

        results.success++;
      }
    });

    return results;
  }

  async processHODExcel(buffer: Buffer, hodUserId: number) {
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];

    if (data.length < 3) {
      throw new ValidationError('Excel file must contain session name in first row and data starting from third row');
    }

    const sessionName = String(data[0][0]).trim();
    const session = await prisma.session.findUnique({ where: { name: sessionName } });
    if (!session) throw new NotFoundError(`Session '${sessionName}' not found`);

    const hodAssignment = await prisma.roleAssignment.findFirst({
      where: { userId: hodUserId, role: { name: 'HOD' } },
      include: { department: true }
    });

    if (!hodAssignment) throw new ForbiddenError('Only HODs can upload enrollment Excel');

    const results = { success: 0, failed: 0, errors: [] as string[] };
    console.log(`Processing HOD Excel for session: ${sessionName}, HOD: ${hodUserId}`);

    await prisma.$transaction(async (tx) => {
      const facultyRole = await tx.role.findUnique({ where: { name: 'FACULTY' } });
      const hodRole = await tx.role.findUnique({ where: { name: 'HOD' } });

      for (let i = 2; i < data.length; i++) {
        const row = data[i];
        if (!row || row.length < 4) {
          console.log(`Row ${i + 1} is empty or too short`);
          continue;
        }

        const facultyUserId = Number(row[1]);
        const studentLoginIdsStr = String(row[2] || '').trim();
        const subjectName = String(row[3] || '').trim();

        if (!facultyUserId || !subjectName || !studentLoginIdsStr) {
          console.log(`Row ${i + 1} missing data: facultyUserId=${facultyUserId}, subjectName=${subjectName}, studentLoginIdsStr=${studentLoginIdsStr}`);
          results.failed++;
          results.errors.push(`Row ${i + 1}: Missing required data`);
          continue;
        }

        // 1. Assign Faculty to Subject
        if (facultyRole) {
          const existingAssign = await tx.roleAssignment.findFirst({
            where: {
              userId: facultyUserId,
              roleId: facultyRole.id,
              departmentId: hodAssignment.departmentId,
              sessionId: session.id,
              subject: subjectName
            }
          });

          if (!existingAssign) {
            await tx.roleAssignment.create({
              data: {
                userId: facultyUserId,
                roleId: facultyRole.id,
                departmentId: hodAssignment.departmentId!,
                sessionId: session.id,
                subject: subjectName
              }
            });
          }
        }

        // 2. Process Students
        const loginIds = studentLoginIdsStr.split(',').map(s => s.trim()).filter(s => s !== '');
        for (const loginId of loginIds) {
          const student = await tx.student.findFirst({
            where: { user: { email: loginId } },
            include: { user: true, department: true }
          });

          if (!student) {
            results.failed++;
            results.errors.push(`Row ${i + 1}: Student ${loginId} not found`);
            continue;
          }

          let request = await tx.request.findFirst({
            where: { studentId: student.id, sessionId: session.id }
          });

          if (!request) {
            request = await tx.request.create({
              data: {
                studentId: student.id,
                sessionId: session.id,
                type: 'EXAM_SESSION',
                status: 'PENDING',
              }
            });

            // Standard Approvals
            const standardRoles = ['LIBRARY_STAFF', 'FINANCE_STAFF'];
            if (student.usesTransport) standardRoles.push('TRANSPORT_STAFF');

            for (const roleName of standardRoles) {
              const role = await tx.role.findUnique({ where: { name: roleName } });
              const dept = await this.getDepartmentForRole(tx, roleName);
              if (role) {
                await tx.approval.create({
                  data: {
                    requestId: request.id,
                    departmentId: dept?.id || null,
                    roleId: role.id,
                    status: 'PENDING',
                  }
                });
              }
            }

            // HOD Approval
            if (hodRole) {
              await tx.approval.create({
                data: {
                  requestId: request.id,
                  departmentId: student.departmentId,
                  roleId: hodRole.id,
                  status: 'PENDING',
                }
              });
            }
          }

          // Faculty Approval for this specific subject
          if (facultyRole) {
            const existingFacultyApp = await tx.approval.findFirst({
              where: { requestId: request.id, approverId: facultyUserId, subject: subjectName }
            });

            if (!existingFacultyApp) {
              await tx.approval.create({
                data: {
                  requestId: request.id,
                  departmentId: student.departmentId,
                  roleId: facultyRole.id,
                  approverId: facultyUserId,
                  subject: subjectName,
                  status: 'PENDING',
                }
              });
            }
          }
          results.success++;
        }
      }
    });

    return results;
  }

  async assignRoles(sessionId: number, assignments: { userId: number; roleName: string; departmentId: number; subject: string }[]) {
    const session = await prisma.session.findUnique({ where: { id: sessionId } });
    if (!session) throw new NotFoundError('Session not found');

    const results = { success: 0, failed: 0 };

    await prisma.$transaction(async (tx) => {
      for (const assign of assignments) {
        const role = await tx.role.findUnique({ where: { name: assign.roleName } });
        if (!role) continue;

        // Check if assignment already exists
        const existing = await tx.roleAssignment.findFirst({
          where: {
            userId: assign.userId,
            roleId: role.id,
            departmentId: assign.departmentId,
            sessionId,
            subject: assign.subject
          }
        });

        if (!existing) {
          await tx.roleAssignment.create({
            data: {
              userId: assign.userId,
              roleId: role.id,
              departmentId: assign.departmentId,
              sessionId,
              subject: assign.subject
            }
          });
          results.success++;
        }
      }
    });

    return results;
  }
}

export const sessionService = new SessionService();
