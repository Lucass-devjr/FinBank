import { budgetRepository } from '@/repositories/budget-repository';
import type { CreateBudgetInput } from '@/schemas/budget';

export const budgetService = {
  async getAll(userId: string, month: number, year: number) {
    return budgetRepository.findAll(userId, month, year);
  },

  async create(userId: string, input: CreateBudgetInput) {
    return budgetRepository.create({ ...input, userId });
  },

  async delete(id: string, userId: string) {
    return budgetRepository.delete(id, userId);
  },
};
