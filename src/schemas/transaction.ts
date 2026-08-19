import { z } from 'zod/v4';

export const createTransactionSchema = z.object({
  description: z.string().min(1, 'Descricao obrigatoria').max(200),
  amount: z.number().positive('Valor deve ser positivo'),
  type: z.enum(['INCOME', 'EXPENSE', 'TRANSFER']),
  category: z.string().min(1, 'Categoria obrigatoria').max(50),
  date: z.string().min(1, 'Data obrigatoria'),
  notes: z.string().max(500).optional(),
  accountId: z.uuid('ID da conta invalido'),
});

export type CreateTransactionInput = z.infer<typeof createTransactionSchema>;
