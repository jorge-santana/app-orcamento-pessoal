'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import Decimal from 'decimal.js'
import { calculateBudgetPercentage } from '@/lib/finance'

const budgetSchema = z.object({
  category_id: z.string().uuid(),
  amount_limit: z.coerce.number().positive(),
  month: z.number().min(1).max(12),
  year: z.number().min(2000),
})

export async function getBudgets(month: number, year: number) {
  const supabase = await createClient()
  
  // Fetch budgets
  const { data: budgets } = await supabase
    .from('budgets')
    .select(`
      *,
      categories (
        name,
        color
      )
    `)
    .eq('month', month)
    .eq('year', year)





// Fetch actual spending for these categories in the same period
  const { data: expenses } = await supabase
    .from('transactions')
    .select('amount, category_id')
    .eq('type', 'expense')
    .gte('date', `${year}-${month.toString().padStart(2, '0')}-01`)
    .lte('date', `${year}-${month.toString().padStart(2, '0')}-31`)

  // Combine data
  return budgets?.map(budget => {
    const actual = expenses
      ?.filter(e => e.category_id === budget.category_id)
      .reduce((sum, e) => sum.plus(new Decimal(e.amount.toString())), new Decimal(0)) || new Decimal(0)
    
    return {
      ...budget,
      actual_spending: actual.toNumber(),
      percent: calculateBudgetPercentage(actual, budget.amount_limit)
    }
  })
}

export async function upsertBudget(formData: FormData) {
  const supabase = await createClient()
  
  const rawData = {
    category_id: formData.get('category_id'),
    amount_limit: formData.get('amount_limit'),
    month: Number(formData.get('month')),
    year: Number(formData.get('year')),
  }

  const validation = budgetSchema.safeParse(rawData)
  if (!validation.success) return { error: validation.error.issues[0]?.message || 'Erro de validação' }

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Usuário não autenticado' }

  const { error } = await supabase
    .from('budgets')
    .upsert([{
      ...validation.data,
      user_id: user.id
    }], { onConflict: 'user_id, category_id, month, year' })

  if (error) return { error: error.message }

  revalidatePath('/dashboard/budgets')
  return { success: true }
}

export async function deleteBudget(id: string) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Usuário não autenticado' }

  // Soft Delete: Apenas atualiza o campo deleted_at
  const { error } = await supabase
    .from('budgets')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) return { error: error.message }

  revalidatePath('/dashboard/budgets')
  return { success: true }
}
