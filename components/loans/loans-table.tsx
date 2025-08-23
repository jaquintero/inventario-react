"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { CheckCircle, Clock, Eye } from "lucide-react"
import Link from "next/link"
import { approveLoan, returnLoan } from "@/lib/actions"

interface Loan {
  id: string
  loan_date: string
  expected_return_date: string
  actual_return_date?: string
  status: "activo" | "devuelto" | "vencido"
  purpose?: string
  notes?: string
  inventory_items?: { id: string; name: string; serial_number?: string }
  profiles?: { id: string; full_name: string; email: string; department?: string }
  approver?: { full_name: string }
}

interface LoansTableProps {
  loans: Loan[]
  userRole?: "admin" | "solicitante"
  currentUserId: string
}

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

export function LoansTable({ loans, userRole, currentUserId }: LoansTableProps) {
  if (loans.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No se encontraron préstamos.</p>
      </div>
    )
  }

  const handleApprove = async (loanId: string) => {
    await approveLoan(loanId)
  }

  const handleReturn = async (loanId: string) => {
    await returnLoan(loanId)
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Item</TableHead>
            {userRole === "admin" && <TableHead>Solicitante</TableHead>}
            <TableHead>Fecha Préstamo</TableHead>
            <TableHead>Fecha Esperada</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead>Propósito</TableHead>
            <TableHead className="text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loans.map((loan) => {
            const isOverdue =
              loan.status === "activo" && new Date(loan.expected_return_date) < new Date() && !loan.actual_return_date
            const canReturn = loan.status === "activo" && (userRole === "admin" || loan.profiles?.id === currentUserId)

            return (
              <TableRow key={loan.id}>
                <TableCell>
                  <div>
                    <div className="font-medium">{loan.inventory_items?.name}</div>
                    {loan.inventory_items?.serial_number && (
                      <div className="text-sm text-muted-foreground">S/N: {loan.inventory_items.serial_number}</div>
                    )}
                  </div>
                </TableCell>
                {userRole === "admin" && (
                  <TableCell>
                    <div>
                      <div className="font-medium">{loan.profiles?.full_name}</div>
                      <div className="text-sm text-muted-foreground">{loan.profiles?.department}</div>
                    </div>
                  </TableCell>
                )}
                <TableCell>{new Date(loan.loan_date).toLocaleDateString()}</TableCell>
                <TableCell>
                  <div className={isOverdue ? "text-red-600 font-medium" : ""}>
                    {new Date(loan.expected_return_date).toLocaleDateString()}
                    {isOverdue && <div className="text-xs">¡Vencido!</div>}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge className={statusColors[isOverdue ? "vencido" : loan.status]}>
                    {statusLabels[isOverdue ? "vencido" : loan.status]}
                  </Badge>
                </TableCell>
                <TableCell className="max-w-[200px] truncate">{loan.purpose || "N/A"}</TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/dashboard/loans/${loan.id}`}>
                        <Eye className="h-4 w-4" />
                      </Link>
                    </Button>
                    {canReturn && (
                      <Button variant="ghost" size="sm" onClick={() => handleReturn(loan.id)}>
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      </Button>
                    )}
                    {userRole === "admin" && loan.status === "activo" && (
                      <Button variant="ghost" size="sm">
                        <Clock className="h-4 w-4 text-blue-600" />
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
