import prisma from '../config/prisma';
import { userRepository } from '../repositories/userRepository';
import { AppError, ValidationError, NotFoundError } from '../utils/errors';
import bcrypt from 'bcryptjs';
import { Prisma } from '@prisma/client';

export type User = Prisma.UserGetPayload<{
  include: {
    roleAssignments: {
      include: { role: true, department: true }
    },
    students: {
      include: { department: true }
    }
  }
}>;

export class UserService {
  async getUsers() {
    return prisma.user.findMany({
      include: {
        roleAssignments: {
          include: { role: true, department: true }
        },
        students: {
          include: { department: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async createUser(data: { email: string; password_hash: string; firstName: string; lastName: string; role: string; departmentId?: number }) {
    const existingUser = await userRepository.findByEmail(data.email);
    if (existingUser) {
      throw new ValidationError('User already exists');
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(data.password_hash, salt);

    return await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: data.email,
          passwordHash: hashedPassword,
          firstName: data.firstName,
          lastName: data.lastName,
        }
      });

      const role = await tx.role.findUnique({ where: { name: data.role } });
      if (!role) throw new ValidationError('Invalid role');

      await tx.roleAssignment.create({
        data: {
          userId: user.id,
          roleId: role.id,
          departmentId: data.departmentId || null,
        }
      });

      return user;
    });
  }

  async getUserById(id: number) {
    const user = await userRepository.findById(id);
    if (!user) throw new NotFoundError('User not found');
    return user;
  }

  async updateUser(id: number, data: Partial<{ firstName: string; lastName: string; isActive: boolean }>) {
    const user = await userRepository.findById(id);
    if (!user) throw new NotFoundError('User not found');

    return prisma.user.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      }
    });
  }

  async deleteUser(id: number) {
    const user = await userRepository.findById(id);
    if (!user) throw new NotFoundError('User not found');

    return await prisma.$transaction(async (tx) => {
      await tx.roleAssignment.deleteMany({ where: { userId: id } });
      await tx.student.deleteMany({ where: { userId: id } });
      return tx.user.delete({ where: { id } });
    });
  }
}

export const userService = new UserService();
