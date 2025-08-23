import type { NextApiRequest, NextApiResponse } from 'next';
import { createPagesServerClient } from '@supabase/auth-helpers-nextjs';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const supabase = createPagesServerClient({ req, res });
  const {
    data: { user }, error: userErr
  } = await supabase.auth.getUser();
  if (userErr || !user) return res.status(401).json({ error: 'No autenticado' });

  const { id } = req.query;
  // Verificar rol de admin
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();
  if (profile?.role !== 'admin') {
    return res.status(403).json({ error: 'No autorizado' });
  }
  switch (req.method) {
    case 'GET': {
      const { data, error } = await supabase.from('locations').select('*').eq('id', id).maybeSingle();
      if (error) return res.status(500).json({ error: error.message });
      return res.status(200).json(data);
    }
    case 'PATCH': {
      const { name } = req.body;
      if (!name) return res.status(400).json({ error: 'name es requerido' });
      const { data, error } = await supabase.from('locations').update({ name }).eq('id', id).select().single();
      if (error) return res.status(500).json({ error: error.message });
      return res.status(200).json(data);
    }
    case 'DELETE': {
      // Eliminar y devolver registro borrado
      const { data, error } = await supabase
        .from('locations')
        .delete()
        .eq('id', id)
        .select();
      if (error) {
        return res.status(500).json({ error: error.message });
      }
      return res.status(200).json({ deleted: data });
    }
    default:
      res.setHeader('Allow', ['GET','PATCH','DELETE']);
      return res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
