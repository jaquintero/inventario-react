import type { NextApiRequest, NextApiResponse } from 'next';
import { createPagesServerClient } from '@supabase/auth-helpers-nextjs';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { query: { id }, method } = req;
  const supabase = createPagesServerClient({ req, res });

  // Autenticación
  const { data: { user }, error: userErr } = await supabase.auth.getUser();
  if (userErr || !user) {
    return res.status(401).json({ error: 'No autenticado' });
  }

  // Solo POST
  if (method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).end(`Method ${method} Not Allowed`);
  }

  // Verificar rol de admin
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();
  if (profile?.role !== 'admin') {
    return res.status(403).json({ error: 'No autorizado' });
  }

  const isPartial = req.query.partial === 'true';
  // Leer deliveredItems del body
  const { deliveredItems } = req.body as { deliveredItems: { requisition_item_id: string; inventory_item_id: string | null; delivered_quantity: number }[] };
  if (!Array.isArray(deliveredItems)) {
    return res.status(400).json({ error: 'Se requieren deliveredItems como array' });
  }

  // Registrar todas las entregas en un solo insert
  const toInsert = deliveredItems
    .filter(di => di.requisition_item_id && di.delivered_quantity > 0)
    .map(di => ({
      requisition_item_id: di.requisition_item_id,
      delivered_quantity: di.delivered_quantity,
      delivered_by: user.id,
    }));
  if (toInsert.length > 0) {
    const { data: inserted, error: insErr } = await supabase
      .from('requisition_deliveries')
      .insert(toInsert)
      .select();
    if (insErr) {
      return res.status(500).json({ error: insErr.message });
    }
  }

  // Validar ítems faltantes solo en entrega final
  if (!isPartial) {
    const { data: items, error: itemsErr } = await supabase
      .from('requisition_items')
      .select('item_id, item_code, item_name')
      .eq('requisition_id', id);
    if (itemsErr) return res.status(500).json({ error: itemsErr.message });
    const missing = items.filter(it => !it.item_id);
    if (missing.length > 0) {
      const m = missing[0];
      return res.status(400).json({ error: `El producto '${m.item_name || m.item_code}' no existe en inventario. Debes agregarlo primero.` });
    }
  }

  // Actualizar inventario
  for (const di of deliveredItems) {
    if (di.inventory_item_id && di.delivered_quantity > 0) {
      const { data: inv, error: invErr } = await supabase
        .from('inventory_items')
        .select('quantity')
        .eq('id', di.inventory_item_id)
        .single();
      if (invErr || !inv) continue;
      const newQty = inv.quantity - di.delivered_quantity;
      await supabase
        .from('inventory_items')
        .update({ quantity: newQty >= 0 ? newQty : 0 })
        .eq('id', di.inventory_item_id);
    }
  }

  // Marcar aprobada la requisición en entrega final
  if (!isPartial) {
    const { error: updErr } = await supabase
      .from('requisitions')
      .update({ status: 'approved' })
      .eq('id', id);
    if (updErr) return res.status(500).json({ error: updErr.message });
  }

  return res.status(200).json({ success: true });
}
