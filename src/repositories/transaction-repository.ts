import { prisma } from '@/lib/prisma';
import type { Prisma } from '@prisma/client';

export const transactionRepository = {
  async findAll(
    userId: string,
    options?: { cursor?: string; limit?: number; accountId?: string; type?: string },
  ) {
    const limit = options?.limit ?? 20;
    const where: Prisma.TransactionWhereInput = { userId };
    if (options?.accountId) where.accountId = options.accountId;
    if (options?.type) where.type = options.type as Prisma.EnumTransactionTypeFilter;

    const transactions = await prisma.transaction.findMany({
      where,
      include: { account: { select: { id: true, name: true, color: true } } },
      orderBy: { date: 'desc' },
      take: limit + 1,
      ...(options?.cursor ? { cursor: { id: options.cursor }, skip: 1 } : {}),
    });

    const hasMore = transactions.length > limit;
    const data = hasMore ? transactions.slice(0, limit) : transactions;
    const nextCursor = hasMore ? data[data.length - 1]?.id : null;

    return { data, cursor: nextCursor, hasMore };
  },

  async create(data: Prisma.TransactionUncheckedCreateInput) {
    return prisma.transaction.create({
      data,
      include: { account: { select: { id: true, name: true, color: true } } },
    });
  },

  async delete(id: string, userId: string) {
    return prisma.transaction.deleteMany({ where: { id, userId } });
  },

  async getMonthlyTotals(userId: string, year: number) {
    const start = new Date(year, 0, 1);
    const end = new Date(year + 1, 0, 1);

    const transactions = await prisma.transaction.findMany({
      where: { userId, date: { gte: start, lt: end } },
      select: { amount: true, type: true, date: true },
    });

    const months = Array.from({ length: 12 }, (_, i) => ({
      month: new Date(year, i).toLocaleDateString('pt-BR', { month: 'short' }),
      income: 0,
      expense: 0,
    }));

    transactions.forEach((t) => {
      const monthIndex = new Date(t.date).getMonth();
      const amount = t.amount.toNumber();
      if (t.type === 'INCOME') {
        months[monthIndex].income += amount;
      } else if (t.type === 'EXPENSE') {
        months[monthIndex].expense += amount;
      }
    });

    return months;
  },

  async getCategoryBreakdown(userId: string, month: number, year: number) {
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 1);

    const transactions = await prisma.transaction.findMany({
      where: { userId, type: 'EXPENSE', date: { gte: start, lt: end } },
      select: { category: true, amount: true },
    });

    const categories = new Map<string, number>();
    transactions.forEach((t) => {
      const current = categories.get(t.category) ?? 0;
      categories.set(t.category, current + t.amount.toNumber());
    });

    const result: { category: string; amount: number }[] = [];
    categories.forEach((amount, category) => {
      result.push({ category, amount });
    });
    return result.sort((a, b) => b.amount - a.amount);
  },

  async getTotalByType(userId: string, type: 'INCOME' | 'EXPENSE', month: number, year: number) {
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 1);

    const result = await prisma.transaction.aggregate({
      where: { userId, type, date: { gte: start, lt: end } },
      _sum: { amount: true },
    });
    return result._sum.amount?.toNumber() ?? 0;
  },

  async getRecent(userId: string, limit = 5) {
    return prisma.transaction.findMany({
      where: { userId },
      include: { account: { select: { id: true, name: true, color: true } } },
      orderBy: { date: 'desc' },
      take: limit,
    });
  },
};
