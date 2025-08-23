import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { InventoryReports } from "@/components/reports/inventory-reports"
import { LoansReports } from "@/components/reports/loans-reports"
import { UsageReports } from "@/components/reports/usage-reports"
import { ExportReports } from "@/components/reports/export-reports"

export default async function ReportsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Check if user is admin
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()

  if (profile?.role !== "admin") {
    redirect("/dashboard")
  }

  // Get data for reports
  const [
    { data: inventoryStats },
    { data: loanStats },
    { data: categoryStats },
    { data: locationStats },
    { data: monthlyLoans },
    { data: topBorrowers },
    { data: mostLoanedItems },
    { data: overdueLoans },
  ] = await Promise.all([
    // Inventory statistics
    supabase.rpc("get_inventory_stats"),
    // Loan statistics
    supabase.rpc("get_loan_stats"),
    // Category distribution
    supabase
      .from("inventory_items")
      .select("categories(name), quantity")
      .not("categories", "is", null),
    // Location distribution
    supabase
      .from("inventory_items")
      .select("locations(name), quantity")
      .not("locations", "is", null),
    // Monthly loans (last 12 months)
    supabase.rpc("get_monthly_loans"),
    // Top borrowers
    supabase.rpc("get_top_borrowers"),
    // Most loaned items
    supabase.rpc("get_most_loaned_items"),
    // Overdue loans
    supabase
      .from("loans")
      .select(`
        *,
        inventory_items(name),
        profiles!loans_borrower_id_fkey(full_name)
      `)
      .eq("status", "activo")
      .lt("expected_return_date", new Date().toISOString()),
  ])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Reportes y Análisis</h1>
          <p className="text-muted-foreground">Análisis detallado del sistema de inventario</p>
        </div>
        <ExportReports />
      </div>

      <Tabs defaultValue="inventory" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="inventory">Inventario</TabsTrigger>
          <TabsTrigger value="loans">Préstamos</TabsTrigger>
          <TabsTrigger value="usage">Uso y Tendencias</TabsTrigger>
          <TabsTrigger value="alerts">Alertas</TabsTrigger>
        </TabsList>

        <TabsContent value="inventory" className="space-y-6">
          <InventoryReports
            inventoryStats={inventoryStats as any}
            categoryStats={categoryStats as any}
            locationStats={locationStats as any}
          />
        </TabsContent>

        <TabsContent value="loans" className="space-y-6">
          <LoansReports
            loanStats={loanStats}
            topBorrowers={topBorrowers}
            mostLoanedItems={mostLoanedItems}
            monthlyLoans={monthlyLoans}
          />
        </TabsContent>

        <TabsContent value="usage" className="space-y-6">
          <UsageReports monthlyLoans={monthlyLoans} categoryStats={categoryStats || []} />
        </TabsContent>

        <TabsContent value="alerts" className="space-y-6">
          <div className="grid gap-6">
            {/* Overdue Loans Alert */}
            <Card>
              <CardHeader>
                <CardTitle className="text-red-600">Préstamos Vencidos</CardTitle>
                <CardDescription>Items que debieron ser devueltos</CardDescription>
              </CardHeader>
              <CardContent>
                {overdueLoans && overdueLoans.length > 0 ? (
                  <div className="space-y-4">
                    {overdueLoans.map((loan: any) => (
                      <div key={loan.id} className="flex items-center justify-between p-4 border rounded-lg bg-red-50">
                        <div>
                          <p className="font-medium">{loan.inventory_items?.name}</p>
                          <p className="text-sm text-muted-foreground">Prestado a: {loan.profiles?.full_name}</p>
                          <p className="text-sm text-red-600">
                            Vencido desde: {new Date(loan.expected_return_date).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-muted-foreground">
                            {Math.ceil(
                              (new Date().getTime() - new Date(loan.expected_return_date).getTime()) /
                                (1000 * 60 * 60 * 24),
                            )}{" "}
                            días vencido
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground">No hay préstamos vencidos</p>
                )}
              </CardContent>
            </Card>

            {/* Low Stock Alert */}
            <Card>
              <CardHeader>
                <CardTitle className="text-orange-600">Stock Bajo</CardTitle>
                <CardDescription>Items que necesitan reposición</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-muted-foreground">Cargando alertas de stock...</div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
