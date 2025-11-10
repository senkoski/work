import { ReportsManagement } from "@/components/reports-management"

export default function RelatoriosPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Relatórios</h1>
        <p className="text-gray-600 mt-1">Análises e relatórios do seu negócio</p>
      </div>

      <ReportsManagement />
    </div>
  )
}
