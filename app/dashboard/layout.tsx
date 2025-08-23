import type React from "react"
import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Sidebar } from "@/components/layout/sidebar"
import { Header } from "@/components/layout/header"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  console.log("🏠 [DASHBOARD-LAYOUT] Iniciando layout del dashboard")

  const supabase = await createClient()

  console.log("👤 [DASHBOARD-LAYOUT] Obteniendo usuario...")
  const {
    data: { user },
  } = await supabase.auth.getUser()

  console.log("👤 [DASHBOARD-LAYOUT] Usuario:", user ? user.email : "No encontrado")

  if (!user) {
    console.log("🚫 [DASHBOARD-LAYOUT] Sin usuario, redirigiendo a login")
    redirect("/auth/login")
  }

  console.log("📋 [DASHBOARD-LAYOUT] Obteniendo perfil del usuario...")
  // Get user profile with role
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  console.log("📋 [DASHBOARD-LAYOUT] Perfil:", profile ? `${profile.full_name} (${profile.role})` : "No encontrado")

  console.log("✅ [DASHBOARD-LAYOUT] Renderizando dashboard")

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar userRole={profile?.role} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header
          user={{
            email: user.email,
            full_name: profile?.full_name,
            role: profile?.role,
          }}
        />
        <main className="flex-1 overflow-auto p-4 lg:p-6">{children}</main>
      </div>
    </div>
  )
}
