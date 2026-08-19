'use client';

import { useEffect, useState, useCallback } from 'react';
import { Plus, ArrowUpRight, ArrowDownRight, ArrowLeftRight, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency, formatDate } from '@/utils/format';
import { fetchApi } from '@/utils/api';
import type { TransactionWithAccount, PaginatedResponse } from '@/types';
import type { Account } from '@prisma/client';

const typeIcons = {
  INCOME: ArrowUpRight,
  EXPENSE: ArrowDownRight,
  TRANSFER: ArrowLeftRight,
};

const typeColors = {
  INCOME: 'text-green-600 dark:text-green-400',
  EXPENSE: 'text-red-600 dark:text-red-400',
  TRANSFER: 'text-blue-600 dark:text-blue-400',
};

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<TransactionWithAccount[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [filter, setFilter] = useState('all');
  const [open, setOpen] = useState(false);

  const loadTransactions = useCallback(
    async (reset = false) => {
      const params = new URLSearchParams();
      if (!reset && cursor) params.set('cursor', cursor);
      if (filter !== 'all') params.set('type', filter);
      params.set('limit', '20');

      const res = await fetchApi<PaginatedResponse<TransactionWithAccount>>(
        `/api/transactions?${params}`,
      );
      if (res.data) {
        if (reset) {
          setTransactions(res.data.data);
        } else {
          setTransactions((prev) => [...prev, ...res.data!.data]);
        }
        setCursor(res.data.cursor);
        setHasMore(res.data.hasMore);
      }
    },
    [cursor, filter],
  );

  useEffect(() => {
    setLoading(true);
    setCursor(null);
    loadTransactions(true).then(() => setLoading(false));
    fetchApi<Account[]>('/api/accounts').then((res) => {
      if (res.data) setAccounts(res.data);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  async function handleLoadMore() {
    setLoadingMore(true);
    await loadTransactions();
    setLoadingMore(false);
  }

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const res = await fetchApi<TransactionWithAccount>('/api/transactions', {
      method: 'POST',
      body: JSON.stringify({
        description: formData.get('description'),
        amount: Number(formData.get('amount')),
        type: formData.get('type'),
        category: formData.get('category'),
        date: formData.get('date'),
        notes: formData.get('notes') || undefined,
        accountId: formData.get('accountId'),
      }),
    });
    if (res.data) {
      setTransactions((prev) => [res.data!, ...prev]);
      setOpen(false);
      toast.success('Transacao criada');
    } else {
      toast.error(res.error);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Transacoes</h1>
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Transacoes</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nova Transacao
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nova transacao</DialogTitle>
              <DialogDescription>Registre uma nova movimentacao financeira</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="description">Descricao</Label>
                <Input id="description" name="description" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="amount">Valor</Label>
                  <Input id="amount" name="amount" type="number" step="0.01" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="type">Tipo</Label>
                  <Select name="type" defaultValue="EXPENSE">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="INCOME">Receita</SelectItem>
                      <SelectItem value="EXPENSE">Despesa</SelectItem>
                      <SelectItem value="TRANSFER">Transferencia</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category">Categoria</Label>
                  <Input id="category" name="category" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="date">Data</Label>
                  <Input
                    id="date"
                    name="date"
                    type="date"
                    defaultValue={new Date().toISOString().split('T')[0]}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="accountId">Conta</Label>
                <Select name="accountId">
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a conta" />
                  </SelectTrigger>
                  <SelectContent>
                    {accounts.map((a) => (
                      <SelectItem key={a.id} value={a.id}>
                        {a.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Notas</Label>
                <Textarea id="notes" name="notes" />
              </div>
              <Button type="submit" className="w-full">
                Salvar
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs value={filter} onValueChange={setFilter}>
        <TabsList>
          <TabsTrigger value="all">Todas</TabsTrigger>
          <TabsTrigger value="INCOME">Receitas</TabsTrigger>
          <TabsTrigger value="EXPENSE">Despesas</TabsTrigger>
          <TabsTrigger value="TRANSFER">Transferencias</TabsTrigger>
        </TabsList>
      </Tabs>

      <Card>
        <CardHeader>
          <CardTitle>Historico</CardTitle>
        </CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <p className="py-8 text-center text-muted-foreground">Nenhuma transacao encontrada</p>
          ) : (
            <div className="space-y-4">
              {transactions.map((t) => {
                const Icon = typeIcons[t.type as keyof typeof typeIcons];
                return (
                  <div key={t.id} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted">
                        <Icon className={`h-4 w-4 ${typeColors[t.type as keyof typeof typeColors]}`} />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{t.description}</p>
                        <p className="text-xs text-muted-foreground">
                          {t.account.name} &middot; {formatDate(t.date)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-semibold ${typeColors[t.type as keyof typeof typeColors]}`}>
                        {t.type === 'INCOME' ? '+' : '-'}
                        {formatCurrency(Number(t.amount))}
                      </p>
                      <Badge variant="outline" className="text-xs">
                        {t.category}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          {hasMore && (
            <div className="mt-4 text-center">
              <Button variant="outline" onClick={handleLoadMore} disabled={loadingMore}>
                {loadingMore && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Carregar mais
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
