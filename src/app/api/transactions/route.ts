import { NextResponse } from 'next/server';
import { getUser } from '@/lib/supabase/server';
import { transactionService } from '@/services/transaction-service';
import { createTransactionSchema } from '@/schemas/transaction';
import { rateLimit } from '@/utils/rate-limit';

export async function GET(request: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });

  const { allowed } = rateLimit(user.id);
  if (!allowed) return NextResponse.json({ error: 'Limite de requisicoes' }, { status: 429 });

  const { searchParams } = new URL(request.url);
  const cursor = searchParams.get('cursor') ?? undefined;
  const limit = Number(searchParams.get('limit')) || 20;
  const accountId = searchParams.get('accountId') ?? undefined;
  const type = searchParams.get('type') ?? undefined;

  const result = await transactionService.getAll(user.id, { cursor, limit, accountId, type });
  return NextResponse.json({ data: result });
}

export async function POST(request: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });

  const { allowed } = rateLimit(user.id);
  if (!allowed) return NextResponse.json({ error: 'Limite de requisicoes' }, { status: 429 });

  const body = await request.json();
  const parsed = createTransactionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Dados invalidos' }, { status: 400 });
  }

  const transaction = await transactionService.create(user.id, parsed.data);
  return NextResponse.json({ data: transaction }, { status: 201 });
}
