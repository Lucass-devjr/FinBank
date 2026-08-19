import { NextResponse } from 'next/server';
import { getUser } from '@/lib/supabase/server';
import { accountService } from '@/services/account-service';
import { updateAccountSchema } from '@/schemas/account';
import { rateLimit } from '@/utils/rate-limit';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });

  const { id } = await params;
  const account = await accountService.getById(id, user.id);
  return NextResponse.json({ data: account });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });

  const { allowed } = rateLimit(user.id);
  if (!allowed) return NextResponse.json({ error: 'Limite de requisicoes' }, { status: 429 });

  const { id } = await params;
  const body = await request.json();
  const parsed = updateAccountSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Dados invalidos' }, { status: 400 });
  }

  const account = await accountService.update(id, user.id, parsed.data);
  return NextResponse.json({ data: account });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });

  const { id } = await params;
  await accountService.delete(id, user.id);
  return NextResponse.json({ data: { success: true } });
}
