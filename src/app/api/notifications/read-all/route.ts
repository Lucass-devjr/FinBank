import { NextResponse } from 'next/server';
import { getUser } from '@/lib/supabase/server';
import { notificationService } from '@/services/notification-service';

export async function POST() {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });

  await notificationService.markAllAsRead(user.id);
  return NextResponse.json({ data: { success: true } });
}
