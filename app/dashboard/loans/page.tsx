import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import Link from "next/link"
import { LoansTable } from "@/components/loans/loans-table"
import { LoansFilters } from "@/components/loans/loans-filters"

interface SearchParams {
  status?: string
  borrower?: string
  item?: string
  page?: string
}

export default async function LoansPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  // Get user profile
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  // Build query based on user role
  let query = supabase.from("loans").select(`
      *,
      inventory_items(id, name, serial_number),
      profiles!loans_borrower_id_fkey(id, full_name, email, department),
      approver:profiles!loans_approved_by_fkey(full_name)
    `)

  // If not admin, only show user's own loans
  if (profile?.role !== "admin") {
    query = query.eq("borrower_id", user.id)
  }

  // Apply filters
  if (searchParams.status) {
    query = query.eq("status", searchParams.status)
  }
  if (searchParams.borrower && profile?.role === "admin") {
    query = query.eq("borrower_id", searchParams.borrower)
  }
  if (searchParams.item) {
    query = query.eq("item_id", searchParams.item)
  }

  const { data: loans } = await query.order("created_at", { ascending: false })

  // Get filter options for admins
  let borrowers: any[] = []
  let items: any[] = []

  if (profile?.role === "admin") {
    const [{ data: borrowersData }, { data: itemsData }] = await Promise.all([
      supabase.from("profiles").select("id, full_name").order("full_name"),
      supabase.from("inventory_items").select("id, name").order("name"),
    ])
    borrowers = borrowersData || []
    items = itemsData || []
  }

  const statusOptions = [
    { value: "activo", label: "Activo" },
    { value: "devuelto", label: "Devuelto" },
    { value: "vencido", label: "Vencido" },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Préstamos</h1>
          <p className="text-muted-foreground">
            {profile?.role === "admin" ? "Gestiona todos los préstamos" : "Tus préstamos de herramientas"}
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/loans/request">
            <Plus className="mr-2 h-4 w-4" />
            Solicitar Préstamo
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filtros</CardTitle>
        </CardHeader>
        <CardContent>
          <LoansFilters
            borrowers={borrowers}
            items={items}
            statusOptions={statusOptions}
            currentFilters={searchParams}
            userRole={profile?.role}
          />
        </CardContent>
      </Card>

      {/* Loans Table */}
      <Card>
        <CardHeader>
          <CardTitle>Préstamos ({loans?.length || 0})</CardTitle>
          <CardDescription>
            {profile?.role === "admin" ? "Todos los préstamos del sistema" : "Historial de tus préstamos"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <LoansTable loans={loans || []} userRole={profile?.role} currentUserId={user.id} />
        </CardContent>
      </Card>
    </div>
  )
}
