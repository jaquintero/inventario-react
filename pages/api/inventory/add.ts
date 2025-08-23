import { createClient } from "@supabase/supabase-js"
import type { NextApiRequest, NextApiResponse } from "next"

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método no permitido" })
  }

  try {
    // Crear cliente de Supabase directamente para API Route
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )

    const data = req.body

    console.log("Datos recibidos:", data)

    // Insertar el artículo en la base de datos
    const { data: item, error } = await supabase
      .from("inventory_items")
      .insert({
        code: data.code || Math.random().toString(36).substring(2, 10),
        name: data.name,
        description: data.description || null,
        category_id: data.category,
        supplier_id: data.supplier || null,
        location_id: data.location,
        serial_number: data.serial_number || null,
        purchase_price: data.purchase_price ? parseFloat(data.purchase_price) : null,
        notes: data.notes || null,
        quantity: data.quantity ? parseInt(data.quantity) : 1
      })
      .select()
      .single()

    if (error) {
      console.error("Error al insertar en la base de datos:", error)
      return res.status(500).json({ error: "Error al agregar el artículo: " + error.message })
    }

    console.log("Artículo creado:", item)
    return res.status(200).json({ success: "Artículo agregado exitosamente", data: item })


  } catch (err) {
    console.error("Error inesperado:", err)
    return res.status(500).json({ error: "Error inesperado en el servidor" })
  }
}
