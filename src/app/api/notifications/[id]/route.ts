import { NextResponse } from 'next/server';
import { getUser } from '@/lib/supabase/server';
import { notificationService } from '@/services/notification-service';

export async function PATCH(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });

  const { id } = await params;
  await notificationService.markAsRead(id, user.id);
  return NextResponse.json({ data: { success: true } });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });

  const { id } = await params;
  await notificationService.delete(id, user.id);
  return NextResponse.json({ data: { success: true } });
}
