"use client";

import React, { useState, useRef, FormEvent, ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
// import { randomUUID } from "crypto"; // Usa la API Web Crypto en su lugar
// Definición de item de inventario
interface ItemOption {
  id: string;
  name: string;
  code: string;
  quantity: number;
}

interface RequisitionFormProps {
  items: ItemOption[];
}

export const RequisitionForm: React.FC<RequisitionFormProps> = ({ items }) => {
  // Estados para búsqueda y selección
  const [searchTerm, setSearchTerm] = useState("")
  const [suggestions, setSuggestions] = useState<ItemOption[]>([])
  type SelectedItem = ItemOption & { quantity: number; out_of_stock: boolean; isCustom?: boolean }
  const [selectedItems, setSelectedItems] = useState<SelectedItem[]>([])
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const formRef = useRef<HTMLFormElement>(null)

  // Alternar estado fuera de inventario
  function toggleOutOfStock(id: string) {
    setSelectedItems(prev =>
      prev.map(it =>
        it.id === id ? { ...it, out_of_stock: !it.out_of_stock } : it
      )
    )
  }

  // Enviar requisición
  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!formRef.current) return
    const payload = selectedItems.map(it => ({
      // Para items personalizados, item_id null para no violar FK
      item_id: it.isCustom ? null : it.id,
      quantity: it.quantity,
      item_code: it.code,
      item_name: it.name,
      out_of_stock: it.out_of_stock,
    }))
    try {
      const res = await fetch("/api/requisitions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: payload }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Error al crear requisición")
      setSuccess("Requisición creada exitosamente")
      setError(null)
      setSelectedItems([])
    } catch (err: any) {
      setError(err.message)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Requisición de Artículos</CardTitle>
        <CardDescription>Busca y selecciona productos para requisitar</CardDescription>
      </CardHeader>
      <CardContent>
        {/* Agregar item personalizado */}
        <div className="mb-4">
          <Button
            variant="outline"
            onClick={() =>
              setSelectedItems(prev => [
                ...prev,
                { id: crypto.randomUUID(), name: "", code: "", quantity: 1, out_of_stock: false, isCustom: true },
              ])
            }
          >
            + Agregar item fuera de inventario
          </Button>
        </div>
        {error && <div className="mb-2 text-red-600">{error}</div>}
        {success && <div className="mb-2 text-green-600">{success}</div>}
        {/* Campo de búsqueda */}
        <div className="mb-4 relative">
          <Input
            type="text"
            placeholder="Buscar inventario..."
            value={searchTerm}
            onChange={e => {
              const term = e.target.value
              setSearchTerm(term)
              setSuggestions(
                items.filter(it =>
                  it.name.toLowerCase().includes(term.toLowerCase()) ||
                  it.code.toLowerCase().includes(term.toLowerCase())
                )
              )
            }}
            className="w-full"
          />
          {suggestions.length > 0 && (
            <ul className="absolute z-10 mt-1 max-h-60 w-full overflow-auto bg-white shadow">
              {suggestions.map(it => (
                <li
                  key={it.id}
                  className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                  onClick={() => {
                    setSelectedItems(prev => [...prev, { ...it, quantity: 1, out_of_stock: false }])
                    setSearchTerm("")
                    setSuggestions([])
                  }}
                >
                  {it.name} ({it.code})
                </li>
              ))}
            </ul>
          )}
        </div>
        {/* Tabla de seleccionados */}
        <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre</TableHead>
                <TableHead>Código</TableHead>
                <TableHead>Cantidad</TableHead>
                <TableHead>Fuera Inventario</TableHead>
                <TableHead>Eliminar</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {selectedItems.map(it => (
                <TableRow key={it.id}>
                  <TableCell>
                    {it.isCustom ? (
                      <Input
                        value={it.name}
                        onChange={e =>
                          setSelectedItems(prev =>
                            prev.map(ci => (ci.id === it.id ? { ...ci, name: e.target.value } : ci))
                          )
                        }
                      />
                    ) : (
                      it.name
                    )}
                  </TableCell>
                  <TableCell>
                    {it.isCustom ? (
                      <Input
                        value={it.code}
                        onChange={e =>
                          setSelectedItems(prev =>
                            prev.map(ci => (ci.id === it.id ? { ...ci, code: e.target.value } : ci))
                          )
                        }
                      />
                    ) : (
                      it.code
                    )}
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      min={1}
                      value={it.quantity}
                      onChange={e =>
                        setSelectedItems(prev =>
                          prev.map(ci =>
                            ci.id === it.id ? { ...ci, quantity: Number(e.target.value) } : ci
                          )
                        )
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <input
                      type="checkbox"
                      checked={it.out_of_stock}
                      onChange={() => toggleOutOfStock(it.id)}
                    />
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setSelectedItems(prev => prev.filter(ci => ci.id !== it.id))}
                    >
                      🗑
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Button type="submit">Crear Requisición</Button>
        </form>
      </CardContent>
    </Card>
  );
};
