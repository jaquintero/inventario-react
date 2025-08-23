import { createClient } from "@/lib/supabase/server"
import { RequestLoanForm } from "@/components/loans/request-loan-form"

export default async function RequestLoanPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  // Get available items (not currently loaned)
  const { data: availableItems } = await supabase
    .from("inventory_items")
    .select(`
      id,
      code,
      name,
      description,
      serial_number,
      quantity,
      categories(name),
      locations(name)
    `)
    .eq("status", "disponible")
    .gt("quantity", 0)
    .order("name")

  // Ajustar forma de datos para RequestLoanForm
  const processedItems = (availableItems || []).map((item) => ({
    id: item.id,
    code: item.code,
    name: item.name,
    description: item.description,
    serial_number: item.serial_number,
    quantity: item.quantity,
    categories: item.categories?.[0] || undefined,
    locations: item.locations?.[0] || undefined,
  }))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Solicitar Préstamo</h1>
        <p className="text-muted-foreground">Solicita el préstamo de una herramienta o equipo</p>
      </div>

      <RequestLoanForm availableItems={processedItems} />
    </div>
  )
}
