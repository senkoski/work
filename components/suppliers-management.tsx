"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Plus, Edit2, Trash2, Mail, Phone, MapPin } from "lucide-react"
import { storage, type Supplier } from "@/lib/storage"

export function SuppliersManagement() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [formData, setFormData] = useState({
    name: "",
    cnpj: "",
    email: "",
    phone: "",
    estado: "",
    cidade: "",
    cep: "",
    bairro: "",
    endereco: "",
    numero: "",
    complemento: "",
    status: "active" as "active" | "inactive",
  })

  useEffect(() => {
    const loadSuppliers = () => {
      // Simular carregamento de fornecedores do localStorage
      const storedSuppliers = localStorage.getItem("workbox_suppliers")
      if (storedSuppliers) {
        setSuppliers(JSON.parse(storedSuppliers))
      }
      setLoading(false)
    }

    loadSuppliers()
  }, [])

  const saveSuppliers = (updated: Supplier[]) => {
    setSuppliers(updated)
    localStorage.setItem("workbox_suppliers", JSON.stringify(updated))
  }

  const handleSave = () => {
    const currentCompany = storage.getCurrentCompany()

    if (editingId) {
      const updated = suppliers.map((s) =>
        s.id === editingId ? { ...formData, id: editingId, companyId: s.companyId } : s,
      )
      saveSuppliers(updated)
      storage.addNotification({
        title: "Fornecedor Atualizado",
        message: `${formData.name} foi atualizado`,
        type: "success",
        read: false,
      })
    } else {
      const newSupplier: Supplier = {
        ...formData,
        id: Date.now().toString(),
        companyId: currentCompany?.id || "1",
      }
      saveSuppliers([...suppliers, newSupplier])
      storage.addNotification({
        title: "Fornecedor Adicionado",
        message: `${formData.name} foi adicionado`,
        type: "success",
        read: false,
      })
    }

    setFormData({
      name: "",
      cnpj: "",
      email: "",
      phone: "",
      estado: "",
      cidade: "",
      cep: "",
      bairro: "",
      endereco: "",
      numero: "",
      complemento: "",
      status: "active",
    })
    setEditingId(null)
    setIsOpen(false)
  }

  const handleDelete = (id: string) => {
    if (confirm("Tem certeza que deseja excluir este fornecedor?")) {
      const updated = suppliers.filter((s) => s.id !== id)
      saveSuppliers(updated)
      storage.addNotification({
        title: "Fornecedor Removido",
        message: "Fornecedor foi removido com sucesso",
        type: "info",
        read: false,
      })
    }
  }

  const getStatusBadge = (status: string) => {
    return status === "active" ? (
      <Badge className="bg-green-100 text-green-800">Ativo</Badge>
    ) : (
      <Badge variant="secondary">Inativo</Badge>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <CardTitle>Fornecedores</CardTitle>
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <DialogTrigger asChild>
                <Button className="bg-green-600 hover:bg-green-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Novo Fornecedor
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                  <DialogTitle>{editingId ? "Editar" : "Novo"} Fornecedor</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 max-h-[70vh] overflow-y-auto">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2 col-span-2">
                      <Label>Nome do Fornecedor</Label>
                      <Input
                        placeholder="Nome"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>CNPJ</Label>
                      <Input
                        placeholder="00.000.000/0000-00"
                        value={formData.cnpj}
                        onChange={(e) => setFormData({ ...formData, cnpj: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Telefone</Label>
                      <Input
                        placeholder="(11) 9999-9999"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2 col-span-2">
                      <Label>E-mail</Label>
                      <Input
                        type="email"
                        placeholder="contato@fornecedor.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Estado</Label>
                      <Input
                        placeholder="SP"
                        maxLength={2}
                        value={formData.estado}
                        onChange={(e) => setFormData({ ...formData, estado: e.target.value.toUpperCase() })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Cidade</Label>
                      <Input
                        placeholder="São Paulo"
                        value={formData.cidade}
                        onChange={(e) => setFormData({ ...formData, cidade: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>CEP</Label>
                      <Input
                        placeholder="01234-567"
                        value={formData.cep}
                        onChange={(e) => setFormData({ ...formData, cep: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Bairro</Label>
                      <Input
                        placeholder="Centro"
                        value={formData.bairro}
                        onChange={(e) => setFormData({ ...formData, bairro: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2 col-span-2">
                      <Label>Endereço (Rua)</Label>
                      <Input
                        placeholder="Rua das Flores"
                        value={formData.endereco}
                        onChange={(e) => setFormData({ ...formData, endereco: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Número</Label>
                      <Input
                        placeholder="123"
                        value={formData.numero}
                        onChange={(e) => setFormData({ ...formData, numero: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Complemento</Label>
                      <Input
                        placeholder="Apto 4B"
                        value={formData.complemento}
                        onChange={(e) => setFormData({ ...formData, complemento: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 justify-end pt-4 border-t">
                    <Button variant="outline" onClick={() => setIsOpen(false)}>
                      Cancelar
                    </Button>
                    <Button onClick={handleSave} className="bg-primary hover:opacity-90">
                      Salvar Fornecedor
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">Carregando fornecedores...</div>
          ) : suppliers.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">Nenhum fornecedor cadastrado</div>
          ) : (
            <div className="hidden md:block">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fornecedor</TableHead>
                    <TableHead>CNPJ</TableHead>
                    <TableHead>Contato</TableHead>
                    <TableHead>Localização</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {suppliers.map((supplier) => (
                    <TableRow key={supplier.id}>
                      <TableCell className="font-medium">{supplier.name}</TableCell>
                      <TableCell className="text-sm font-mono">{supplier.cnpj || "N/A"}</TableCell>
                      <TableCell>
                        <div className="text-sm space-y-1">
                          {supplier.email && (
                            <div className="flex items-center gap-1">
                              <Mail className="h-3 w-3" />
                              <span>{supplier.email}</span>
                            </div>
                          )}
                          {supplier.phone && (
                            <div className="flex items-center gap-1">
                              <Phone className="h-3 w-3" />
                              <span>{supplier.phone}</span>
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          <span>
                            {supplier.bairro ? `${supplier.bairro}, ` : ""}
                            {supplier.cidade}
                            {supplier.estado ? ` - ${supplier.estado}` : ""}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(supplier.status)}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setFormData(supplier)
                              setEditingId(supplier.id)
                              setIsOpen(true)
                            }}
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:text-red-700"
                            onClick={() => handleDelete(supplier.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {/* Mobile Cards */}
          {!loading && suppliers.length > 0 && (
            <div className="md:hidden space-y-4">
              {suppliers.map((supplier) => (
                <Card key={supplier.id}>
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="font-medium">{supplier.name}</h3>
                      {getStatusBadge(supplier.status)}
                    </div>
                    <div className="space-y-2 text-sm mb-3">
                      <p className="text-muted-foreground">CNPJ: {supplier.cnpj || "N/A"}</p>
                      {supplier.email && (
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4" />
                          <span>{supplier.email}</span>
                        </div>
                      )}
                      {supplier.phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4" />
                          <span>{supplier.phone}</span>
                        </div>
                      )}
                      {(supplier.bairro || supplier.cidade) && (
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4" />
                          <span>
                            {supplier.bairro ? `${supplier.bairro}, ` : ""}
                            {supplier.cidade}
                            {supplier.estado ? ` - ${supplier.estado}` : ""}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 bg-transparent"
                        onClick={() => {
                          setFormData(supplier)
                          setEditingId(supplier.id)
                          setIsOpen(true)
                        }}
                      >
                        <Edit2 className="h-4 w-4 mr-1" />
                        Editar
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-red-600 hover:text-red-700 bg-transparent"
                        onClick={() => handleDelete(supplier.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
