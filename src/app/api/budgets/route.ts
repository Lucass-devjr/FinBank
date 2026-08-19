import { NextResponse } from 'next/server';
import { getUser } from '@/lib/supabase/server';
import { budgetService } from '@/services/budget-service';
import { createBudgetSchema } from '@/schemas/budget';
import { rateLimit } from '@/utils/rate-limit';

export async function GET(request: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });

  const { allowed } = rateLimit(user.id);
  if (!allowed) return NextResponse.json({ error: 'Limite de requisicoes' }, { status: 429 });

  const { searchParams } = new URL(request.url);
  const month = Number(searchParams.get('month')) || new Date().getMonth() + 1;
  const year = Number(searchParams.get('year')) || new Date().getFullYear();

  const budgets = await budgetService.getAll(user.id, month, year);
  return NextResponse.json({ data: budgets });
}

export async function POST(request: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });

  const { allowed } = rateLimit(user.id);
  if (!allowed) return NextResponse.json({ error: 'Limite de requisicoes' }, { status: 429 });

  const body = await request.json();
  const parsed = createBudgetSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Dados invalidos' }, { status: 400 });
  }

  const budget = await budgetService.create(user.id, parsed.data);
  return NextResponse.json({ data: budget }, { status: 201 });
}
