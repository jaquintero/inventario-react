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
      const { data, error } = await supabase.from('suppliers').select('*');
      if (error) return res.status(500).json({ error: error.message });
      return res.status(200).json(data);
    }
    case 'POST': {
      // Verificar rol de admin
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();
      if (profile?.role !== 'admin') {
        return res.status(403).json({ error: 'No autorizado' });
      }
      const { name, contact_person, email, phone, address } = req.body;
      if (!name || !email) {
        return res.status(400).json({ error: 'Los campos name y email son requeridos' });
      }
      const { data, error } = await supabase
        .from('suppliers')
        .insert({ name, contact_person, email, phone, address })
        .select()
        .single();
      if (error) return res.status(500).json({ error: error.message });
      return res.status(201).json(data);
    }
    default:
      res.setHeader('Allow', ['GET','POST']);
      return res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
