import { NextResponse } from 'next/server';
import { getUser } from '@/lib/supabase/server';
import { notificationService } from '@/services/notification-service';
import { rateLimit } from '@/utils/rate-limit';

export async function GET() {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });

  const { allowed } = rateLimit(user.id);
  if (!allowed) return NextResponse.json({ error: 'Limite de requisicoes' }, { status: 429 });

  const notifications = await notificationService.getAll(user.id);
  return NextResponse.json({ data: notifications });
}
