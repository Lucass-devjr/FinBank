import { NextResponse } from 'next/server';
import { getUser } from '@/lib/supabase/server';
import { cardService } from '@/services/card-service';

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });

  const { id } = await params;
  await cardService.delete(id, user.id);
  return NextResponse.json({ data: { success: true } });
}
