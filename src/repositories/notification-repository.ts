import { prisma } from '@/lib/prisma';

export const notificationRepository = {
  async findAll(userId: string) {
    return prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  },

  async markAsRead(id: string, userId: string) {
    return prisma.notification.updateMany({
      where: { id, userId },
      data: { read: true },
    });
  },

  async markAllAsRead(userId: string) {
    return prisma.notification.updateMany({
      where: { userId, read: false },
      data: { read: true },
    });
  },

  async delete(id: string, userId: string) {
    return prisma.notification.deleteMany({ where: { id, userId } });
  },

  async getUnreadCount(userId: string) {
    return prisma.notification.count({ where: { userId, read: false } });
  },
};
