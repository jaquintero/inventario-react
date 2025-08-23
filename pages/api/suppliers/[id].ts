import type { NextApiRequest, NextApiResponse } from 'next';
import { createPagesServerClient } from '@supabase/auth-helpers-nextjs';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const supabase = createPagesServerClient({ req, res });
  const {
    data: { user }, error: userErr
  } = await supabase.auth.getUser();
  if (userErr || !user) return res.status(401).json({ error: 'No autenticado' });

  const { id } = req.query;
  switch (req.method) {
    case 'GET': {
      const { data, error } = await supabase.from('suppliers').select('*').eq('id', id).maybeSingle();
      if (error) return res.status(500).json({ error: error.message });
      return res.status(200).json(data);
    }
    case 'PATCH': {
  const { name, email } = req.body;
  if (!name || !email) return res.status(400).json({ error: 'name y email son requeridos' });
  const { data, error } = await supabase.from('suppliers').update({ name, email }).eq('id', id).select().single();
      if (error) return res.status(500).json({ error: error.message });
      return res.status(200).json(data);
    }
    case 'DELETE': {
      const { error } = await supabase.from('suppliers').delete().eq('id', id);
      if (error) return res.status(500).json({ error: error.message });
      return res.status(204).end();
    }
    default:
      res.setHeader('Allow', ['GET','PATCH','DELETE']);
      return res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
