import { CategoriesManagement } from "@/components/categories-management"

export default function CategoriasPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Categorias de Produtos</h1>
        <p className="text-muted-foreground mt-1">Gerencie as categorias de patrimônio e estoque</p>
      </div>
      <CategoriesManagement />
    </div>
  )
}
