"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Plus, Edit2, Trash2, Tag } from "lucide-react"
import { storage, type Category } from "@/lib/storage"

export function CategoriesManagement() {
  const [categories, setCategories] = useState<Category[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    type: "Patrimonio" as "Patrimonio" | "Estoque" | "Consumo",
  })

  useEffect(() => {
    const loadedCategories = storage.getCategories()
    setCategories(loadedCategories)
  }, [])

  const handleSave = () => {
    const currentCompany = storage.getCurrentCompany()
    if (editingId) {
      const updated = categories.map((c) => (c.id === editingId ? { ...c, ...formData } : c))
      setCategories(updated)
      storage.saveCategories(updated)
    } else {
      const newCategory = storage.addCategory({
        ...formData,
        companyId: currentCompany?.id || "1",
      })
      setCategories([...categories, newCategory])
    }
    setFormData({ name: "", description: "", type: "Patrimonio" })
    setEditingId(null)
    setIsOpen(false)

    storage.addNotification({
      title: editingId ? "Categoria Atualizada" : "Categoria Criada",
      message: formData.name,
      type: "success",
      read: false,
    })
  }

  const handleDelete = (id: string) => {
    const updated = categories.filter((c) => c.id !== id)
    setCategories(updated)
    storage.saveCategories(updated)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-foreground">Categorias</h2>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nova Categoria
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingId ? "Editar" : "Nova"} Categoria</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Input
                placeholder="Nome da Categoria"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
              <Textarea
                placeholder="Descrição"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                className="w-full px-3 py-2 border rounded-md bg-background text-foreground"
              >
                <option value="Patrimonio">Patrimônio</option>
                <option value="Estoque">Estoque</option>
                <option value="Consumo">Consumo</option>
              </select>
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setIsOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleSave}>Salvar</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {categories.map((category) => (
          <Card key={category.id}>
            <CardContent className="pt-6">
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <Tag className="h-4 w-4 text-primary" />
                    <h3 className="font-semibold">{category.name}</h3>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setFormData(category)
                        setEditingId(category.id)
                        setIsOpen(true)
                      }}
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(category.id)}
                      className="text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">{category.description}</p>
                <div className="text-xs font-medium text-primary">Tipo: {category.type}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
