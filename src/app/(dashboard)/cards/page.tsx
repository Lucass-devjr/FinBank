'use client';

import { useEffect, useState } from 'react';
import { Plus, CreditCard, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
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
import type { Card as CardModel } from '@prisma/client';

export default function CardsPage() {
  const [cards, setCards] = useState<CardModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    fetchApi<CardModel[]>('/api/cards').then((res) => {
      if (res.data) setCards(res.data);
      setLoading(false);
    });
  }, []);

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const res = await fetchApi<CardModel>('/api/cards', {
      method: 'POST',
      body: JSON.stringify({
        name: formData.get('name'),
        lastDigits: formData.get('lastDigits'),
        brand: formData.get('brand'),
        cardLimit: Number(formData.get('cardLimit')),
        dueDay: Number(formData.get('dueDay')),
        color: formData.get('color'),
      }),
    });
    if (res.data) {
      setCards((prev) => [res.data!, ...prev]);
      setOpen(false);
      toast.success('Cartao adicionado');
    } else {
      toast.error(res.error);
    }
  }

  async function handleDelete(id: string) {
    const res = await fetchApi(`/api/cards/${id}`, { method: 'DELETE' });
    if (!res.error) {
      setCards((prev) => prev.filter((c) => c.id !== id));
      toast.success('Cartao removido');
    } else {
      toast.error(res.error);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Cartoes</h1>
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 2 }).map((_, i) => (
            <Skeleton key={i} className="h-48 w-full rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Cartoes</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Novo Cartao
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Adicionar cartao</DialogTitle>
              <DialogDescription>Cadastre um novo cartao de credito</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nome</Label>
                <Input id="name" name="name" placeholder="Ex: Nubank" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="lastDigits">Ultimos 4 digitos</Label>
                  <Input id="lastDigits" name="lastDigits" maxLength={4} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="brand">Bandeira</Label>
                  <Input id="brand" name="brand" placeholder="Visa" required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="cardLimit">Limite</Label>
                  <Input id="cardLimit" name="cardLimit" type="number" step="0.01" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dueDay">Dia do vencimento</Label>
                  <Input id="dueDay" name="dueDay" type="number" min="1" max="31" required />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="color">Cor</Label>
                <Input id="color" name="color" type="color" defaultValue="#1E40AF" />
              </div>
              <Button type="submit" className="w-full">
                Adicionar
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {cards.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <CreditCard className="mb-4 h-12 w-12 text-muted-foreground" />
            <p className="text-lg font-medium">Nenhum cartao cadastrado</p>
            <p className="text-sm text-muted-foreground">Adicione seu primeiro cartao</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {cards.map((card) => {
            const usedPercent = formatPercent(Number(card.used), Number(card.cardLimit));
            return (
              <Card key={card.id} className="overflow-hidden">
                <div
                  className="flex items-center justify-between p-6 text-white"
                  style={{ backgroundColor: card.color }}
                >
                  <div>
                    <p className="text-lg font-bold">{card.name}</p>
                    <p className="text-sm opacity-80">
                      •••• •••• •••• {card.lastDigits}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge className="bg-white/20 text-white">{card.brand}</Badge>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="ml-2 h-8 w-8 text-white/80 hover:text-white"
                      onClick={() => handleDelete(card.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <CardContent className="pt-4">
                  <div className="mb-2 flex justify-between text-sm">
                    <span>Usado: {formatCurrency(Number(card.used))}</span>
                    <span>Limite: {formatCurrency(Number(card.cardLimit))}</span>
                  </div>
                  <Progress value={usedPercent} />
                  <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                    <span>{usedPercent}% utilizado</span>
                    <span>Vencimento dia {card.dueDay}</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
