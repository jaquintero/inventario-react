import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Package, AlertTriangle, HandHeart, Plus, ArrowRightLeft, ArrowLeftRight, List } from "lucide-react"
import Link from "next/link"

export default async function DashboardPage() {
  const supabase = await createClient()

  // Get current user and role
  const {
    data: { user },
  } = await supabase.auth.getUser()

  let userRole = null
  if (user) {
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()
    userRole = profile?.role
  }

  // Get dashboard statistics
  const [{ count: totalItems }, { count: lowStockItems }, { count: activeLoans }, { count: overdueLoans }] =
    await Promise.all([
      supabase.from("inventory_items").select("*", { count: "exact", head: true }),
      supabase.from("inventory_items").select("*", { count: "exact", head: true }).lt("quantity", "min_quantity"),
      supabase.from("loans").select("*", { count: "exact", head: true }).eq("status", "activo"),
      supabase.from("loans").select("*", { count: "exact", head: true }).eq("status", "vencido"),
    ])

  // Get recent items
  const { data: recentItems } = await supabase
    .from("inventory_items")
    .select(`
      *,
      categories(name),
      locations(name)
    `)
    .order("created_at", { ascending: false })
    .limit(5)

  // Get recent loans
  const { data: recentLoans } = await supabase
    .from("loans")
    .select(`
      *,
      inventory_items(name),
      profiles!loans_borrower_id_fkey(full_name)
    `)
    .order("created_at", { ascending: false })
    .limit(5)

  const stats = [
    {
      title: "Total de Artículos",
      value: totalItems || 0,
      description: "Artículos en inventario",
      icon: Package,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "Stock Bajo",
      value: lowStockItems || 0,
      description: "Artículos con stock mínimo",
      icon: AlertTriangle,
      color: "text-orange-600",
      bgColor: "bg-orange-100",
    },
    {
      title: "Préstamos Activos",
      value: activeLoans || 0,
      description: "Artículos prestados",
      icon: HandHeart,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: "Préstamos Vencidos",
      value: overdueLoans || 0,
      description: "Requieren atención",
      icon: AlertTriangle,
      color: "text-red-600",
      bgColor: "bg-red-100",
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Panel de Control</h1>
        <p className="text-muted-foreground">Resumen general del sistema de inventario</p>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-3">
        {userRole === "solicitante" && (
          <Link href="/dashboard/requisitions">
            <Button size="lg" variant="outline" className="w-full h-20 text-lg bg-transparent">
              <List className="mr-2 h-6 w-6" />
              Requisiciones
            </Button>
          </Link>
        )}
        {userRole === "admin" && (
          <Link href="/dashboard/inventory/add">
            <Button size="lg" className="w-full h-20 text-lg">
              <Plus className="mr-2 h-6 w-6" />
              Agregar Inventario
            </Button>
          </Link>
        )}
        <Link href="/dashboard/loans/request">
          <Button size="lg" variant="outline" className="w-full h-20 text-lg bg-transparent">
            <ArrowRightLeft className="mr-2 h-6 w-6" />
            Solicitar Préstamo
          </Button>
        </Link>
        <Link href="/dashboard/loans">
          <Button size="lg" variant="outline" className="w-full h-20 text-lg bg-transparent">
            <ArrowLeftRight className="mr-2 h-6 w-6" />
            Gestionar Devoluciones
          </Button>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <div className={`rounded-full p-2 ${stat.bgColor}`}>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">{stat.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Recent Items */}
        <Card>
          <CardHeader>
            <CardTitle>Artículos Recientes</CardTitle>
            <CardDescription>Últimos artículos agregados al inventario</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentItems?.map((item) => (
                <div key={item.id} className="flex items-center space-x-4">
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium leading-none">{item.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {item.categories?.name} • {item.locations?.name}
                    </p>
                  </div>
                  <div className="text-sm text-muted-foreground">Cant: {item.quantity}</div>
                </div>
              )) || <p className="text-sm text-muted-foreground">No hay artículos recientes</p>}
            </div>
          </CardContent>
        </Card>

        {/* Recent Loans */}
        <Card>
          <CardHeader>
            <CardTitle>Préstamos Recientes</CardTitle>
            <CardDescription>Últimas solicitudes de préstamo</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentLoans?.map((loan) => (
                <div key={loan.id} className="flex items-center space-x-4">
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium leading-none">{loan.inventory_items?.name}</p>
                    <p className="text-sm text-muted-foreground">{loan.profiles?.full_name}</p>
                  </div>
                  <div
                    className={`text-xs px-2 py-1 rounded-full ${
                      loan.status === "activo"
                        ? "bg-green-100 text-green-700"
                        : loan.status === "vencido"
                          ? "bg-red-100 text-red-700"
                          : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {loan.status}
                  </div>
                </div>
              )) || <p className="text-sm text-muted-foreground">No hay préstamos recientes</p>}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
