import { cardRepository } from '@/repositories/card-repository';
import type { CreateCardInput } from '@/schemas/card';

export const cardService = {
  async getAll(userId: string) {
    return cardRepository.findAll(userId);
  },

  async getById(id: string, userId: string) {
    const card = await cardRepository.findById(id, userId);
    if (!card) throw new Error('Cartao nao encontrado');
    return card;
  },

  async create(userId: string, input: CreateCardInput) {
    return cardRepository.create({ ...input, userId });
  },

  async delete(id: string, userId: string) {
    return cardRepository.delete(id, userId);
  },

  async getCount(userId: string) {
    return cardRepository.count(userId);
  },
};
