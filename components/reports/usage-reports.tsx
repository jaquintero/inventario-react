"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer } from "recharts"

interface UsageReportsProps {
  monthlyLoans: any[]
  categoryStats: any[]
}

export function UsageReports({ monthlyLoans, categoryStats }: UsageReportsProps) {
  return (
    <div className="space-y-6">
      <div className="grid gap-6">
        {/* Usage Trend */}
        <Card>
          <CardHeader>
            <CardTitle>Tendencia de Uso del Sistema</CardTitle>
            <CardDescription>Actividad mensual del sistema de préstamos</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                loans: {
                  label: "Préstamos",
                  color: "hsl(var(--chart-1))",
                },
              }}
              className="h-[400px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyLoans}>
                  <XAxis dataKey="month" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Area type="monotone" dataKey="loans" stroke="var(--color-loans)" fill="var(--color-loans)" />
                </AreaChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Usage Insights */}
        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Pico de Uso</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">Marzo</div>
              <p className="text-sm text-muted-foreground">Mes con más préstamos</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Promedio Mensual</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">24</div>
              <p className="text-sm text-muted-foreground">Préstamos por mes</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Tasa de Devolución</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-emerald-600">94%</div>
              <p className="text-sm text-muted-foreground">Items devueltos a tiempo</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
