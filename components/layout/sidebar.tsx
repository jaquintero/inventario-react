"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Package, Home, Plus, List, Users, Settings, Menu, HandHeart, BarChart3, UserPlus, Search, MapPin, Truck, LogOut } from "lucide-react"
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
import { useRouter } from 'next/navigation'

interface SidebarProps {
  userRole?: "admin" | "solicitante"
}

const navigation = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: Home,
    roles: ["admin", "solicitante"],
  },
  {
    name: "Inventario",
    icon: Package,
    roles: ["admin", "solicitante"],
    children: [
      { name: "Ver Inventario", href: "/dashboard/inventory", icon: List },
      { name: "Agregar Item", href: "/dashboard/inventory/add", icon: Plus, roles: ["admin"] },
    ],
  },
  {
    name: "Préstamos",
    href: "/dashboard/loans",
    icon: HandHeart,
    roles: ["admin", "solicitante"],
  },
  {
    name: "Requisiciones",
    href: "/dashboard/requisitions",
    icon: List,
    roles: ["admin", "solicitante"],
  },
  {
    name: "Búsqueda",
    href: "/dashboard/search",
    icon: Search,
    roles: ["admin", "solicitante"],
  },
  {
    name: "Reportes",
    href: "/dashboard/reports",
    icon: BarChart3,
    roles: ["admin"],
  },
  {
    name: "Configuración",
    icon: Settings,
    roles: ["admin"],
    children: [
      { name: "Categorías", href: "/dashboard/categories", icon: List },
      { name: "Locaciones", href: "/dashboard/locations", icon: MapPin, roles: ["admin"] },
      { name: "Proveedores", href: "/dashboard/suppliers", icon: Truck, roles: ["admin"] },
      { name: "Usuarios", href: "/dashboard/users", icon: Users },
      { name: "Registrar Usuario", href: "/dashboard/users/register", icon: UserPlus, roles: ["admin"] },
    ],
  },
]

function SidebarContent({ userRole = "solicitante" }: SidebarProps) {
  const pathname = usePathname()

  const filteredNavigation = navigation.filter((item) => !item.roles || item.roles.includes(userRole))
  const supabase = createClientComponentClient()
  const router = useRouter()
  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/auth/login')
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center border-b px-4">
        <Package className="h-6 w-6 text-blue-600" />
        <span className="ml-2 text-lg font-semibold">Inventario</span>
      </div>
      <div className="flex items-center justify-between border-b px-4 py-2">
        <span className="text-sm font-medium text-gray-600">Rol:</span>
        <span className="text-sm font-semibold text-blue-600">{userRole}</span>
      </div>
      <ScrollArea className="flex-1 px-3">
        <div className="space-y-2 py-4">
          {filteredNavigation.map((item) => {
            if (item.children) {
              return (
                <div key={item.name} className="space-y-1">
                  <div className="flex items-center px-3 py-2 text-sm font-medium text-gray-600">
                    <item.icon className="mr-2 h-4 w-4" />
                    {item.name}
                  </div>
                  <div className="ml-6 space-y-1">
                    {item.children
                      .filter((child) => !child.roles || child.roles.includes(userRole))
                      .map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          className={cn(
                            "flex items-center rounded-md px-3 py-2 text-sm font-medium hover:bg-gray-100",
                            pathname === child.href ? "bg-blue-100 text-blue-700" : "text-gray-700",
                          )}
                        >
                          <child.icon className="mr-2 h-4 w-4" />
                          {child.name}
                        </Link>
                      ))}
                  </div>
                </div>
              )
            }

            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center rounded-md px-3 py-2 text-sm font-medium hover:bg-gray-100",
                  pathname === item.href ? "bg-blue-100 text-blue-700" : "text-gray-700",
                )}
              >
                <item.icon className="mr-2 h-4 w-4" />
                {item.name}
              </Link>
            )
          })}
        </div>
        {/* Botón de salir */}
        <div className="border-t p-4">
          <Button variant="ghost" size="sm" onClick={handleSignOut} className="w-full flex items-center">
            <LogOut className="mr-2 h-4 w-4" /> Salir
          </Button>
        </div>
      </ScrollArea>
    </div>
  )
}

export function Sidebar({ userRole }: SidebarProps) {
  return (
    <div className="hidden border-r bg-white lg:block lg:w-64">
      <SidebarContent userRole={userRole} />
    </div>
  )
}

export function MobileSidebar({ userRole }: SidebarProps) {
  const [open, setOpen] = useState(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon" className="lg:hidden bg-transparent">
          <Menu className="h-4 w-4" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-64 p-0">
        <SidebarContent userRole={userRole} />
      </SheetContent>
    </Sheet>
  )
}
