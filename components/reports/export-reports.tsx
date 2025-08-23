"use client"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Download, FileText, FileSpreadsheet } from "lucide-react"

export function ExportReports() {
  

  return (
    <DropdownMenu>      
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Reportes de Inventario</DropdownMenuLabel>
        <DropdownMenuItem onClick={() => handleExport("PDF", "inventario")}>
          <FileText className="mr-2 h-4 w-4" />
          Inventario (PDF)
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleExport("Excel", "inventario")}>
          <FileSpreadsheet className="mr-2 h-4 w-4" />
          Inventario (Excel)
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Reportes de Préstamos</DropdownMenuLabel>
        <DropdownMenuItem onClick={() => handleExport("PDF", "préstamos")}>
          <FileText className="mr-2 h-4 w-4" />
          Préstamos (PDF)
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleExport("Excel", "préstamos")}>
          <FileSpreadsheet className="mr-2 h-4 w-4" />
          Préstamos (Excel)
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Reportes Personalizados</DropdownMenuLabel>
        <DropdownMenuItem onClick={() => handleExport("PDF", "completo")}>
          <FileText className="mr-2 h-4 w-4" />
          Reporte Completo (PDF)
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
