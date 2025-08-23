import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Edit, Trash2, Package } from "lucide-react"
import Link from "next/link"

export default async function InventoryItemPage({ params }: { params: { id: string } }) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  // Get user profile
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()

  // Get item details
  const { data: item, error } = await supabase
    .from("inventory_items")
    .select(`
      *,
      categories(id, name),
      suppliers(id, name, contact_person, email, phone),
      locations(id, name, description),
      profiles!inventory_items_created_by_fkey(full_name)
    `)
    .eq("id", params.id)
    .single()

  if (error || !item) {
    notFound()
  }

  // Get recent movements for this item
  const { data: movements } = await supabase
    .from("inventory_movements")
    .select(`
      *,
      profiles!inventory_movements_created_by_fkey(full_name)
    `)
    .eq("item_id", params.id)
    .order("created_at", { ascending: false })
    .limit(10)

  const statusColors = {
    disponible: "bg-green-100 text-green-700",
    prestado: "bg-yellow-100 text-yellow-700",
    mantenimiento: "bg-blue-100 text-blue-700",
    fuera_de_servicio: "bg-red-100 text-red-700",
  }

  const statusLabels = {
    disponible: "Disponible",
    prestado: "Prestado",
    mantenimiento: "Mantenimiento",
    fuera_de_servicio: "Fuera de Servicio",
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" asChild>
            <Link href="/dashboard/inventory">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{item.name}</h1>
            <p className="text-muted-foreground">Detalles del item</p>
          </div>
        </div>

        {profile?.role === "admin" && (
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link href={`/dashboard/inventory/${item.id}/edit`}>
                <Edit className="mr-2 h-4 w-4" />
                Editar
              </Link>
            </Button>
            <Button variant="destructive">
              <Trash2 className="mr-2 h-4 w-4" />
              Eliminar
            </Button>
          </div>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Información Básica
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Estado</label>
                <div className="mt-1">
                  <Badge className={statusColors[item.status]}>{statusLabels[item.status]}</Badge>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Cantidad</label>
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-lg font-semibold">{item.quantity}</span>
                  {item.quantity <= item.min_quantity && (
                    <Badge variant="destructive" className="text-xs">
                      Stock bajo
                    </Badge>
                  )}
                </div>
              </div>
            </div>

            {item.description && (
              <div>
                <label className="text-sm font-medium text-muted-foreground">Descripción</label>
                <p className="mt-1 text-sm">{item.description}</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              {item.serial_number && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Número de Serie</label>
                  <p className="mt-1 text-sm font-mono">{item.serial_number}</p>
                </div>
              )}
              {item.barcode && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Código de Barras</label>
                  <p className="mt-1 text-sm font-mono">{item.barcode}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Location & Category */}
        <Card>
          <CardHeader>
            <CardTitle>Ubicación y Categoría</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">Categoría</label>
              <p className="mt-1">{item.categories?.name || "Sin categoría"}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Ubicación</label>
              <p className="mt-1">{item.locations?.name || "Sin ubicación"}</p>
              {item.locations?.description && (
                <p className="text-sm text-muted-foreground">{item.locations.description}</p>
              )}
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Cantidad Mínima</label>
              <p className="mt-1">{item.min_quantity}</p>
            </div>
          </CardContent>
        </Card>

        {/* Financial Information */}
        <Card>
          <CardHeader>
            <CardTitle>Información Financiera</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Precio de Compra</label>
                <p className="mt-1 text-lg font-semibold">
                  {item.purchase_price ? `$${item.purchase_price.toLocaleString()}` : "N/A"}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Valor Actual</label>
                <p className="mt-1 text-lg font-semibold">
                  {item.current_value ? `$${item.current_value.toLocaleString()}` : "N/A"}
                </p>
              </div>
            </div>
            {item.purchase_date && (
              <div>
                <label className="text-sm font-medium text-muted-foreground">Fecha de Compra</label>
                <p className="mt-1">{new Date(item.purchase_date).toLocaleDateString()}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Supplier Information */}
        {item.suppliers && (
          <Card>
            <CardHeader>
              <CardTitle>Información del Proveedor</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Nombre</label>
                <p className="mt-1">{item.suppliers.name}</p>
              </div>
              {item.suppliers.contact_person && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Persona de Contacto</label>
                  <p className="mt-1">{item.suppliers.contact_person}</p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                {item.suppliers.email && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Email</label>
                    <p className="mt-1 text-sm">{item.suppliers.email}</p>
                  </div>
                )}
                {item.suppliers.phone && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Teléfono</label>
                    <p className="mt-1 text-sm">{item.suppliers.phone}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Recent Movements */}
      {movements && movements.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Movimientos Recientes</CardTitle>
            <CardDescription>Historial de cambios en este item</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {movements.map((movement) => (
                <div key={movement.id} className="flex items-center justify-between border-b pb-2">
                  <div>
                    <p className="font-medium capitalize">{movement.movement_type}</p>
                    <p className="text-sm text-muted-foreground">
                      Por {movement.profiles?.full_name} • {new Date(movement.created_at).toLocaleDateString()}
                    </p>
                    {movement.notes && <p className="text-sm text-muted-foreground">{movement.notes}</p>}
                  </div>
                  <div className="text-right">
                    <p className="font-medium">
                      {movement.quantity > 0 ? "+" : ""}
                      {movement.quantity}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {movement.previous_quantity} → {movement.new_quantity}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Additional Notes */}
      {item.notes && (
        <Card>
          <CardHeader>
            <CardTitle>Notas Adicionales</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm">{item.notes}</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
