"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { BarChart, Bar, XAxis, YAxis, PieChart, Pie, Cell, ResponsiveContainer } from "recharts"
import { Package, TrendingUp, AlertTriangle, DollarSign } from "lucide-react"

interface InventoryReportsProps {
  inventoryStats: any
  categoryStats: any[]
  locationStats: any[]
}

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8", "#82CA9D"]

export function InventoryReports({ inventoryStats, categoryStats, locationStats }: InventoryReportsProps) {
  // Process category data for chart
  const categoryChartData = categoryStats?.reduce((acc: any[], item: any) => {
    const existingCategory = acc.find((cat) => cat.name === item.categories?.name)
    if (existingCategory) {
      existingCategory.quantity += item.quantity
    } else if (item.categories?.name) {
      acc.push({
        name: item.categories.name,
        quantity: item.quantity,
      })
    }
    return acc
  }, [])

  // Process location data for chart
  const locationChartData = locationStats?.reduce((acc: any[], item: any) => {
    const existingLocation = acc.find((loc) => loc.name === item.locations?.name)
    if (existingLocation) {
      existingLocation.quantity += item.quantity
    } else if (item.locations?.name) {
      acc.push({
        name: item.locations.name,
        quantity: item.quantity,
      })
    }
    return acc
  }, [])

  const stats = [
    {
      title: "Total Items",
      value: inventoryStats?.total_items || 0,
      description: "Items en inventario",
      icon: Package,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "Valor Total",
      value: `$${(inventoryStats?.total_value || 0).toLocaleString()}`,
      description: "Valor del inventario",
      icon: DollarSign,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: "Items Disponibles",
      value: inventoryStats?.available_items || 0,
      description: "Listos para préstamo",
      icon: TrendingUp,
      color: "text-emerald-600",
      bgColor: "bg-emerald-100",
    },
    {
      title: "Stock Bajo",
      value: inventoryStats?.low_stock_items || 0,
      description: "Requieren atención",
      icon: AlertTriangle,
      color: "text-orange-600",
      bgColor: "bg-orange-100",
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
        {/* Category Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Distribución por Categoría</CardTitle>
            <CardDescription>Cantidad de items por categoría</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                quantity: {
                  label: "Cantidad",
                  color: "hsl(var(--chart-1))",
                },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryChartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="quantity"
                  >
                    {categoryChartData?.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Location Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Distribución por Ubicación</CardTitle>
            <CardDescription>Items por ubicación física</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                quantity: {
                  label: "Cantidad",
                  color: "hsl(var(--chart-2))",
                },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={locationChartData}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="quantity" fill="var(--color-quantity)" />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
