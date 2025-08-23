import type { NextApiRequest, NextApiResponse } from "next";

import { createClient } from "@supabase/supabase-js";
import { createPagesServerClient } from "@supabase/auth-helpers-nextjs";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método no permitido" });
  }
  

  // Autenticar usuario desde cookies
  const supabase = createPagesServerClient({ req, res });
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError || !user) {
    return res.status(401).json({ error: "No autenticado" });
  }
  const userId = user.id;

  const { item_id, quantity, expected_return_date, purpose, notes } = req.body;
  if (!item_id || !quantity || !expected_return_date || !purpose) {
    return res.status(400).json({ error: "item_id, quantity, expected_return_date y purpose son requeridos" });
  }


  try {
    // Obtener item y validar disponibilidad
    const { data: item, error: itemError } = await supabase
      .from("inventory_items")
      .select("id, status, quantity")
      .eq("id", item_id)
      .single();
    if (itemError) throw itemError;
    if (!item || item.status !== "disponible" || item.quantity < Number(quantity)) {
      return res.status(400).json({ error: "Item no disponible para préstamo" });
    }

    // Crear solicitud de préstamo (respetando RLS)
    const { data: loan, error: loanError } = await supabase
      .from("loans")
      .insert({
        item_id,
        borrower_id: userId,
        expected_return_date,
        purpose,
        notes: notes || null,
      })
      .select()
      .single();
    if (loanError) throw loanError;
  
  

    // Actualizar estado y cantidad del item
    await supabase
      .from("inventory_items")
      .update({
        status: "prestado",
        quantity: item.quantity - Number(quantity),
      })
      .eq("id", item_id);

    // Obtener información del usuario
    const { data: profileUser, error: profileError } = await supabase
      .from("profiles")
      .select("id, email")
      .eq("id", userId)
      .single();
    if (profileError) throw profileError;

    // Crear movimiento de inventario
    await supabase.from("inventory_movements").insert({
      item_id,
      movement_type: "prestamo",
      quantity: -Number(quantity),
      previous_quantity: item.quantity,
      new_quantity: item.quantity - Number(quantity),
      reference_id: loan.id,
      notes: `Préstamo solicitado por ${profileUser.email}`,
      created_by: user.id,
    });

    return res.status(200).json({ success: "Préstamo registrado", loan });
  } catch (err: any) {
    console.error("Error en API /api/loans/request:", err);
    return res.status(500).json({ error: err.message || "Error inesperado" });
  }
}
