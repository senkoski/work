import { CompanyManagement } from "@/components/company-management"

export default function EmpresasPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Empresas</h1>
        <p className="text-muted-foreground mt-1">Gerencie todas as empresas do sistema</p>
      </div>
      <CompanyManagement />
    </div>
  )
}
