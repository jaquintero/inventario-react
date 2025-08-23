"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Edit, Trash2, Eye } from "lucide-react"
import Link from "next/link"

interface InventoryItem {
  id: string
  name: string
  description?: string
  serial_number?: string
  quantity: number
  min_quantity: number
  status: "disponible" | "prestado" | "mantenimiento" | "fuera_de_servicio"
  purchase_price?: number
  current_value?: number
  categories?: { id: string; name: string }
  locations?: { id: string; name: string }
  suppliers?: { id: string; name: string }
}

interface InventoryTableProps {
  items: InventoryItem[]
  userRole?: "admin" | "solicitante"
}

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

export function InventoryTable({ items, userRole }: InventoryTableProps) {
  if (items.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No se encontraron items en el inventario.</p>
      </div>
    )
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nombre</TableHead>
            <TableHead>Categoría</TableHead>
            <TableHead>Ubicación</TableHead>
            <TableHead>Cantidad</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead>Valor</TableHead>
            <TableHead className="text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <TableRow key={item.id}>
              <TableCell>
                <div>
                  <div className="font-medium">{item.name}</div>
                  {item.serial_number && <div className="text-sm text-muted-foreground">S/N: {item.serial_number}</div>}
                </div>
              </TableCell>
              <TableCell>{item.categories?.name || "Sin categoría"}</TableCell>
              <TableCell>{item.locations?.name || "Sin ubicación"}</TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <span>{item.quantity}</span>
                  {item.quantity <= item.min_quantity && (
                    <Badge variant="destructive" className="text-xs">
                      Stock bajo
                    </Badge>
                  )}
                </div>
              </TableCell>
              <TableCell>
                <Badge className={statusColors[item.status]}>{statusLabels[item.status]}</Badge>
              </TableCell>
              <TableCell>{item.current_value ? `$${item.current_value.toLocaleString()}` : "N/A"}</TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-2">
                  <Button variant="ghost" size="sm" asChild>
                    <Link href={`/dashboard/inventory/${item.id}`}>
                      <Eye className="h-4 w-4" />
                    </Link>
                  </Button>
                  {userRole === "admin" && (
                    <>
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/dashboard/inventory/${item.id}/edit`}>
                          <Edit className="h-4 w-4" />
                        </Link>
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
