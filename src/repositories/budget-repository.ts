import { prisma } from '@/lib/prisma';
import type { Prisma } from '@prisma/client';

export const budgetRepository = {
  async findAll(userId: string, month: number, year: number) {
    return prisma.budget.findMany({
      where: { userId, month, year },
      orderBy: { category: 'asc' },
    });
  },

  async create(data: Prisma.BudgetUncheckedCreateInput) {
    return prisma.budget.create({ data });
  },

  async update(id: string, userId: string, data: Prisma.BudgetUpdateInput) {
    return prisma.budget.updateMany({ where: { id, userId }, data });
  },

  async delete(id: string, userId: string) {
    return prisma.budget.deleteMany({ where: { id, userId } });
  },
};
