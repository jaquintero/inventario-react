"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2 } from "lucide-react"

interface AddItemFormProps {
  categories: Array<{ id: string; name: string }>
  suppliers: Array<{ id: string; name: string }>
  locations: Array<{ id: string; name: string }>
}

export function AddItemForm({ categories, suppliers, locations }: AddItemFormProps) {
  const [formState, setFormState] = useState({
    loading: false,
    error: null as string | null,
    success: null as string | null,
  })

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    // Preserve reference to form before async operations
    const form = event.currentTarget as HTMLFormElement
    setFormState({ ...formState, loading: true, error: null })

    const formData = new FormData(event.currentTarget)
    const data = Object.fromEntries(formData.entries())
    
    const response = await fetch("/api/inventory/add", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    })

    if (response.ok) {
      setFormState({ loading: false, success: "Artículo agregado exitosamente", error: null })
      // Limpia los campos del formulario
      form.reset()
    } else {
      const error = await response.json()
      setFormState({ loading: false, success: null, error: error.error || "Error desconocido" })
    }
  }

  return (
    <Card className="max-w-4xl mx-auto mt-8">
      <CardHeader>
        <CardTitle className="text-center text-2xl font-bold">Agregar Nuevo Artículo</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Mensajes de error y éxito */}
          {formState.error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
              {formState.error}
            </div>
          )}
          {formState.success && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md text-sm">
              {formState.success}
            </div>
          )}

          {/* Código del artículo */}
          <div className="space-y-2">
            <label htmlFor="code" className="block text-sm font-medium text-gray-700">
              Código del artículo
            </label>
            <Input
              id="code"
              name="code"
              type="text"
              required
              placeholder="Ej. CODE12345"
              className="w-full"
            />
          </div>

          {/* Nombre del artículo */}
          <div className="space-y-2">
            <label htmlFor="name" className="block text-sm font-medium text-gray-700">
              Nombre del artículo
            </label>
            <Input id="name" name="name" type="text" required placeholder="Ej. Laptop Dell XPS 13" />
          </div>

          {/* Descripción */}
          <div className="space-y-2">
            <label htmlFor="description" className="block text-sm font-medium text-gray-700">
              Descripción
            </label>
            <Textarea id="description" name="description" placeholder="Detalles adicionales del artículo" />
          </div>

          {/* Categoría */}
          <div className="space-y-2">
            <label htmlFor="category" className="block text-sm font-medium text-gray-700">
              Categoría
            </label>
            <Select name="category" required>
              <SelectTrigger>
                <SelectValue placeholder="Selecciona una categoría" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category, i) => (
                  <SelectItem key={i} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Proveedor */}
          <div className="space-y-2">
            <label htmlFor="supplier" className="block text-sm font-medium text-gray-700">
              Proveedor
            </label>
            <Select name="supplier" required>
              <SelectTrigger>
                <SelectValue placeholder="Selecciona un proveedor" />
              </SelectTrigger>
              <SelectContent>
                {suppliers.map((supplier, i) => (
                  <SelectItem key={i} value={supplier.id}>
                    {supplier.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Ubicación */}
          <div className="space-y-2">
            <label htmlFor="location" className="block text-sm font-medium text-gray-700">
              Ubicación
            </label>
            <Select name="location" required>
              <SelectTrigger>
                <SelectValue placeholder="Selecciona una ubicación" />
              </SelectTrigger>
              <SelectContent>
                {locations.map((location, i) => (
                  <SelectItem key={i} value={location.id}>
                    {location.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Número de serie */}
          <div className="space-y-2">
            <label htmlFor="serial_number" className="block text-sm font-medium text-gray-700">
              Número de serie
            </label>
            <Input id="serial_number" name="serial_number" type="text" placeholder="Ej. SN123456789" />
          </div>

          {/* Precio de compra */}
          <div className="space-y-2">
            <label htmlFor="purchase_price" className="block text-sm font-medium text-gray-700">
              Precio de compra
            </label>
            <Input id="purchase_price" name="purchase_price" type="number" step="0.01" placeholder="Ej. 1200.50" />
          </div>

          {/* Cantidad */}
          <div className="space-y-2">
            <label htmlFor="quantity" className="block text-sm font-medium text-gray-700">
              Cantidad
            </label>
            <Input
              id="quantity"
              name="quantity"
              type="number"
              required
              placeholder="Ej. 10"
              className="w-full"
            />
          </div>

          {/* Botón de envío */}
          <Button type="submit" disabled={formState.loading} className="w-full">
            {formState.loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Agregando artículo...
              </>
            ) : (
              "Agregar Artículo"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}