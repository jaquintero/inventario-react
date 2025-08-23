"use client"

import { useState } from "react"
// Removed useFormStatus; using local loading state instead
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, UserPlus } from "lucide-react"
import { adminRegisterUser } from "@/lib/actions"


export default function RegisterUserForm() {
  const [formState, setFormState] = useState({ loading: false, error: null as string | null, success: null as string | null })
  
  // Handle form submission via API

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormState({ ...formState, loading: true, error: null })
    const data = Object.fromEntries(new FormData(event.currentTarget).entries())
    const res = await fetch('/api/admin/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (res.ok) {
      setFormState({ loading: false, success: 'Usuario registrado exitosamente', error: null })
      event.currentTarget.reset()
    } else {
      const err = await res.json()
      setFormState({ loading: false, success: null, error: err.error || 'Error desconocido' })
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserPlus className="h-5 w-5" />
          Registrar Nuevo Usuario
        </CardTitle>
        <CardDescription>Solo los administradores pueden registrar nuevos usuarios en el sistema</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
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

          <div className="space-y-2">
            <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">
              Nombre Completo
            </label>
            <Input id="fullName" name="fullName" type="text" placeholder="Juan Pérez" required className="w-full" />
          </div>

          <div className="space-y-2">
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              Correo Electrónico
            </label>
            <Input id="email" name="email" type="email" placeholder="juan@empresa.com" required className="w-full" />
          </div>

          <div className="space-y-2">
            <label htmlFor="department" className="block text-sm font-medium text-gray-700">
              Departamento
            </label>
            <Input
              id="department"
              name="department"
              type="text"
              placeholder="Ej: Mantenimiento, IT, Producción"
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="role" className="block text-sm font-medium text-gray-700">
              Rol
            </label>
            <Select name="role" required>
              <SelectTrigger>
                <SelectValue placeholder="Seleccionar rol" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="solicitante">Solicitante</SelectItem>
                <SelectItem value="admin">Administrador</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
              Contraseña Temporal
            </label>
            <Input id="password" name="password" type="password" required className="w-full" />
          </div>

          <Button type="submit" disabled={formState.loading} className="w-full">
            {formState.loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Registrando usuario...
              </>
            ) : (
              <>
                <UserPlus className="mr-2 h-4 w-4" />
                Registrar Usuario
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
