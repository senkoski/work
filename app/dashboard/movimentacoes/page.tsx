import { StockMovement } from "@/components/stock-movement"

export default function MovimentacoesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Movimentações</h1>
        <p className="text-muted-foreground mt-1">Registre entradas e saídas de estoque</p>
      </div>
      <StockMovement />
    </div>
  )
}
