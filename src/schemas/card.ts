import { z } from 'zod/v4';

export const createCardSchema = z.object({
  name: z.string().min(1, 'Nome obrigatorio').max(50),
  lastDigits: z.string().length(4, 'Ultimos 4 digitos'),
  brand: z.string().min(1).max(20),
  cardLimit: z.number().positive('Limite deve ser positivo'),
  dueDay: z.number().int().min(1).max(31),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#1E40AF'),
});

export type CreateCardInput = z.infer<typeof createCardSchema>;
