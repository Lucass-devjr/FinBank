import { transactionRepository } from '@/repositories/transaction-repository';
import type { CreateTransactionInput } from '@/schemas/transaction';

export const transactionService = {
  async getAll(
    userId: string,
    options?: { cursor?: string; limit?: number; accountId?: string; type?: string },
  ) {
    return transactionRepository.findAll(userId, options);
  },

  async create(userId: string, input: CreateTransactionInput) {
    return transactionRepository.create({
      ...input,
      date: new Date(input.date),
      userId,
    });
  },

  async delete(id: string, userId: string) {
    return transactionRepository.delete(id, userId);
  },

  async getDashboardData(userId: string) {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    const [totalIncome, totalExpense, recentTransactions, monthlyData, categoryBreakdown] =
      await Promise.all([
        transactionRepository.getTotalByType(userId, 'INCOME', month, year),
        transactionRepository.getTotalByType(userId, 'EXPENSE', month, year),
        transactionRepository.getRecent(userId, 5),
        transactionRepository.getMonthlyTotals(userId, year),
        transactionRepository.getCategoryBreakdown(userId, month, year),
      ]);

    return { totalIncome, totalExpense, recentTransactions, monthlyData, categoryBreakdown };
  },
};
