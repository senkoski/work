"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Shield, Plus, Edit, Trash2, Save, X } from "lucide-react"
import { storage, type Permission } from "@/lib/storage"

export function PermissionsManagement() {
  const [permissions, setPermissions] = useState<Permission[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [formData, setFormData] = useState<Partial<Permission>>({
    nome_permissao: "",
    descricao: "",
    nivel_acesso: 1,
    pode_gerenciar_usuarios: false,
    pode_gerenciar_empresas: false,
    pode_gerenciar_patrimonio: false,
    pode_gerenciar_estoque: false,
    pode_gerenciar_fiscal: false,
    pode_gerar_relatorios: false,
  })

  useEffect(() => {
    loadPermissions()
  }, [])

  const loadPermissions = () => {
    const perms = storage.getPermissions()
    setPermissions(perms)
  }

  const handleEdit = (permission: Permission) => {
    setEditingId(permission.id)
    setFormData(permission)
    setIsCreating(false)
  }

  const handleCreate = () => {
    setIsCreating(true)
    setEditingId(null)
    setFormData({
      nome_permissao: "",
      descricao: "",
      nivel_acesso: 1,
      pode_gerenciar_usuarios: false,
      pode_gerenciar_empresas: false,
      pode_gerenciar_patrimonio: false,
      pode_gerenciar_estoque: false,
      pode_gerenciar_fiscal: false,
      pode_gerar_relatorios: false,
    })
  }

  const handleSave = () => {
    if (!formData.nome_permissao) {
      alert("Nome da permissão é obrigatório")
      return
    }

    if (isCreating) {
      storage.addPermission(formData as Omit<Permission, "id" | "data_criacao">)
      storage.addNotification({
        title: "Permissão Criada",
        message: `Grupo de permissão "${formData.nome_permissao}" criado com sucesso`,
        type: "success",
        read: false,
      })
    } else if (editingId) {
      storage.updatePermission(editingId, formData)
      storage.addNotification({
        title: "Permissão Atualizada",
        message: `Grupo de permissão "${formData.nome_permissao}" atualizado com sucesso`,
        type: "success",
        read: false,
      })
    }

    setIsCreating(false)
    setEditingId(null)
    loadPermissions()
  }

  const handleDelete = (id: string) => {
    if (confirm("Tem certeza que deseja excluir este grupo de permissões?")) {
      storage.deletePermission(id)
      loadPermissions()
      storage.addNotification({
        title: "Permissão Removida",
        message: "Grupo de permissões foi removido",
        type: "info",
        read: false,
      })
    }
  }

  const handleCancel = () => {
    setIsCreating(false)
    setEditingId(null)
  }

  return (
    <div className="space-y-6">
      <Card className="bg-card">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Gerenciamento de Permissões
              </CardTitle>
              <CardDescription className="mt-2">
                Configure grupos de permissões personalizados para controle de acesso granular
              </CardDescription>
            </div>
            {!isCreating && !editingId && (
              <Button onClick={handleCreate} className="bg-primary hover:bg-primary/90">
                <Plus className="h-4 w-4 mr-2" />
                Novo Grupo
              </Button>
            )}
          </div>
        </CardHeader>
      </Card>

      {(isCreating || editingId) && (
        <Card className="bg-card border-primary/20">
          <CardHeader>
            <CardTitle className="text-lg">
              {isCreating ? "Criar Novo Grupo de Permissões" : "Editar Grupo de Permissões"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="nome">Nome do Grupo</Label>
                <Input
                  id="nome"
                  value={formData.nome_permissao}
                  onChange={(e) => setFormData({ ...formData, nome_permissao: e.target.value })}
                  placeholder="Ex: Supervisor, Operador..."
                  className="bg-background"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="nivel">Nível de Acesso</Label>
                <Input
                  id="nivel"
                  type="number"
                  min="1"
                  max="10"
                  value={formData.nivel_acesso}
                  onChange={(e) => setFormData({ ...formData, nivel_acesso: Number.parseInt(e.target.value) })}
                  className="bg-background"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="descricao">Descrição</Label>
              <Textarea
                id="descricao"
                value={formData.descricao}
                onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                placeholder="Descreva o propósito deste grupo de permissões..."
                rows={3}
                className="bg-background"
              />
            </div>

            <div className="space-y-4">
              <Label className="text-base font-semibold">Permissões de Acesso</Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-muted/30 rounded-lg">
                <div className="flex items-center justify-between p-3 bg-background rounded border">
                  <div>
                    <Label htmlFor="perm-users" className="font-medium cursor-pointer">
                      Gerenciar Usuários
                    </Label>
                    <p className="text-xs text-muted-foreground">Criar, editar e excluir usuários</p>
                  </div>
                  <Switch
                    id="perm-users"
                    checked={formData.pode_gerenciar_usuarios}
                    onCheckedChange={(checked) => setFormData({ ...formData, pode_gerenciar_usuarios: checked })}
                  />
                </div>

                <div className="flex items-center justify-between p-3 bg-background rounded border">
                  <div>
                    <Label htmlFor="perm-empresas" className="font-medium cursor-pointer">
                      Gerenciar Empresas
                    </Label>
                    <p className="text-xs text-muted-foreground">Administrar empresas do sistema</p>
                  </div>
                  <Switch
                    id="perm-empresas"
                    checked={formData.pode_gerenciar_empresas}
                    onCheckedChange={(checked) => setFormData({ ...formData, pode_gerenciar_empresas: checked })}
                  />
                </div>

                <div className="flex items-center justify-between p-3 bg-background rounded border">
                  <div>
                    <Label htmlFor="perm-patrimonio" className="font-medium cursor-pointer">
                      Gerenciar Patrimônio
                    </Label>
                    <p className="text-xs text-muted-foreground">Controle de bens patrimoniais</p>
                  </div>
                  <Switch
                    id="perm-patrimonio"
                    checked={formData.pode_gerenciar_patrimonio}
                    onCheckedChange={(checked) => setFormData({ ...formData, pode_gerenciar_patrimonio: checked })}
                  />
                </div>

                <div className="flex items-center justify-between p-3 bg-background rounded border">
                  <div>
                    <Label htmlFor="perm-estoque" className="font-medium cursor-pointer">
                      Gerenciar Estoque
                    </Label>
                    <p className="text-xs text-muted-foreground">Controle de produtos e estoque</p>
                  </div>
                  <Switch
                    id="perm-estoque"
                    checked={formData.pode_gerenciar_estoque}
                    onCheckedChange={(checked) => setFormData({ ...formData, pode_gerenciar_estoque: checked })}
                  />
                </div>

                <div className="flex items-center justify-between p-3 bg-background rounded border">
                  <div>
                    <Label htmlFor="perm-fiscal" className="font-medium cursor-pointer">
                      Gerenciar Fiscal
                    </Label>
                    <p className="text-xs text-muted-foreground">Processar notas fiscais</p>
                  </div>
                  <Switch
                    id="perm-fiscal"
                    checked={formData.pode_gerenciar_fiscal}
                    onCheckedChange={(checked) => setFormData({ ...formData, pode_gerenciar_fiscal: checked })}
                  />
                </div>

                <div className="flex items-center justify-between p-3 bg-background rounded border">
                  <div>
                    <Label htmlFor="perm-relatorios" className="font-medium cursor-pointer">
                      Gerar Relatórios
                    </Label>
                    <p className="text-xs text-muted-foreground">Acessar e gerar relatórios</p>
                  </div>
                  <Switch
                    id="perm-relatorios"
                    checked={formData.pode_gerar_relatorios}
                    onCheckedChange={(checked) => setFormData({ ...formData, pode_gerar_relatorios: checked })}
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleSave} className="flex-1 bg-primary hover:bg-primary/90">
                <Save className="h-4 w-4 mr-2" />
                Salvar Permissões
              </Button>
              <Button onClick={handleCancel} variant="outline" className="flex-1 bg-transparent">
                <X className="h-4 w-4 mr-2" />
                Cancelar
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {permissions.map((permission) => (
          <Card key={permission.id} className="bg-card">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg">{permission.nome_permissao}</CardTitle>
                  <Badge variant="outline" className="mt-2">
                    Nível {permission.nivel_acesso}
                  </Badge>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm" onClick={() => handleEdit(permission)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-red-600 hover:text-red-700"
                    onClick={() => handleDelete(permission.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">{permission.descricao}</p>
              <div className="space-y-2">
                <Label className="text-xs font-semibold">Permissões Ativas:</Label>
                <div className="flex flex-wrap gap-2">
                  {permission.pode_gerenciar_usuarios && <Badge variant="secondary">Usuários</Badge>}
                  {permission.pode_gerenciar_empresas && <Badge variant="secondary">Empresas</Badge>}
                  {permission.pode_gerenciar_patrimonio && <Badge variant="secondary">Patrimônio</Badge>}
                  {permission.pode_gerenciar_estoque && <Badge variant="secondary">Estoque</Badge>}
                  {permission.pode_gerenciar_fiscal && <Badge variant="secondary">Fiscal</Badge>}
                  {permission.pode_gerar_relatorios && <Badge variant="secondary">Relatórios</Badge>}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
