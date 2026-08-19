import { notificationRepository } from '@/repositories/notification-repository';

export const notificationService = {
  async getAll(userId: string) {
    return notificationRepository.findAll(userId);
  },

  async markAsRead(id: string, userId: string) {
    return notificationRepository.markAsRead(id, userId);
  },

  async markAllAsRead(userId: string) {
    return notificationRepository.markAllAsRead(userId);
  },

  async delete(id: string, userId: string) {
    return notificationRepository.delete(id, userId);
  },

  async getUnreadCount(userId: string) {
    return notificationRepository.getUnreadCount(userId);
  },
};
