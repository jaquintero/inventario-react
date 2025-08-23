import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, CheckCircle, XCircle, Clock, Package, User } from "lucide-react"
import Link from "next/link"

export default async function LoanDetailPage({ params }: { params: { id: string } }) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  // Get user profile
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()

  // Get loan details
  const { data: loan, error } = await supabase
    .from("loans")
    .select(`
      *,
      inventory_items(id, name, description, serial_number, categories(name), locations(name)),
      profiles!loans_borrower_id_fkey(id, full_name, email, department, phone),
      approver:profiles!loans_approved_by_fkey(full_name)
    `)
    .eq("id", params.id)
    .single()

  if (error || !loan) {
    notFound()
  }

  // Check if user can view this loan
  if (profile?.role !== "admin" && loan.borrower_id !== user.id) {
    notFound()
  }

  const isOverdue = loan.status === "activo" && new Date(loan.expected_return_date) < new Date()
  const canReturn = loan.status === "activo" && (profile?.role === "admin" || loan.borrower_id === user.id)
  const canApprove = profile?.role === "admin" && !loan.approved_by

  const statusColors = {
    activo: "bg-green-100 text-green-700",
    devuelto: "bg-gray-100 text-gray-700",
    vencido: "bg-red-100 text-red-700",
  }

  const statusLabels = {
    activo: "Activo",
    devuelto: "Devuelto",
    vencido: "Vencido",
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" asChild>
            <Link href="/dashboard/loans">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Préstamo #{loan.id.slice(-8)}</h1>
            <p className="text-muted-foreground">Detalles del préstamo</p>
          </div>
        </div>

        <div className="flex gap-2">
          {canApprove && (
            <Button className="bg-green-600 hover:bg-green-700">
              <CheckCircle className="mr-2 h-4 w-4" />
              Aprobar
            </Button>
          )}
          {canReturn && (
            <Button variant="outline">
              <CheckCircle className="mr-2 h-4 w-4" />
              Marcar como Devuelto
            </Button>
          )}
          {profile?.role === "admin" && loan.status === "activo" && (
            <Button variant="destructive">
              <XCircle className="mr-2 h-4 w-4" />
              Cancelar Préstamo
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Loan Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Estado del Préstamo
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">Estado Actual</label>
              <div className="mt-1">
                <Badge className={statusColors[isOverdue ? "vencido" : loan.status]} size="lg">
                  {statusLabels[isOverdue ? "vencido" : loan.status]}
                  {isOverdue && " - ¡Vencido!"}
                </Badge>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Fecha de Préstamo</label>
                <p className="mt-1 font-medium">{new Date(loan.loan_date).toLocaleDateString()}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Fecha Esperada</label>
                <p className={`mt-1 font-medium ${isOverdue ? "text-red-600" : ""}`}>
                  {new Date(loan.expected_return_date).toLocaleDateString()}
                </p>
              </div>
            </div>

            {loan.actual_return_date && (
              <div>
                <label className="text-sm font-medium text-muted-foreground">Fecha de Devolución</label>
                <p className="mt-1 font-medium text-green-600">
                  {new Date(loan.actual_return_date).toLocaleDateString()}
                </p>
              </div>
            )}

            {loan.approver && (
              <div>
                <label className="text-sm font-medium text-muted-foreground">Aprobado por</label>
                <p className="mt-1">{loan.approver.full_name}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Item Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Item Prestado
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="font-semibold text-lg">{loan.inventory_items?.name}</h3>
              {loan.inventory_items?.description && (
                <p className="text-sm text-muted-foreground mt-1">{loan.inventory_items.description}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Categoría</label>
                <p className="mt-1">{loan.inventory_items?.categories?.name || "N/A"}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Ubicación</label>
                <p className="mt-1">{loan.inventory_items?.locations?.name || "N/A"}</p>
              </div>
            </div>

            {loan.inventory_items?.serial_number && (
              <div>
                <label className="text-sm font-medium text-muted-foreground">Número de Serie</label>
                <p className="mt-1 font-mono text-sm">{loan.inventory_items.serial_number}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Borrower Information */}
        {profile?.role === "admin" && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Información del Solicitante
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Nombre</label>
                <p className="mt-1 font-medium">{loan.profiles?.full_name}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Email</label>
                  <p className="mt-1 text-sm">{loan.profiles?.email}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Departamento</label>
                  <p className="mt-1 text-sm">{loan.profiles?.department || "N/A"}</p>
                </div>
              </div>

              {loan.profiles?.phone && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Teléfono</label>
                  <p className="mt-1 text-sm">{loan.profiles.phone}</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Loan Details */}
        <Card>
          <CardHeader>
            <CardTitle>Detalles del Préstamo</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">Propósito</label>
              <p className="mt-1">{loan.purpose || "No especificado"}</p>
            </div>

            {loan.notes && (
              <div>
                <label className="text-sm font-medium text-muted-foreground">Notas</label>
                <p className="mt-1 text-sm">{loan.notes}</p>
              </div>
            )}

            <div>
              <label className="text-sm font-medium text-muted-foreground">Fecha de Solicitud</label>
              <p className="mt-1 text-sm">{new Date(loan.created_at).toLocaleString()}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Timeline or History could go here */}
    </div>
  )
}
