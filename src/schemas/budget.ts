import { z } from 'zod/v4';

export const createBudgetSchema = z.object({
  category: z.string().min(1, 'Categoria obrigatoria').max(50),
  amount: z.number().positive('Valor deve ser positivo'),
  month: z.number().int().min(1).max(12),
  year: z.number().int().min(2020).max(2100),
});

export type CreateBudgetInput = z.infer<typeof createBudgetSchema>;
