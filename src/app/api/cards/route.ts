import { NextResponse } from 'next/server';
import { getUser } from '@/lib/supabase/server';
import { cardService } from '@/services/card-service';
import { createCardSchema } from '@/schemas/card';
import { rateLimit } from '@/utils/rate-limit';

export async function GET() {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });

  const { allowed } = rateLimit(user.id);
  if (!allowed) return NextResponse.json({ error: 'Limite de requisicoes' }, { status: 429 });

  const cards = await cardService.getAll(user.id);
  return NextResponse.json({ data: cards });
}

export async function POST(request: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });

  const { allowed } = rateLimit(user.id);
  if (!allowed) return NextResponse.json({ error: 'Limite de requisicoes' }, { status: 429 });

  const body = await request.json();
  const parsed = createCardSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Dados invalidos' }, { status: 400 });
  }

  const card = await cardService.create(user.id, parsed.data);
  return NextResponse.json({ data: card }, { status: 201 });
}
