import type { Decimal } from '@prisma/client/runtime/library';

export type AccountWithBalance = {
  id: string;
  name: string;
  type: 'CHECKING' | 'SAVINGS' | 'INVESTMENT' | 'CREDIT';
  balance: Decimal;
  currency: string;
  color: string;
  active: boolean;
  createdAt: Date;
};

export type TransactionWithAccount = {
  id: string;
  description: string;
  amount: Decimal;
  type: 'INCOME' | 'EXPENSE' | 'TRANSFER';
  category: string;
  date: Date;
  notes: string | null;
  account: { id: string; name: string; color: string };
  createdAt: Date;
};

export type CardInfo = {
  id: string;
  name: string;
  lastDigits: string;
  brand: string;
  cardLimit: Decimal;
  used: Decimal;
  dueDay: number;
  color: string;
  active: boolean;
};

export type BudgetWithSpent = {
  id: string;
  category: string;
  amount: Decimal;
  spent: Decimal;
  month: number;
  year: number;
};

export type DashboardMetrics = {
  totalBalance: number;
  totalIncome: number;
  totalExpense: number;
  accountCount: number;
  cardCount: number;
  recentTransactions: TransactionWithAccount[];
  monthlyData: { month: string; income: number; expense: number }[];
  categoryBreakdown: { category: string; amount: number }[];
};

export type PaginatedResponse<T> = {
  data: T[];
  cursor: string | null;
  hasMore: boolean;
};

export type ApiResponse<T> = {
  data?: T;
  error?: string;
};
