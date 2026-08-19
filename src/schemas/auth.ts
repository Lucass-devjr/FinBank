import { z } from 'zod/v4';

export const loginSchema = z.object({
  email: z.email('Email invalido'),
  password: z.string().min(6, 'Senha deve ter no minimo 6 caracteres'),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  fullName: z.string().min(2, 'Nome deve ter no minimo 2 caracteres').max(100),
  email: z.email('Email invalido'),
  password: z.string().min(6, 'Senha deve ter no minimo 6 caracteres'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
