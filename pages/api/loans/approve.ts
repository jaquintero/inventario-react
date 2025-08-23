import type { NextApiRequest, NextApiResponse } from "next";
import { createPagesServerClient } from "@supabase/auth-helpers-nextjs";
import { createClient } from "@supabase/supabase-js";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método no permitido" });
  }

  const supabase = createPagesServerClient({ req, res });
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError || !user) {
    return res.status(401).json({ error: "No autenticado" });
  }

  const { loanId } = req.body;
  if (!loanId) {
    return res.status(400).json({ error: "loanId es requerido" });
  }

  // Verificar rol de administrador
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  if (profile?.role !== "admin") {
    return res.status(403).json({ error: "No autorizado" });
  }

  try {
    const { error } = await supabase
      .from("loans")
      .update({ approved_by: user.id, updated_at: new Date().toISOString() })
      .eq("id", loanId);
    if (error) throw error;

    return res.status(200).json({ success: "Loan approved successfully" });
  } catch (err: any) {
    console.error("Error en API /api/loans/approve:", err);
    return res.status(500).json({ error: err.message || "Error inesperado" });
  }
}
