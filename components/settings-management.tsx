"use client"

import { useState } from "react"
import { useTheme } from "@/hooks/use-theme"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Bell, Shield, Database, Palette, Save, Moon, Sun } from "lucide-react"

export function SettingsManagement() {
  const { theme, setTheme, primaryColor, setPrimaryColor, mounted } = useTheme()

  const [pendingChanges, setPendingChanges] = useState({
    notifications: {
      emailAlerts: true,
      stockAlerts: true,
      fiscalAlerts: true,
      systemUpdates: false,
    },
    system: {
      language: "pt-BR",
      timezone: "America/Sao_Paulo",
      dateFormat: "DD/MM/YYYY",
      currency: "BRL",
    },
    appearance: {
      sidebarCompact: false,
      animations: true,
      theme: theme,
      primaryColor: primaryColor,
    },
  })

  const [savedChanges, setSavedChanges] = useState({ ...pendingChanges })
  const [hasChanges, setHasChanges] = useState(false)

  if (!mounted) return null

  const handleApplyChanges = () => {
    if (pendingChanges.appearance.theme !== theme) {
      setTheme(pendingChanges.appearance.theme as "light" | "dark")
    }
    if (pendingChanges.appearance.primaryColor !== primaryColor) {
      setPrimaryColor(pendingChanges.appearance.primaryColor)
    }
    setSavedChanges({ ...pendingChanges })
    setHasChanges(false)

    // Animar com transição suave
    const el = document.querySelector("[data-settings-card]")
    if (el) {
      el.classList.add("animate-pulse")
      setTimeout(() => el.classList.remove("animate-pulse"), 500)
    }
  }

  const handleThemeChange = (newTheme: "light" | "dark") => {
    setPendingChanges((prev) => ({
      ...pendingChanges,
      appearance: { ...pendingChanges.appearance, theme: newTheme },
    }))
    setHasChanges(true)
  }

  const handlePrimaryColorChange = (color: string) => {
    setPendingChanges((prev) => ({
      ...pendingChanges,
      appearance: { ...pendingChanges.appearance, primaryColor: color },
    }))
    setHasChanges(true)
  }

  return (
    <div className="space-y-6">
      <Tabs defaultValue="notifications" className="w-full">
        <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4">
          <TabsTrigger value="notifications">Notificações</TabsTrigger>
          <TabsTrigger value="security">Segurança</TabsTrigger>
          <TabsTrigger value="system">Sistema</TabsTrigger>
          <TabsTrigger value="appearance">Aparência</TabsTrigger>
        </TabsList>

        {/* Configurações de Notificações */}
        <TabsContent value="notifications" className="space-y-6">
          <Card data-settings-card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Preferências de Notificação
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Alertas por E-mail</Label>
                    <p className="text-sm text-muted-foreground">Receber notificações importantes por e-mail</p>
                  </div>
                  <Switch
                    checked={pendingChanges.notifications.emailAlerts}
                    onCheckedChange={(checked) => {
                      setPendingChanges((prev) => ({
                        ...prev,
                        notifications: { ...prev.notifications, emailAlerts: checked },
                      }))
                      setHasChanges(true)
                    }}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Alertas de Estoque</Label>
                    <p className="text-sm text-muted-foreground">
                      Notificar quando produtos estiverem com estoque baixo
                    </p>
                  </div>
                  <Switch
                    checked={pendingChanges.notifications.stockAlerts}
                    onCheckedChange={(checked) => {
                      setPendingChanges((prev) => ({
                        ...prev,
                        notifications: { ...prev.notifications, stockAlerts: checked },
                      }))
                      setHasChanges(true)
                    }}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Alertas Fiscais</Label>
                    <p className="text-sm text-muted-foreground">Notificar sobre vencimentos e obrigações fiscais</p>
                  </div>
                  <Switch
                    checked={pendingChanges.notifications.fiscalAlerts}
                    onCheckedChange={(checked) => {
                      setPendingChanges((prev) => ({
                        ...prev,
                        notifications: { ...prev.notifications, fiscalAlerts: checked },
                      }))
                      setHasChanges(true)
                    }}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Atualizações do Sistema</Label>
                    <p className="text-sm text-muted-foreground">Receber notificações sobre novas funcionalidades</p>
                  </div>
                  <Switch
                    checked={pendingChanges.notifications.systemUpdates}
                    onCheckedChange={(checked) => {
                      setPendingChanges((prev) => ({
                        ...prev,
                        notifications: { ...prev.notifications, systemUpdates: checked },
                      }))
                      setHasChanges(true)
                    }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Configurações de Segurança */}
        <TabsContent value="security" className="space-y-6">
          <Card data-settings-card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Configurações de Segurança
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Alterar Senha</Label>
                  <div className="space-y-2">
                    <Input type="password" placeholder="Senha atual" />
                    <Input type="password" placeholder="Nova senha" />
                    <Input type="password" placeholder="Confirmar nova senha" />
                  </div>
                  <Button variant="outline">Alterar Senha</Button>
                </div>
                <div className="border-t pt-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Autenticação de Dois Fatores</Label>
                      <p className="text-sm text-muted-foreground">Adicione uma camada extra de segurança</p>
                    </div>
                    <Button variant="outline">Configurar</Button>
                  </div>
                </div>
                <div className="border-t pt-4">
                  <div className="space-y-2">
                    <Label>Sessões Ativas</Label>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
                        <div>
                          <p className="font-medium">Navegador Atual</p>
                          <p className="text-sm text-muted-foreground">Chrome - São Paulo, SP</p>
                        </div>
                        <span className="text-sm text-green-600">Ativo</span>
                      </div>
                    </div>
                    <Button variant="outline" className="text-red-600 hover:text-red-700 bg-transparent">
                      Encerrar Todas as Sessões
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Configurações do Sistema */}
        <TabsContent value="system" className="space-y-6">
          <Card data-settings-card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                Configurações do Sistema
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Idioma</Label>
                  <Select
                    value={pendingChanges.system.language}
                    onValueChange={(value) => {
                      setPendingChanges((prev) => ({
                        ...prev,
                        system: { ...prev.system, language: value },
                      }))
                      setHasChanges(true)
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pt-BR">Português (Brasil)</SelectItem>
                      <SelectItem value="en-US">English (US)</SelectItem>
                      <SelectItem value="es-ES">Español</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Fuso Horário</Label>
                  <Select
                    value={pendingChanges.system.timezone}
                    onValueChange={(value) => {
                      setPendingChanges((prev) => ({
                        ...prev,
                        system: { ...prev.system, timezone: value },
                      }))
                      setHasChanges(true)
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="America/Sao_Paulo">São Paulo (GMT-3)</SelectItem>
                      <SelectItem value="America/New_York">New York (GMT-5)</SelectItem>
                      <SelectItem value="Europe/London">London (GMT+0)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Formato de Data</Label>
                  <Select
                    value={pendingChanges.system.dateFormat}
                    onValueChange={(value) => {
                      setPendingChanges((prev) => ({
                        ...prev,
                        system: { ...prev.system, dateFormat: value },
                      }))
                      setHasChanges(true)
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                      <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                      <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Moeda</Label>
                  <Select
                    value={pendingChanges.system.currency}
                    onValueChange={(value) => {
                      setPendingChanges((prev) => ({
                        ...prev,
                        system: { ...prev.system, currency: value },
                      }))
                      setHasChanges(true)
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="BRL">Real (R$)</SelectItem>
                      <SelectItem value="USD">Dólar ($)</SelectItem>
                      <SelectItem value="EUR">Euro (€)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Configurações de Aparência */}
        <TabsContent value="appearance" className="space-y-6">
          <Card data-settings-card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-5 w-5" />
                Personalização da Interface
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Modo de Tema</Label>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      onClick={() => handleThemeChange("light")}
                      className={`p-4 border-2 rounded-lg transition-all ${
                        pendingChanges.appearance.theme === "light"
                          ? "border-primary bg-primary/10"
                          : "border-border hover:border-primary/50"
                      }`}
                    >
                      <Sun className="h-6 w-6 mx-auto mb-2 text-yellow-500" />
                      <p className="text-sm font-medium">Modo Claro</p>
                    </button>
                    <button
                      onClick={() => handleThemeChange("dark")}
                      className={`p-4 border-2 rounded-lg transition-all ${
                        pendingChanges.appearance.theme === "dark"
                          ? "border-primary bg-primary/10"
                          : "border-border hover:border-primary/50"
                      }`}
                    >
                      <Moon className="h-6 w-6 mx-auto mb-2 text-slate-400" />
                      <p className="text-sm font-medium">Modo Escuro</p>
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Cor Primária</Label>
                  <div className="flex gap-3">
                    {[
                      { name: "green", color: "bg-green-600" },
                      { name: "blue", color: "bg-blue-600" },
                      { name: "purple", color: "bg-purple-600" },
                      { name: "red", color: "bg-red-600" },
                      { name: "orange", color: "bg-orange-600" },
                    ].map((c) => (
                      <button
                        key={c.name}
                        onClick={() => handlePrimaryColorChange(c.name)}
                        className={`w-8 h-8 ${c.color} rounded-full transition-all ${
                          pendingChanges.appearance.primaryColor === c.name
                            ? "ring-2 ring-offset-2 ring-primary"
                            : "hover:ring-2 ring-offset-2"
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between border-t pt-4">
                  <div className="space-y-0.5">
                    <Label>Sidebar Compacta</Label>
                    <p className="text-sm text-muted-foreground">Manter a barra lateral sempre recolhida</p>
                  </div>
                  <Switch
                    checked={pendingChanges.appearance.sidebarCompact}
                    onCheckedChange={(checked) => {
                      setPendingChanges((prev) => ({
                        ...prev,
                        appearance: { ...prev.appearance, sidebarCompact: checked },
                      }))
                      setHasChanges(true)
                    }}
                  />
                </div>
                <div className="flex items-center justify-between border-t pt-4">
                  <div className="space-y-0.5">
                    <Label>Animações</Label>
                    <p className="text-sm text-muted-foreground">Habilitar transições e animações da interface</p>
                  </div>
                  <Switch
                    checked={pendingChanges.appearance.animations}
                    onCheckedChange={(checked) => {
                      setPendingChanges((prev) => ({
                        ...prev,
                        appearance: { ...prev.appearance, animations: checked },
                      }))
                      setHasChanges(true)
                    }}
                  />
                </div>
              </div>
              <div className="flex gap-2 pt-4 border-t">
                <Button
                  onClick={handleApplyChanges}
                  disabled={!hasChanges}
                  className="bg-primary hover:opacity-90 flex-1 transition-all"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Aplicar Alterações
                </Button>
                {hasChanges && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setPendingChanges({ ...savedChanges })
                      setHasChanges(false)
                    }}
                  >
                    Descartar
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
