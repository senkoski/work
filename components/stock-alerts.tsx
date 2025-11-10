"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, Package, Loader2 } from "lucide-react"
import { useState, useEffect } from "react"
import { dashboardApi } from "@/lib/api"

export function StockAlerts() {
  const [alerts, setAlerts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadAlerts = async () => {
      try {
        setLoading(true)
        setError(null)
        const response = await dashboardApi.getStockAlerts()
        if (response.success && response.data) {
          setAlerts(response.data)
        } else {
          setError(response.error || "Erro ao carregar alertas de estoque")
        }
      } catch (err) {
        setError("Erro de conexão com o servidor")
      } finally {
        setLoading(false)
      }
    }

    loadAlerts()
  }, [])

  return (
    <Card className="bg-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-orange-500" />
          Alertas de Estoque
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {loading ? (
          <div className="text-center py-8 flex items-center justify-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Carregando alertas...
          </div>
        ) : error ? (
          <div className="text-center py-8 text-red-600">
            <p>{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Tentar novamente
            </button>
          </div>
        ) : alerts.length === 0 ? (
          <p className="text-muted-foreground text-center py-4">Nenhum alerta de estoque</p>
        ) : (
          alerts.map((alert, index) => (
            <div key={alert.id || index} className="flex items-center justify-between p-3 bg-muted rounded-lg">
              <div className="flex items-center gap-3">
                <Package className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="font-medium text-sm">{alert.descricao}</p>
                  <p className="text-xs text-muted-foreground">
                    Estoque: {alert.quantidade_estoque} | Mínimo: {alert.estoque_minimo}
                  </p>
                </div>
              </div>
              <Badge variant={alert.quantidade_estoque <= alert.estoque_minimo * 0.5 ? "destructive" : "secondary"}>
                {alert.quantidade_estoque <= alert.estoque_minimo * 0.5 ? "Crítico" : "Baixo"}
              </Badge>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  )
}
