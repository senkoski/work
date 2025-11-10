"use client"

import { useState, useEffect } from "react"
import { storage, type Company } from "@/lib/storage"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Building2, Check } from "lucide-react"

export function CompanySwitcher() {
  const [currentCompany, setCurrentCompany] = useState<Company | null>(null)
  const [companies, setCompanies] = useState<Company[]>([])

  useEffect(() => {
    const company = storage.getCurrentCompany()
    setCurrentCompany(company)
    setCompanies(storage.getCompanies())
  }, [])

  const handleSwitchCompany = (company: Company) => {
    storage.setCurrentCompany(company)
    setCurrentCompany(company)
    window.location.reload()
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="flex items-center gap-2 bg-transparent">
          <Building2 className="h-4 w-4" />
          <span className="hidden md:inline text-sm">{currentCompany?.name || "Selecionar Empresa"}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56">
        <DropdownMenuLabel>Minhas Empresas</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {companies.map((company) => (
          <DropdownMenuItem
            key={company.id}
            onClick={() => handleSwitchCompany(company)}
            className="flex items-center justify-between"
          >
            <span>{company.name}</span>
            {currentCompany?.id === company.id && <Check className="h-4 w-4 text-primary" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
