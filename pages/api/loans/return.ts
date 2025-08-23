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

  try {
    // Obtener detalles del préstamo con cantidad original
    const { data: loan } = await supabase
      .from("loans")
      .select("*, inventory_items(quantity)")
      .eq("id", loanId)
      .single();
    if (!loan) {
      return res.status(404).json({ error: "Préstamo no encontrado" });
    }

    // Verificar autorización
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();
    if (profile?.role !== "admin" && loan.borrower_id !== user.id) {
      return res.status(403).json({ error: "No autorizado" });
    }

    // Actualizar estado del préstamo
    const { error: loanError } = await supabase
      .from("loans")
      .update({
        status: "devuelto",
        actual_return_date: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", loanId);
    if (loanError) throw loanError;

    // Calcular nueva cantidad y actualizar item
    const originalQty = loan.inventory_items?.quantity || 0;
    const newQuantity = originalQty + 1;
    await supabase
      .from("inventory_items")
      .update({ status: "disponible", quantity: newQuantity })
      .eq("id", loan.item_id);

    // Registrar movimiento de devolución
    await supabase.from("inventory_movements").insert({
      item_id: loan.item_id,
      movement_type: "devolucion",
      quantity: 1,
      previous_quantity: originalQty,
      new_quantity: newQuantity,
      reference_id: loanId,
      notes: `Item devuelto del préstamo`,
      created_by: user.id,
    });

    return res.status(200).json({ success: "Item returned successfully" });
  } catch (err: any) {
    console.error("Error en API /api/loans/return:", err);
    return res.status(500).json({ error: err.message || "Error inesperado" });
  }
}
