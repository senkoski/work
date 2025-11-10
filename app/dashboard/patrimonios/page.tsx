import { PatrimonyRequests } from "@/components/patrimony-requests"

export default function PatrimoniosPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Requisições de Patrimônio</h1>
        <p className="text-muted-foreground mt-1">Crie e gerencie requisições de patrimônio</p>
      </div>
      <PatrimonyRequests />
    </div>
  )
}
