"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { LineChart, Line, XAxis, YAxis, BarChart, Bar, ResponsiveContainer } from "recharts"
import { HandHeart, Users, Clock, TrendingUp } from "lucide-react"

interface LoansReportsProps {
  loanStats: any
  topBorrowers: any[]
  mostLoanedItems: any[]
  monthlyLoans: any[]
}

export function LoansReports({ loanStats, topBorrowers, mostLoanedItems, monthlyLoans }: LoansReportsProps) {
  const stats = [
    {
      title: "Préstamos Activos",
      value: loanStats?.active_loans || 0,
      description: "Items prestados actualmente",
      icon: HandHeart,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "Total Préstamos",
      value: loanStats?.total_loans || 0,
      description: "Histórico de préstamos",
      icon: TrendingUp,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: "Usuarios Activos",
      value: loanStats?.active_borrowers || 0,
      description: "Con préstamos activos",
      icon: Users,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
    },
    {
      title: "Préstamos Vencidos",
      value: loanStats?.overdue_loans || 0,
      description: "Requieren seguimiento",
      icon: Clock,
      color: "text-red-600",
      bgColor: "bg-red-100",
    },
  ]

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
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

      <div className="grid gap-6 md:grid-cols-2">
        {/* Monthly Loans Trend */}
        <Card>
          <CardHeader>
            <CardTitle>Tendencia de Préstamos</CardTitle>
            <CardDescription>Préstamos por mes (últimos 12 meses)</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                loans: {
                  label: "Préstamos",
                  color: "hsl(var(--chart-1))",
                },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyLoans}>
                  <XAxis dataKey="month" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line type="monotone" dataKey="loans" stroke="var(--color-loans)" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Top Borrowers */}
        <Card>
          <CardHeader>
            <CardTitle>Usuarios Más Activos</CardTitle>
            <CardDescription>Por número de préstamos</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                loans: {
                  label: "Préstamos",
                  color: "hsl(var(--chart-2))",
                },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topBorrowers} layout="horizontal">
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={100} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="loans" fill="var(--color-loans)" />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Most Loaned Items */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Items Más Prestados</CardTitle>
            <CardDescription>Herramientas con mayor demanda</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                loans: {
                  label: "Préstamos",
                  color: "hsl(var(--chart-3))",
                },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={mostLoanedItems}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="loans" fill="var(--color-loans)" />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
