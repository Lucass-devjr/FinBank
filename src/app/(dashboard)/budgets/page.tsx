'use client';

import { useEffect, useState } from 'react';
import { Plus, PiggyBank, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency, formatPercent } from '@/utils/format';
import { fetchApi } from '@/utils/api';
import type { Budget } from '@prisma/client';

export default function BudgetsPage() {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  useEffect(() => {
    fetchApi<Budget[]>(`/api/budgets?month=${currentMonth}&year=${currentYear}`).then((res) => {
      if (res.data) setBudgets(res.data);
      setLoading(false);
    });
  }, [currentMonth, currentYear]);

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const res = await fetchApi<Budget>('/api/budgets', {
      method: 'POST',
      body: JSON.stringify({
        category: formData.get('category'),
        amount: Number(formData.get('amount')),
        month: currentMonth,
        year: currentYear,
      }),
    });
    if (res.data) {
      setBudgets((prev) => [...prev, res.data!]);
      setOpen(false);
      toast.success('Orcamento criado');
    } else {
      toast.error(res.error);
    }
  }

  async function handleDelete(id: string) {
    const res = await fetchApi(`/api/budgets/${id}`, { method: 'DELETE' });
    if (!res.error) {
      setBudgets((prev) => prev.filter((b) => b.id !== id));
      toast.success('Orcamento removido');
    } else {
      toast.error(res.error);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Orcamentos</h1>
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      </div>
    );
  }

  const totalBudget = budgets.reduce((sum, b) => sum + Number(b.amount), 0);
  const totalSpent = budgets.reduce((sum, b) => sum + Number(b.spent), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Orcamentos</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Novo Orcamento
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Criar orcamento</DialogTitle>
              <DialogDescription>Defina um limite de gastos por categoria</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="category">Categoria</Label>
                <Input id="category" name="category" placeholder="Ex: Alimentacao" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="amount">Limite mensal</Label>
                <Input id="amount" name="amount" type="number" step="0.01" required />
              </div>
              <Button type="submit" className="w-full">
                Criar
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Orcamento Total</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{formatCurrency(totalBudget)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Gasto</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{formatCurrency(totalSpent)}</p>
            <Progress value={formatPercent(totalSpent, totalBudget)} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      {budgets.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <PiggyBank className="mb-4 h-12 w-12 text-muted-foreground" />
            <p className="text-lg font-medium">Nenhum orcamento definido</p>
            <p className="text-sm text-muted-foreground">Crie orcamentos para controlar gastos</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {budgets.map((budget) => {
            const spentPercent = formatPercent(Number(budget.spent), Number(budget.amount));
            const isOverBudget = spentPercent > 100;
            return (
              <Card key={budget.id}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-base">{budget.category}</CardTitle>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                    onClick={() => handleDelete(budget.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className={isOverBudget ? 'font-semibold text-red-500' : ''}>
                      {formatCurrency(Number(budget.spent))}
                    </span>
                    <span className="text-muted-foreground">
                      de {formatCurrency(Number(budget.amount))}
                    </span>
                  </div>
                  <Progress
                    value={Math.min(spentPercent, 100)}
                    className={isOverBudget ? '[&>div]:bg-red-500' : ''}
                  />
                  <p className="mt-1 text-xs text-muted-foreground">{spentPercent}% utilizado</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
