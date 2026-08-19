'use client';

import { useEffect, useState } from 'react';
import { Plus, Wallet, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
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
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency } from '@/utils/format';
import { fetchApi } from '@/utils/api';
import type { Account } from '@prisma/client';

const accountTypeLabels: Record<string, string> = {
  CHECKING: 'Corrente',
  SAVINGS: 'Poupanca',
  INVESTMENT: 'Investimento',
  CREDIT: 'Credito',
};

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  async function loadAccounts() {
    const res = await fetchApi<Account[]>('/api/accounts');
    if (res.data) setAccounts(res.data);
    setLoading(false);
  }

  useEffect(() => {
    loadAccounts();
  }, []);

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const res = await fetchApi<Account>('/api/accounts', {
      method: 'POST',
      body: JSON.stringify({
        name: formData.get('name'),
        type: formData.get('type'),
        balance: Number(formData.get('balance')),
        color: formData.get('color'),
      }),
    });
    if (res.data) {
      setAccounts((prev) => [res.data!, ...prev]);
      setOpen(false);
      toast.success('Conta criada com sucesso');
    } else {
      toast.error(res.error);
    }
  }

  async function handleDelete(id: string) {
    const res = await fetchApi(`/api/accounts/${id}`, { method: 'DELETE' });
    if (!res.error) {
      setAccounts((prev) => prev.filter((a) => a.id !== id));
      toast.success('Conta removida');
    } else {
      toast.error(res.error);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Contas</h1>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="pt-6">
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Contas</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nova Conta
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Criar nova conta</DialogTitle>
              <DialogDescription>Preencha os dados da sua nova conta bancaria</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nome</Label>
                <Input id="name" name="name" placeholder="Ex: Nubank" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Tipo</Label>
                <Select name="type" defaultValue="CHECKING">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CHECKING">Corrente</SelectItem>
                    <SelectItem value="SAVINGS">Poupanca</SelectItem>
                    <SelectItem value="INVESTMENT">Investimento</SelectItem>
                    <SelectItem value="CREDIT">Credito</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="balance">Saldo inicial</Label>
                <Input id="balance" name="balance" type="number" step="0.01" defaultValue="0" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="color">Cor</Label>
                <Input id="color" name="color" type="color" defaultValue="#3B82F6" />
              </div>
              <Button type="submit" className="w-full">
                Criar conta
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {accounts.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Wallet className="mb-4 h-12 w-12 text-muted-foreground" />
            <p className="text-lg font-medium">Nenhuma conta cadastrada</p>
            <p className="text-sm text-muted-foreground">
              Crie sua primeira conta para comecar
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {accounts.map((account) => (
            <Card key={account.id} className="relative overflow-hidden">
              <div
                className="absolute left-0 top-0 h-full w-1"
                style={{ backgroundColor: account.color }}
              />
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-base">{account.name}</CardTitle>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:text-destructive"
                  onClick={() => handleDelete(account.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{formatCurrency(Number(account.balance))}</p>
                <div className="mt-2 flex items-center gap-2">
                  <Badge variant="outline">{accountTypeLabels[account.type]}</Badge>
                  {!account.active && <Badge variant="destructive">Inativa</Badge>}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
