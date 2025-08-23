import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import Link from "next/link"
import { InventoryFilters } from "@/components/inventory/inventory-filters"
import { InventoryTable } from "@/components/inventory/inventory-table"

interface SearchParams {
  search?: string
  category?: string
  location?: string
  status?: string
  page?: string
}

export default async function InventoryPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const supabase = await createClient()

  // Get current user and role
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user?.id).single()

  // Build query with filters
  let query = supabase.from("inventory_items").select(`
      *,
      categories(id, name),
      suppliers(id, name),
      locations(id, name)
    `)

  // Apply filters
  if (searchParams.search) {
    query = query.ilike("name", `%${searchParams.search}%`)
  }
  if (searchParams.category) {
    query = query.eq("category_id", searchParams.category)
  }
  if (searchParams.location) {
    query = query.eq("location_id", searchParams.location)
  }
  if (searchParams.status) {
    query = query.eq("status", searchParams.status)
  }

  const { data: items, error } = await query.order("created_at", { ascending: false })

  // Get filter options
  const [{ data: categories }, { data: locations }] = await Promise.all([
    supabase.from("categories").select("id, name").order("name"),
    supabase.from("locations").select("id, name").order("name"),
  ])

  const statusOptions = [
    { value: "disponible", label: "Disponible" },
    { value: "prestado", label: "Prestado" },
    { value: "mantenimiento", label: "Mantenimiento" },
    { value: "fuera_de_servicio", label: "Fuera de Servicio" },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Inventario</h1>
          <p className="text-muted-foreground">Gestiona todos los items del inventario</p>
        </div>
        {profile?.role === "admin" && (
          <Button asChild>
            <Link href="/dashboard/inventory/add">
              <Plus className="mr-2 h-4 w-4" />
              Agregar Item
            </Link>
          </Button>
        )}
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filtros</CardTitle>
        </CardHeader>
        <CardContent>
          <InventoryFilters
            categories={categories || []}
            locations={locations || []}
            statusOptions={statusOptions}
            currentFilters={searchParams}
          />
        </CardContent>
      </Card>

      {/* Inventory Table */}
      <Card>
        <CardHeader>
          <CardTitle>Items ({items?.length || 0})</CardTitle>
          <CardDescription>Lista completa de items en el inventario</CardDescription>
        </CardHeader>
        <CardContent>
          <InventoryTable items={items || []} userRole={profile?.role} />
        </CardContent>
      </Card>
    </div>
  )
}
