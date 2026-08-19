import { prisma } from '@/lib/prisma';
import type { Prisma } from '@prisma/client';

export const accountRepository = {
  async findAll(userId: string) {
    return prisma.account.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  },

  async findById(id: string, userId: string) {
    return prisma.account.findFirst({
      where: { id, userId },
    });
  },

  async create(data: Prisma.AccountUncheckedCreateInput) {
    return prisma.account.create({ data });
  },

  async update(id: string, userId: string, data: Prisma.AccountUpdateInput) {
    return prisma.account.updateMany({
      where: { id, userId },
      data,
    });
  },

  async delete(id: string, userId: string) {
    return prisma.account.deleteMany({
      where: { id, userId },
    });
  },

  async getTotalBalance(userId: string) {
    const result = await prisma.account.aggregate({
      where: { userId, active: true },
      _sum: { balance: true },
    });
    return result._sum.balance?.toNumber() ?? 0;
  },

  async count(userId: string) {
    return prisma.account.count({ where: { userId, active: true } });
  },
};
