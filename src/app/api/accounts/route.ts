import { NextResponse } from 'next/server';
import { getUser } from '@/lib/supabase/server';
import { accountService } from '@/services/account-service';
import { createAccountSchema } from '@/schemas/account';
import { rateLimit } from '@/utils/rate-limit';

export async function GET() {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });

  const { allowed } = rateLimit(user.id);
  if (!allowed) return NextResponse.json({ error: 'Limite de requisicoes' }, { status: 429 });

  const accounts = await accountService.getAll(user.id);
  return NextResponse.json({ data: accounts });
}

export async function POST(request: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });

  const { allowed } = rateLimit(user.id);
  if (!allowed) return NextResponse.json({ error: 'Limite de requisicoes' }, { status: 429 });

  const body = await request.json();
  const parsed = createAccountSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Dados invalidos' }, { status: 400 });
  }

  const account = await accountService.create(user.id, parsed.data);
  return NextResponse.json({ data: account }, { status: 201 });
}
