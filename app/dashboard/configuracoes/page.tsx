import { SettingsManagement } from "@/components/settings-management"

export default function ConfiguracoesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Configurações</h1>
        <p className="text-gray-600 mt-1">Configure as preferências do sistema</p>
      </div>

      <SettingsManagement />
    </div>
  )
}
