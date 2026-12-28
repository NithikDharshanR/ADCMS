import { User } from '@prisma/client';
import prisma from '../config/prisma';
import { BaseRepository } from './baseRepository';

export class UserRepository extends BaseRepository<User> {
  constructor() {
    super(prisma.user);
  }

  async findByEmail(email: string) {
    return this.model.findUnique({
      where: { email },
      include: {
        roleAssignments: {
          include: {
            role: true,
          },
        },
      },
    });
  }

  async findWithRoles(id: number) {
    return this.model.findUnique({
      where: { id },
      include: {
        roleAssignments: {
          include: {
            role: true,
            department: true,
          },
        },
      },
    });
  }
}

export const userRepository = new UserRepository();
