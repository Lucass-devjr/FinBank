import { prisma } from '@/lib/prisma';
import type { Prisma } from '@prisma/client';

export const cardRepository = {
  async findAll(userId: string) {
    return prisma.card.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  },

  async findById(id: string, userId: string) {
    return prisma.card.findFirst({ where: { id, userId } });
  },

  async create(data: Prisma.CardUncheckedCreateInput) {
    return prisma.card.create({ data });
  },

  async update(id: string, userId: string, data: Prisma.CardUpdateInput) {
    return prisma.card.updateMany({ where: { id, userId }, data });
  },

  async delete(id: string, userId: string) {
    return prisma.card.deleteMany({ where: { id, userId } });
  },

  async count(userId: string) {
    return prisma.card.count({ where: { userId, active: true } });
  },
};
