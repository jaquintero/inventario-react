"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Shield, UserCheck, Clock } from "lucide-react"

interface UserStatsProps {
  users: any[]
}

export function UserStats({ users }: UserStatsProps) {
  const totalUsers = users.length
  const adminUsers = users.filter((user) => user.role === "admin").length
  const activeUsers = users.filter((user) => user.loans?.some((loan: any) => loan.status === "activo")).length
  const newUsersThisMonth = users.filter(
    (user) => new Date(user.created_at) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
  ).length

  const stats = [
    {
      title: "Total Usuarios",
      value: totalUsers,
      description: "Usuarios registrados",
      icon: Users,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "Administradores",
      value: adminUsers,
      description: "Con permisos admin",
      icon: Shield,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
    },
    {
      title: "Usuarios Activos",
      value: activeUsers,
      description: "Con préstamos activos",
      icon: UserCheck,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: "Nuevos (30 días)",
      value: newUsersThisMonth,
      description: "Registros recientes",
      icon: Clock,
      color: "text-orange-600",
      bgColor: "bg-orange-100",
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
            <div className={`rounded-full p-2 ${stat.bgColor}`}>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
            <p className="text-xs text-muted-foreground">{stat.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
