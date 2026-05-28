import { getBudgets } from '@/lib/actions/budgets'
import { getCategories } from '@/lib/actions/transactions'
import BudgetsClient, { Budget, Category } from './budgets-client'

interface PageProps {
  searchParams: Promise<{ month?: string; year?: string }>
}

export default async function BudgetsPage({ searchParams }: PageProps) {
  const params = await searchParams
  const month = params.month ? Number(params.month) : new Date().getMonth() + 1
  const year = params.year ? Number(params.year) : new Date().getFullYear()

  const [budgets, categories] = await Promise.all([
    getBudgets(month, year),
    getCategories()
  ])

  const expenseCategories = categories?.filter(cat => cat.type === 'expense') || []

  return (
    <BudgetsClient 
      initialBudgets={(budgets as unknown as Budget[]) || []} 
      categories={(expenseCategories as unknown as Category[]) || []} 
      currentMonth={month} 
      currentYear={year} 
    />
  )
}
