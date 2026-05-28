'use client'

import { useState, useTransition } from 'react'
import { upsertBudget } from '@/lib/actions/budgets'
import { Card } from '@/components/ui/card'
import { Button, Input } from '@/components/ui/base'
import { Target, AlertCircle, TrendingUp, ChevronLeft, ChevronRight } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'

export interface BudgetCategory {
  name: string
  color: string
}

export interface Budget {
  id: string
  category_id: string
  amount_limit: number
  month: number
  year: number
  created_at: string
  categories: BudgetCategory | null | BudgetCategory[]
  actual_spending: number
  percent: number
}

export interface Category {
  id: string
  name: string
  color: string
  icon: string
  type: 'income' | 'expense'
}

interface BudgetsClientProps {
  initialBudgets: Budget[]
  categories: Category[]
  currentMonth: number
  currentYear: number
}

export default function BudgetsClient({ 
  initialBudgets, 
  categories, 
  currentMonth, 
  currentYear 
}: BudgetsClientProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function handleMonthChange(newMonth: number, newYear: number) {
    startTransition(() => {
      router.push(`/dashboard/budgets?month=${newMonth}&year=${newYear}`)
    })
  }

  function nextMonth() {
    if (currentMonth === 12) {
      handleMonthChange(1, currentYear + 1)
    } else {
      handleMonthChange(currentMonth + 1, currentYear)
    }
  }

  function prevMonth() {
    if (currentMonth === 1) {
      handleMonthChange(12, currentYear - 1)
    } else {
      handleMonthChange(currentMonth - 1, currentYear)
    }
  }

  async function handleFormSubmit(fd: FormData) {
    setSaving(true)
    setError(null)
    const result = await upsertBudget(fd)
    setSaving(false)

    if (result?.error) {
      setError(result.error)
    } else {
      setError(null)
      startTransition(() => {
        router.refresh()
      })
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Orçamentos</h1>
          <p className="text-muted-foreground">Defina metas de gastos por categoria</p>
        </div>

        <div className="flex items-center gap-4 glass p-1 rounded-2xl w-fit">
          <button 
            onClick={prevMonth} 
            disabled={isPending}
            className="p-2 hover:bg-white/10 rounded-xl transition-colors disabled:opacity-50"
          >
            <ChevronLeft size={20} />
          </button>
          <span className="font-bold min-w-[120px] text-center">
            {new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(new Date(currentYear, currentMonth - 1))}
          </span>
          <button 
            onClick={nextMonth} 
            disabled={isPending}
            className="p-2 hover:bg-white/10 rounded-xl transition-colors disabled:opacity-50"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Budget Form */}
        <Card className="p-6 glass-card border-none h-fit">
          <h2 className="text-xl font-bold mb-6">Definir Orçamento</h2>
          <form action={handleFormSubmit} className="space-y-6">
            <input type="hidden" name="month" value={currentMonth} />
            <input type="hidden" name="year" value={currentYear} />
            
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground ml-1">Categoria</label>
              <select 
                name="category_id" 
                className="w-full bg-secondary/50 border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/50 text-foreground"
                required
              >
                <option value="">Selecione...</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            <Input 
              name="amount_limit" 
              label="Limite de Gasto" 
              placeholder="0,00" 
              type="number" 
              step="0.01" 
              required 
            />

            <Button type="submit" className="w-full" isLoading={saving || isPending}>
              <Target size={18} /> Salvar Meta
            </Button>
          </form>
          {error && <p className="text-destructive text-sm mt-4 text-center">{error}</p>}
        </Card>

        {/* Budgets List */}
        <div className="lg:col-span-2 space-y-4">
          {isPending && initialBudgets.length === 0 ? (
            <div className="flex justify-center py-20">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : initialBudgets.length === 0 ? (
            <Card className="p-12 glass-card border-none flex flex-col items-center justify-center text-center">
              <Target size={48} className="text-muted-foreground mb-4 opacity-20" />
              <p className="text-muted-foreground">Nenhuma meta definida para este mês.</p>
              <p className="text-sm text-muted-foreground/50">Use o formulário ao lado para começar.</p>
            </Card>
          ) : (
            initialBudgets.map((budget) => {
              const isOver = budget.percent >= 100
              const isWarning = budget.percent >= 80 && budget.percent < 100
              const category = Array.isArray(budget.categories) ? budget.categories[0] : budget.categories

              return (
                <Card key={budget.id} className="p-6 glass-card border-none">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
                        style={{ backgroundColor: category?.color }}
                      >
                        <TrendingUp size={20} />
                      </div>
                      <div>
                        <h3 className="font-bold">{category?.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {formatCurrency(budget.actual_spending)} de {formatCurrency(budget.amount_limit)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`text-lg font-bold ${isOver ? 'text-destructive' : isWarning ? 'text-orange-500' : 'text-accent'}`}>
                        {Math.round(budget.percent)}%
                      </span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="h-3 w-full bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(budget.percent, 100)}%` }}
                      className={`h-full rounded-full transition-all duration-500 ${
                        isOver ? 'bg-destructive' : isWarning ? 'bg-orange-500' : 'bg-primary'
                      }`}
                    />
                  </div>

                  {isOver && (
                    <div className="mt-4 flex items-center gap-2 text-destructive text-sm font-medium">
                      <AlertCircle size={14} /> Você ultrapassou o limite desta categoria!
                    </div>
                  )}
                </Card>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
