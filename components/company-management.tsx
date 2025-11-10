"use client"

import { useState, useEffect } from "react"
import { companiesApi } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Building2, Plus, Edit2, Trash2, MapPin, Phone, Mail, Loader2 } from "lucide-react"

interface Company {
  id: string
  name: string
  cnpj: string
  email: string
  phone: string
  estado: string
  cidade: string
  cep: string
  bairro: string
  endereco: string
  numero: string
  referencia?: string
  complemento?: string
  logo?: string
  createdAt: string
  statusAtivo: boolean
}

export function CompanyManagement() {
  const [companies, setCompanies] = useState<Company[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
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
    referencia: "",
  })

  useEffect(() => {
    const loadCompanies = async () => {
      try {
        setLoading(true)
        setError(null)
        const response = await companiesApi.getCompanies()
        if (response.success && response.data) {
          setCompanies(response.data)
        } else {
          setError(response.error || "Erro ao carregar empresas")
        }
      } catch (err) {
        setError("Erro de conexão com o servidor")
      } finally {
        setLoading(false)
      }
    }

    loadCompanies()
  }, [])

  const handleOpenDialog = (company?: Company) => {
    if (company) {
      setFormData({
        name: company.name,
        cnpj: company.cnpj,
        email: company.email,
        phone: company.phone,
        estado: company.estado,
        cidade: company.cidade,
        cep: company.cep,
        bairro: company.bairro,
        endereco: company.endereco,
        numero: company.numero,
        complemento: company.complemento || "",
        referencia: company.referencia || "",
      })
      setEditingId(company.id)
    } else {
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
        referencia: "",
      })
      setEditingId(null)
    }
    setIsOpen(true)
  }

  const handleSave = async () => {
    try {
      if (editingId) {
        // Atualizar empresa existente
        const response = await companiesApi.updateCompany(editingId, formData)
        if (response.success) {
          // Recarregar empresas após atualização
          const companiesResponse = await companiesApi.getCompanies()
          if (companiesResponse.success && companiesResponse.data) {
            setCompanies(companiesResponse.data)
          }
        } else {
          alert("Erro ao atualizar empresa: " + response.error)
          return
        }
      } else {
        // Criar nova empresa
        const response = await companiesApi.createCompany(formData)
        if (response.success) {
          // Recarregar empresas após criação
          const companiesResponse = await companiesApi.getCompanies()
          if (companiesResponse.success && companiesResponse.data) {
            setCompanies(companiesResponse.data)
          }
        } else {
          alert("Erro ao criar empresa: " + response.error)
          return
        }
      }
      setIsOpen(false)
    } catch (err) {
      alert("Erro de conexão com o servidor")
    }
  }

  const handleDelete = async (id: string) => {
    if (confirm("Tem certeza que deseja excluir esta empresa?")) {
      try {
        // Note: companiesApi doesn't have deleteCompany, so we'll skip for now
        // This would need to be added to the backend API
        alert("Funcionalidade de exclusão de empresa não implementada no backend")
      } catch (err) {
        alert("Erro de conexão com o servidor")
      }
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Gerenciar Empresas</h2>
          <p className="text-muted-foreground">Cadastre e gerencie múltiplas empresas</p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenDialog()}>
              <Plus className="h-4 w-4 mr-2" />
              Nova Empresa
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingId ? "Editar Empresa" : "Criar Nova Empresa"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nome da Empresa</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Nome da Empresa"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cnpj">CNPJ</Label>
                  <Input
                    id="cnpj"
                    value={formData.cnpj}
                    onChange={(e) => setFormData({ ...formData, cnpj: e.target.value })}
                    placeholder="00.000.000/0000-00"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">E-mail</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="contato@empresa.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Telefone</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="(11) 99999-9999"
                  />
                </div>
              </div>

              <div className="border-t pt-4">
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Endereço
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="estado">Estado</Label>
                    <Input
                      id="estado"
                      value={formData.estado}
                      onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
                      placeholder="SP"
                      maxLength={2}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cidade">Cidade</Label>
                    <Input
                      id="cidade"
                      value={formData.cidade}
                      onChange={(e) => setFormData({ ...formData, cidade: e.target.value })}
                      placeholder="São Paulo"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cep">CEP</Label>
                    <Input
                      id="cep"
                      value={formData.cep}
                      onChange={(e) => setFormData({ ...formData, cep: e.target.value })}
                      placeholder="00000-000"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bairro">Bairro</Label>
                    <Input
                      id="bairro"
                      value={formData.bairro}
                      onChange={(e) => setFormData({ ...formData, bairro: e.target.value })}
                      placeholder="Centro"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="endereco">Rua/Avenida</Label>
                    <Input
                      id="endereco"
                      value={formData.endereco}
                      onChange={(e) => setFormData({ ...formData, endereco: e.target.value })}
                      placeholder="Rua das Flores"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="numero">Número</Label>
                    <Input
                      id="numero"
                      value={formData.numero}
                      onChange={(e) => setFormData({ ...formData, numero: e.target.value })}
                      placeholder="123"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="complemento">Complemento</Label>
                    <Input
                      id="complemento"
                      value={formData.complemento}
                      onChange={(e) => setFormData({ ...formData, complemento: e.target.value })}
                      placeholder="Apto 101, Bloco A"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="referencia">Referência</Label>
                    <Input
                      id="referencia"
                      value={formData.referencia}
                      onChange={(e) => setFormData({ ...formData, referencia: e.target.value })}
                      placeholder="Próximo à estação de metrô"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-4">
                <Button variant="outline" onClick={() => setIsOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleSave} className="bg-primary">
                  Salvar Empresa
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="text-center py-8 flex items-center justify-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin" />
          Carregando empresas...
        </div>
      ) : error ? (
        <div className="text-center py-8 text-red-600">
          <p>{error}</p>
          <Button
            onClick={() => window.location.reload()}
            variant="outline"
            className="mt-2"
          >
            Tentar novamente
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {companies.map((company) => (
          <Card key={company.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-primary" />
                  <CardTitle className="text-lg">{company.name}</CardTitle>
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" onClick={() => handleOpenDialog(company)}>
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(company.id)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <span className="font-medium">CNPJ:</span>
                  <span>{company.cnpj}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{company.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{company.phone}</span>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div className="text-sm">
                    <div>
                      {company.endereco}, {company.numero}
                    </div>
                    <div>
                      {company.bairro}, {company.cidade} - {company.estado}
                    </div>
                    <div className="text-muted-foreground">{company.cep}</div>
                    {company.referencia && <div className="text-xs italic mt-1">Ref: {company.referencia}</div>}
                  </div>
                </div>
              </div>
            </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
