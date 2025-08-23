"use client"

import { useFormState } from "react-dom"
import { useEffect } from "react"
import { useFormStatus } from "react-dom"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, Package } from "lucide-react"
import { signIn } from "@/lib/actions"

function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <Button type="submit" disabled={pending} className="w-full bg-blue-600 hover:bg-blue-700 text-white">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Iniciando sesión...
        </>
      ) : (
        "Iniciar Sesión"
      )}
    </Button>
  )
}

export default function LoginForm() {
  const [state, formAction] : any = useFormState(signIn, null)
  const router = useRouter()

  console.log("🖥️ [LOGIN-FORM] Estado actual:", state)

  useEffect(() => {
    console.log("🔄 [LOGIN-FORM] useEffect ejecutado, estado:", state)
    if (state?.success) {
      console.log("✅ [LOGIN-FORM] Login exitoso, redirigiendo a dashboard con recarga completa")
      // Usamos window.location.href para garantizar una recarga completa
      window.location.href = "/dashboard"
    }
  }, [state, router])

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Package className="h-12 w-12 text-blue-600" />
          </div>
          <CardTitle className="text-2xl font-bold">Sistema de Inventario</CardTitle>
          <CardDescription>Ingresa tus credenciales para acceder al sistema</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="space-y-4">
            {state?.error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
                {state.error}
              </div>
            )}

            {state?.success && (
              <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md text-sm">
                {state.success}
              </div>
            )}

            <div className="space-y-2">
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Correo Electrónico
              </label>
              <Input id="email" name="email" type="email" placeholder="tu@empresa.com" required className="w-full" />
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Contraseña
              </label>
              <Input id="password" name="password" type="password" required className="w-full" />
            </div>

            <SubmitButton />
          </form>

          <div className="mt-6 text-center text-sm text-gray-600">
            <p>¿Necesitas acceso? Contacta a tu administrador</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
