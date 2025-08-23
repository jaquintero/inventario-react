"use client";

import { useState, useRef, FormEvent } from "react";
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, ArrowLeft, Package } from "lucide-react"
import Link from "next/link"

interface RequestLoanFormProps {
  availableItems: Array<{
    code?: string
    quantity: string | number | undefined
    id: string
    name: string
    description?: string
    serial_number?: string
    categories?: { name: string }
    locations?: { name: string }
  }>
}

export function RequestLoanForm({ availableItems }: RequestLoanFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [selectedItem, setSelectedItem] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState<string>("");

  const selectedItemData = availableItems.find((item) => item.id === selectedItem);
  const filteredItems = availableItems.filter((item) => {
    const term = searchTerm.toLowerCase();
    return (
      ((item.code ?? "").toLowerCase().includes(term)) ||
      item.name.toLowerCase().includes(term) ||
      (item.serial_number?.toLowerCase().includes(term) ?? false)
    );
  });

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!formRef.current) return
    setLoading(true)
    setError(null)
    setSuccess(null)
    const formData = new FormData(formRef.current)
    const payload = {
      item_id: formData.get('item_id'),
      quantity: formData.get('quantity'),
      expected_return_date: formData.get('expected_return_date'),
      purpose: formData.get('purpose'),
      notes: formData.get('notes'),
    }
    try {
      const res = await fetch('/api/loans/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Error en la solicitud')
      setSuccess('Solicitud enviada correctamente')
      formRef.current.reset()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full p-6 md:p-12">
      <div className="mb-6">
        <Button variant="outline" asChild>
          <Link href="/dashboard/loans">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver a Préstamos
          </Link>
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Solicitud de Préstamo</CardTitle>
          <CardDescription>Completa los datos para solicitar el préstamo de un item</CardDescription>
        </CardHeader>
        <CardContent>
          <form ref={formRef} onSubmit={handleSubmit} className="space-y-10">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
                {error}
              </div>
            )}
            {success && (
              <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md text-sm">
                {success}
              </div>
            )}
            {/* Búsqueda y selección */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="search" className="block text-sm font-medium text-gray-700">Buscar Item</label>
                <Input
                  id="search"
                  type="text"
                  placeholder="Código, nombre o S/N"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="mt-1 w-full h-12 text-lg"
                />
              </div>
              <div>
                <label htmlFor="item_id" className="block text-sm font-medium text-gray-700">Item a Solicitar *</label>
                <Select name="item_id" required onValueChange={setSelectedItem}>
                  <SelectTrigger className="mt-1 w-full h-12 text-lg">
                    <SelectValue placeholder="Selecciona un item" />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredItems.map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        <div className="flex items-center gap-2">
                          <Package className="h-4 w-4" />
                          <div className="truncate">
                            <span className="font-medium">{item.name}</span>
                            <span className="ml-1 text-xs text-muted-foreground">{item.serial_number}</span>
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            {/* Detalles del ítem seleccionado */}
            {selectedItemData && (
              <Card className="bg-blue-50 border-blue-200">
                <CardContent className="pt-4">
                  <div className="flex items-start gap-3">
                    <Package className="h-5 w-5 text-blue-600 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-blue-900">{selectedItemData.name}</h4>
                      {selectedItemData.description && (
                        <p className="text-sm text-blue-700 mt-1">{selectedItemData.description}</p>
                      )}
                      <div className="text-xs text-blue-600 mt-2">
                        {selectedItemData.categories?.name} • {selectedItemData.locations?.name}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
            {/* Cantidad */}
            {selectedItemData && (
              <div className="space-y-2">
                <label htmlFor="quantity" className="block text-sm font-medium">
                  Cantidad a Solicitar *
                </label>
                <Input
                  id="quantity"
                  name="quantity"
                  type="number"
                  required
                  min={1}
                  max={Number(selectedItemData.quantity)}
                  defaultValue="1"
                  className="w-full h-12 text-lg"
                />
              </div>
            )}
            {/* Fecha y propósito */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label htmlFor="expected_return_date" className="block text-sm font-medium">
                  Fecha de Devolución Esperada *
                </label>
                <Input
                  id="expected_return_date"
                  name="expected_return_date"
                  type="date"
                  required
                  min={new Date().toISOString().split("T")[0]}
                  className="h-12 text-lg"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="purpose" className="block text-sm font-medium">
                  Propósito del Préstamo *
                </label>
                <Input
                  id="purpose"
                  name="purpose"
                  placeholder="Ej: Reparación de equipo, proyecto X"
                  required
                  className="w-full h-12 text-lg"
                />
              </div>
            </div>
            {/* Notas */}
            <div className="space-y-2">
              <label htmlFor="notes" className="block text-sm font-medium">
                Notas Adicionales
              </label>
              <Textarea id="notes" name="notes" placeholder="Información adicional sobre el préstamo..." rows={4} className="text-lg" />
            </div>
            {/* Términos */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
              <h4 className="font-medium text-yellow-800 mb-2">Términos y Condiciones</h4>
              <ul className="text-sm text-yellow-700 space-y-1">
                <li>• El item debe ser devuelto en la fecha acordada</li>
                <li>• Eres responsable del cuidado y mantenimiento durante el préstamo</li>
                <li>• Reporta inmediatamente cualquier daño o problema</li>
                <li>• El préstamo debe ser aprobado por un administrador</li>
              </ul>
            </div>
            {/* Submit */}
            <Button type="submit" disabled={loading} className="w-full py-4 text-lg">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Enviando solicitud...
                </>
              ) : (
                'Enviar Solicitud'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
