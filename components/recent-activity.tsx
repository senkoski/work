"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useState, useEffect } from "react"
import { dashboardApi } from "@/lib/api"
import { Plus, FileText, Package, Activity, Loader2 } from "lucide-react"

export function RecentActivity() {
  const [activities, setActivities] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadActivities = async () => {
      try {
        setLoading(true)
        setError(null)
        const response = await dashboardApi.getRecentActivities()
        if (response.success && response.data) {
          const formattedActivities = response.data.slice(0, 4).map((activity: any) => ({
            ...activity,
            time: getRelativeTime(activity.createdAt || activity.data_mov),
            icon: getIconComponent(activity.tipo || "Activity"),
          }))
          setActivities(formattedActivities)
        } else {
          setError(response.error || "Erro ao carregar atividades recentes")
        }
      } catch (err) {
        setError("Erro de conexão com o servidor")
      } finally {
        setLoading(false)
      }
    }

    loadActivities()
  }, [])

  const getRelativeTime = (timestamp: string) => {
    const now = new Date()
    const time = new Date(timestamp)
    const diffInMinutes = Math.floor((now.getTime() - time.getTime()) / (1000 * 60))

    if (diffInMinutes < 1) return "Agora"
    if (diffInMinutes < 60) return `${diffInMinutes} min atrás`
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h atrás`
    return `${Math.floor(diffInMinutes / 1440)} dias atrás`
  }

  const getIconComponent = (iconName: string) => {
    switch (iconName) {
      case "Plus":
      case "Entrada":
        return Plus
      case "FileText":
      case "Nota Fiscal":
        return FileText
      case "Package":
      case "Movimentação":
        return Package
      default:
        return Activity
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-blue-500" />
          Atividades Recentes
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {loading ? (
          <div className="text-center py-8 flex items-center justify-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Carregando atividades...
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
        ) : activities.length === 0 ? (
          <p className="text-gray-500 text-center py-4">Nenhuma atividade recente</p>
        ) : (
          activities.map((activity, index) => (
            <div key={activity.id || index} className="flex items-start gap-3">
              <div className="p-2 rounded-full bg-gray-100">
                <activity.icon className="h-3 w-3" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">{activity.descricao || activity.action}</p>
                <p className="text-xs text-gray-500 truncate">
                  {activity.produto?.descricao || activity.usuario?.nome || activity.description}
                </p>
                <p className="text-xs text-gray-400 mt-1">{activity.time}</p>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  )
}
