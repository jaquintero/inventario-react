"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Scan, Filter } from "lucide-react"
import { useRouter } from "next/navigation"

interface AdvancedSearchProps {
  categories: Array<{ id: string; name: string }>
  locations: Array<{ id: string; name: string }>
}

export function AdvancedSearch({ categories, locations }: AdvancedSearchProps) {
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState("")
  const [category, setCategory] = useState("all")
  const [location, setLocation] = useState("all")
  const [status, setStatus] = useState("all")
  const [searchType, setSearchType] = useState("name")

  const handleSearch = () => {
    const params = new URLSearchParams()

    if (searchTerm) {
      if (searchType === "barcode") {
        params.set("barcode", searchTerm)
      } else if (searchType === "serial") {
        params.set("serial", searchTerm)
      } else {
        params.set("search", searchTerm)
      }
    }

    if (category !== "all") params.set("category", category)
    if (location !== "all") params.set("location", location)
    if (status !== "all") params.set("status", status)

    router.push(`/dashboard/inventory?${params.toString()}`)
  }

  const handleBarcodeSearch = () => {
    // This would typically integrate with a barcode scanner
    // For now, we'll just focus the input and change the search type
    setSearchType("barcode")
    document.getElementById("search-input")?.focus()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Search className="h-5 w-5" />
          Búsqueda Avanzada
        </CardTitle>
        <CardDescription>Encuentra items específicos usando múltiples criterios</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <div className="flex-1">
            <Input
              id="search-input"
              placeholder={
                searchType === "barcode"
                  ? "Escanea o ingresa código de barras..."
                  : searchType === "serial"
                    ? "Ingresa número de serie..."
                    : "Buscar por nombre..."
              }
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            />
          </div>
          <Select value={searchType} onValueChange={setSearchType}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="name">Por Nombre</SelectItem>
              <SelectItem value="barcode">Código de Barras</SelectItem>
              <SelectItem value="serial">Número de Serie</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={handleBarcodeSearch}>
            <Scan className="h-4 w-4" />
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger>
              <SelectValue placeholder="Categoría" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las categorías</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={location} onValueChange={setLocation}>
            <SelectTrigger>
              <SelectValue placeholder="Ubicación" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las ubicaciones</SelectItem>
              {locations.map((loc) => (
                <SelectItem key={loc.id} value={loc.id}>
                  {loc.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger>
              <SelectValue placeholder="Estado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los estados</SelectItem>
              <SelectItem value="disponible">Disponible</SelectItem>
              <SelectItem value="prestado">Prestado</SelectItem>
              <SelectItem value="mantenimiento">Mantenimiento</SelectItem>
              <SelectItem value="fuera_de_servicio">Fuera de Servicio</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-2">
          <Button onClick={handleSearch} className="flex-1">
            <Search className="mr-2 h-4 w-4" />
            Buscar
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setSearchTerm("")
              setCategory("all")
              setLocation("all")
              setStatus("all")
              setSearchType("name")
            }}
          >
            <Filter className="mr-2 h-4 w-4" />
            Limpiar
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
