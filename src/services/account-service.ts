import { accountRepository } from '@/repositories/account-repository';
import type { CreateAccountInput, UpdateAccountInput } from '@/schemas/account';

export const accountService = {
  async getAll(userId: string) {
    return accountRepository.findAll(userId);
  },

  async getById(id: string, userId: string) {
    const account = await accountRepository.findById(id, userId);
    if (!account) throw new Error('Conta nao encontrada');
    return account;
  },

  async create(userId: string, input: CreateAccountInput) {
    return accountRepository.create({ ...input, userId });
  },

  async update(id: string, userId: string, input: UpdateAccountInput) {
    await accountRepository.update(id, userId, input);
    return accountRepository.findById(id, userId);
  },

  async delete(id: string, userId: string) {
    return accountRepository.delete(id, userId);
  },

  async getDashboardData(userId: string) {
    const totalBalance = await accountRepository.getTotalBalance(userId);
    const count = await accountRepository.count(userId);
    return { totalBalance, accountCount: count };
  },
};
