"use client"

import { BarChart3, Box, Building2, ArrowRightLeft, Users, Tag, FileText, Home, Settings, Shield } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { CompanySwitcher } from "@/components/company-switcher"

const menuItems = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: Home,
  },
  {
    title: "Estoque",
    url: "/dashboard/estoque",
    icon: Box,
  },
  {
    title: "Patrimonios",
    url: "/dashboard/patrimonios",
    icon: Building2,
  },
  {
    title: "Movimentações",
    url: "/dashboard/movimentacoes",
    icon: ArrowRightLeft,
  },
  {
    title: "Categorias",
    url: "/dashboard/categorias",
    icon: Tag,
  },
  {
    title: "Fiscal",
    url: "/dashboard/fiscal",
    icon: FileText,
  },
  {
    title: "Empresas",
    url: "/dashboard/empresas",
    icon: Building2,
  },
  {
    title: "Relatórios",
    url: "/dashboard/relatorios",
    icon: BarChart3,
  },
  {
    title: "Usuários",
    url: "/dashboard/usuarios",
    icon: Users,
  },
  {
    title: "Permissões",
    url: "/dashboard/permissoes",
    icon: Shield,
  },
  {
    title: "Configurações",
    url: "/dashboard/configuracoes",
    icon: Settings,
  },
]

export function AppSidebar() {
  const pathname = usePathname()

  return (
    <Sidebar className="border-r">
      <SidebarHeader className="border-b p-4">
        <div className="flex items-center gap-2">
          <img src="/logo.png" alt="WorkBox Logo" className="w-8 h-8 rounded-lg" />
          <span className="font-semibold text-lg">WorkBox</span>
        </div>
        <div className="mt-4">
          <CompanySwitcher />
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu Principal</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={pathname === item.url} className="w-full">
                    <Link href={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t p-4">
        <div className="text-xs text-muted-foreground text-center">WorkBox v1.0.0</div>
      </SidebarFooter>
    </Sidebar>
  )
}
