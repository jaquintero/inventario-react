import { createClient } from "@/lib/supabase/server";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import Link from "next/link";
import React from "react";
import { ApproveForm } from "@/components/requisitions/approve-form";

export default async function ApprovePage({ params }: { params: { id: string } }) {
  const supabase = await createClient();
  // Obtener requisición con items
  const { data: req, error } = await supabase
    .from('requisitions')
    .select(
      `id, status, created_at, requester_name, requester_email, requisition_items(id, item_id, item_code, item_name, quantity, out_of_stock)`
    )
    .eq('id', params.id)
    .single();
  if (error || !req) {
    return <div>Error cargando requisición</div>;
  }

  // Consultar entregas parciales de estos items
  const itemIds = req.requisition_items.map((it: any) => it.id);
  const { data: deliveries } = await supabase
    .from('requisition_deliveries')
    .select('requisition_item_id, delivered_quantity')
    .in('requisition_item_id', itemIds);
  // Acumular entregas por item
  const sums: Record<string, number> = {};
  deliveries?.forEach((d: any) => {
    sums[d.requisition_item_id] = (sums[d.requisition_item_id] || 0) + d.delivered_quantity;
  });
  // Preparar items con estado de entregas
  const items = req.requisition_items.map((it: any) => {
    const delivered_total = sums[it.id] || 0;
    const pending = it.quantity - delivered_total;
    return {
      id: it.id,
      item_id: it.item_id ?? null,
      item_code: it.item_code,
      item_name: it.item_name,
      quantity: it.quantity,
      out_of_stock: it.out_of_stock,
      delivered_total,
      pending,
    };
  });
  return (
    <div className="space-y-4">
      <Link href="/dashboard/requisitions" className="text-blue-600 hover:underline">
        ← Volver a Requisiciones
      </Link>
      <Card>
        <CardHeader>
          <CardTitle>Aprobar Requisición</CardTitle>
        </CardHeader>
        <CardContent>
          <p><strong>ID:</strong> {req.id}</p>
          <p><strong>Solicitante:</strong> {req.requester_name} ({req.requester_email})</p>
          <p><strong>Estado:</strong> {req.status}</p>
          <p><strong>Creada:</strong> {new Date(req.created_at).toLocaleString()}</p>
          {/* Formulario para aprobación parcial */}
          <ApproveForm id={req.id} items={items} />
        </CardContent>
      </Card>
    </div>
  );
}

// Se usa el componente ClientApproveButton importado
