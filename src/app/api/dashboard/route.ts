import { NextResponse } from 'next/server';
import { getUser } from '@/lib/supabase/server';
import { accountService } from '@/services/account-service';
import { transactionService } from '@/services/transaction-service';
import { cardService } from '@/services/card-service';
import { rateLimit } from '@/utils/rate-limit';

export async function GET() {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });

  const { allowed } = rateLimit(user.id);
  if (!allowed) return NextResponse.json({ error: 'Limite de requisicoes' }, { status: 429 });

  const [accountData, transactionData, cardCount] = await Promise.all([
    accountService.getDashboardData(user.id),
    transactionService.getDashboardData(user.id),
    cardService.getCount(user.id),
  ]);

  return NextResponse.json({
    data: {
      totalBalance: accountData.totalBalance,
      accountCount: accountData.accountCount,
      totalIncome: transactionData.totalIncome,
      totalExpense: transactionData.totalExpense,
      recentTransactions: transactionData.recentTransactions,
      monthlyData: transactionData.monthlyData,
      categoryBreakdown: transactionData.categoryBreakdown,
      cardCount,
    },
  });
}
