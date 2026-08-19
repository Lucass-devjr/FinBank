import { z } from 'zod/v4';

export const createAccountSchema = z.object({
  name: z.string().min(1, 'Nome obrigatorio').max(50),
  type: z.enum(['CHECKING', 'SAVINGS', 'INVESTMENT', 'CREDIT']),
  balance: z.number().default(0),
  currency: z.string().length(3).default('BRL'),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#3B82F6'),
});

export type CreateAccountInput = z.infer<typeof createAccountSchema>;

export const updateAccountSchema = createAccountSchema.partial();
export type UpdateAccountInput = z.infer<typeof updateAccountSchema>;
