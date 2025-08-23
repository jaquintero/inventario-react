import type { NextApiRequest, NextApiResponse } from 'next';
import { createPagesServerClient } from '@supabase/auth-helpers-nextjs';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const supabase = createPagesServerClient({ req, res });
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError || !user) {
    return res.status(401).json({ error: 'No autenticado' });
  }

  switch (req.method) {
    case 'GET': {
      const isAdmin = user.role === 'admin';
      if (isAdmin) {
        // Admin ve todas las requisiciones con datos de usuario
        const { data: allReqs, error: allErr } = await supabase
          .from('requisitions')
          .select(`id, status, created_at, requester_id, requester_email, requester_name, requisition_items(*)`);
        if (allErr) return res.status(500).json({ error: allErr.message });
        return res.status(200).json(allReqs);
      } else {
        // Solicitante ve solo sus requisiciones
        const { data: requisitions, error } = await supabase
          .from('requisitions')
          .select(`id, status, created_at, requisition_items(*)`)
          .eq('requester_id', user.id);
        if (error) return res.status(500).json({ error: error.message });
        return res.status(200).json(requisitions);
      }
    }

    case 'POST':
      const { items } = req.body; // Expect array of { item_id, quantity }
      if (!items || !Array.isArray(items)) {
        return res.status(400).json({ error: 'Items deben ser un array' });
      }
      // Obtener nombre completo del perfil
      const { data: profile, error: profileErr } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', user.id)
        .single();
      if (profileErr) return res.status(500).json({ error: profileErr.message });
      // Crear requisición con email y nombre
      const { data: newReq, error: insertError } = await supabase
        .from('requisitions')
        .insert({
          requester_id: user.id,
          requester_email: user.email,
          requester_name: profile.full_name,
        })
        .select()
        .single();
      if (insertError) return res.status(500).json({ error: insertError.message });

      // Insertar items
      const itemsToInsert = items.map((it: any) => {
        // Construye el objeto base
        const record: any = {
          requisition_id: newReq.id,
          item_code: it.item_code,
          item_name: it.item_name,
          quantity: it.quantity,
          out_of_stock: it.out_of_stock || false,
        };
        // Solo asignar item_id para items del inventario
        if (it.item_id) {
          record.item_id = it.item_id;
        }
        return record;
      });
      const { error: itemsError } = await supabase.from('requisition_items').insert(itemsToInsert);
      if (itemsError) return res.status(500).json({ error: itemsError.message });

      return res.status(201).json({ success: true, requisition: newReq });

    default:
      res.setHeader('Allow', ['GET', 'POST']);
      return res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
