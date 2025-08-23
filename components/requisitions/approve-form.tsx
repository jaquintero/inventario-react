"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";

// Añadir campos de estado de entrega
interface ItemToApprove {
  id: string; // requisition_item_id
  item_id: string | null; // inventory_item_id
  item_code: string;
  item_name: string;
  quantity: number;
  out_of_stock: boolean;
  delivered_total: number;
  pending: number;
}

interface ApproveFormProps {
  id: string;
  items: ItemToApprove[];
}

export function ApproveForm({ id, items }: ApproveFormProps) {
  const router = useRouter();
  // Iniciar entregas con la cantidad pendiente
  const [delivered, setDelivered] = useState<Record<number, number>>(
    items.reduce((acc, it, idx) => ({ ...acc, [idx]: it.pending }), {})
  );
  const handleChange = (idx: number, val: number) => {
    setDelivered(prev => ({ ...prev, [idx]: val }));
  };
  const handleApprove = async () => {
    const deliveredItems = items.map((it, idx) => ({
      requisition_item_id: it.id,
      inventory_item_id: it.item_id,
      delivered_quantity: delivered[idx],
    }));
    const res = await fetch(`/api/requisitions/${id}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ deliveredItems }),
    });
    if (res.ok) {
      router.push('/dashboard/requisitions');
    } else {
      const json = await res.json();
      alert(json.error || 'Error al aprobar parcial');
    }
  };

  return (
    <div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nombre</TableHead>
            <TableHead>Código</TableHead>
            <TableHead>Solicitado</TableHead>
            <TableHead>Entregado</TableHead>
            <TableHead>Pendiente</TableHead>
            <TableHead>Entregar</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((it, idx) => (
            <TableRow key={idx}>
              <TableCell>{it.item_name}</TableCell>
              <TableCell>{it.item_code}</TableCell>
              <TableCell>{it.quantity}</TableCell>
              <TableCell>{it.delivered_total}</TableCell>
              <TableCell>{it.pending}</TableCell>
              <TableCell>
                <Input
                  type="number"
                  min={0}
                  max={it.pending}
                  value={delivered[idx]}
                  onChange={e => handleChange(idx, Number(e.target.value))}
                  disabled={it.out_of_stock}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Button onClick={handleApprove} className="mt-4">
        Aprobar y procesar
      </Button>
      <Button
        variant="outline"
        onClick={async () => {
          // Entrega parcial sin aprobar la requisición
          const partialItems = items.map((it, idx) => ({
            requisition_item_id: it.id,
            inventory_item_id: it.item_id,
            delivered_quantity: delivered[idx],
          }));
          const res = await fetch(`/api/requisitions/${id}/approve?partial=true`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ deliveredItems: partialItems }),
          });
          if (res.ok) {
            alert('Entrega parcial registrada');
          } else {
            const json = await res.json();
            alert(json.error || 'Error al registrar entrega parcial');
          }
        }}
        className="mt-4 ml-2"
      >
        Entregar Parcial
      </Button>
    </div>
  );
}
