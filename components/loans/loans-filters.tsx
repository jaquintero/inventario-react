"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"

interface LoansFiltersProps {
  borrowers: Array<{ id: string; full_name: string }>
  items: Array<{ id: string; name: string }>
  statusOptions: Array<{ value: string; label: string }>
  currentFilters: {
    status?: string
    borrower?: string
    item?: string
  }
  userRole?: "admin" | "solicitante"
}

export function LoansFilters({ borrowers, items, statusOptions, currentFilters, userRole }: LoansFiltersProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const updateFilter = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString())

    if (value && value !== "all") {
      params.set(key, value)
    } else {
      params.delete(key)
    }

    params.delete("page")
    router.push(`/dashboard/loans?${params.toString()}`)
  }

  const clearAllFilters = () => {
    router.push("/dashboard/loans")
  }

  return (
    <div className="flex flex-wrap gap-4">
      <div className="min-w-[150px]">
        <Select value={currentFilters.status || "all"} onValueChange={(value) => updateFilter("status", value)}>
          <SelectTrigger>
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los estados</SelectItem>
            {statusOptions.map((status) => (
              <SelectItem key={status.value} value={status.value}>
                {status.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {userRole === "admin" && (
        <>
          <div className="min-w-[200px]">
            <Select value={currentFilters.borrower || "all"} onValueChange={(value) => updateFilter("borrower", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Solicitante" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los solicitantes</SelectItem>
                {borrowers.map((borrower) => (
                  <SelectItem key={borrower.id} value={borrower.id}>
                    {borrower.full_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="min-w-[200px]">
            <Select value={currentFilters.item || "all"} onValueChange={(value) => updateFilter("item", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Item" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los items</SelectItem>
                {items.map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </>
      )}

      {(currentFilters.status || currentFilters.borrower || currentFilters.item) && (
        <Button variant="outline" onClick={clearAllFilters}>
          <X className="mr-2 h-4 w-4" />
          Limpiar filtros
        </Button>
      )}
    </div>
  )
}
