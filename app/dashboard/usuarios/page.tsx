import { UsersManagement } from "@/components/users-management"

export default function UsuariosPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Gestão de Usuários</h1>
        <p className="text-gray-600 mt-1">Gerencie usuários e permissões do sistema</p>
      </div>

      <UsersManagement />
    </div>
  )
}
