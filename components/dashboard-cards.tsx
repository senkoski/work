"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertTriangle, Package, TrendingUp, FileText, Loader2 } from "lucide-react"
import { useState, useEffect } from "react"
import { dashboardApi } from "@/lib/api"

export function DashboardCards() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalInvoices: 0,
    criticalStock: 0,
    growth: 0,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadStats = async () => {
      try {
        setLoading(true)
        setError(null)
        const response = await dashboardApi.getStats()
        if (response.success && response.data) {
          setStats({
            totalProducts: response.data.total_produtos || 0,
            totalInvoices: response.data.total_notas_fiscais || 0,
            criticalStock: response.data.produtos_estoque_baixo || 0,
            growth: 15.2, // This might need to be calculated from backend
          })
        } else {
          setError(response.error || "Erro ao carregar estatísticas")
        }
      } catch (err) {
        setError("Erro de conexão com o servidor")
      } finally {
        setLoading(false)
      }
    }

    loadStats()
  }, [])

  const cards = [
    {
      title: "Produtos em Estoque",
      value: stats.totalProducts.toString(),
      change: "+12%",
      changeType: "positive" as const,
      icon: Package,
    },
    {
      title: "Notas Fiscais",
      value: stats.totalInvoices.toString(),
      change: "+8%",
      changeType: "positive" as const,
      icon: FileText,
    },
    {
      title: "Estoque Crítico",
      value: stats.criticalStock.toString(),
      change: "-5%",
      changeType: "negative" as const,
      icon: AlertTriangle,
    },
    {
      title: "Crescimento",
      value: `${stats.growth}%`,
      change: "+2.1%",
      changeType: "positive" as const,
      icon: TrendingUp,
    },
  ]

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <Card key={card.title} className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-card-foreground">{card.title}</CardTitle>
              <card.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center py-4">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-8 text-red-600">
        <p>{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Tentar novamente
        </button>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <Card key={card.title} className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-card-foreground">{card.title}</CardTitle>
            <card.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-card-foreground">{card.value}</div>
            <p className={`text-xs ${card.changeType === "positive" ? "text-green-600" : "text-red-600"}`}>
              {card.change} em relação ao mês anterior
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
