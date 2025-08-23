import type { NextApiRequest, NextApiResponse } from 'next';
import { createPagesServerClient } from '@supabase/auth-helpers-nextjs';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const supabase = createPagesServerClient({ req, res });
  const {
    data: { user }, error: userErr
  } = await supabase.auth.getUser();
  if (userErr || !user) return res.status(401).json({ error: 'No autenticado' });

  switch (req.method) {
    case 'GET': {
      const { data, error } = await supabase.from('categories').select('*');
      if (error) return res.status(500).json({ error: error.message });
      return res.status(200).json(data);
    }
    case 'POST': {
      const { name, description } = req.body;
      if (!name) return res.status(400).json({ error: 'name es requerido' });
      const { data, error } = await supabase.from('categories').insert({ name, description  }).select().single();
      if (error) return res.status(500).json({ error: error.message });
      return res.status(201).json(data);
    }
    default:
      res.setHeader('Allow', ['GET','POST']);
      return res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
