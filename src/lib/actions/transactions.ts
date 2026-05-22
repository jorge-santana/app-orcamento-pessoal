'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import Decimal from 'decimal.js'
import { calculateBalance, calculateCategoryTotals } from '@/lib/finance'

const transactionSchema = z.object({
  amount: z.coerce.number(),
  description: z.string().min(1, 'Descrição é obrigatória'),
  type: z.enum(['income', 'expense']),
  category_id: z.string().uuid('Selecione uma categoria'),
  date: z.string().min(1, 'Data é obrigatória'),
}).refine((data) => {
  const val = new Decimal(data.amount.toString())
  if (data.type === 'income') return val.isPositive() || val.isZero()
  if (data.type === 'expense') return val.isNegative() || val.isZero()
  return true
}, {
  message: 'Receitas devem ser positivas (ou zero) e despesas devem ser negativas (ou zero)',
  path: ['amount']
})



export async function getDashboardData() {
  const supabase = await createClient()

  // Get current user
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  // Fetch summary stats
  const { data: transactions } = await supabase
    .from('transactions')
    .select('amount, type, date')
    .gte('date', new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString())

  const incomes = transactions?.filter(t => t.type === 'income').map(t => t.amount) || []
  const expenses = transactions?.filter(t => t.type === 'expense').map(t => t.amount) || []

  const balance = calculateBalance(incomes, expenses)
  const totalIncome = incomes.reduce((sum, val) => sum.plus(new Decimal(val.toString())), new Decimal(0))
  const totalExpense = expenses.reduce((sum, val) => sum.plus(new Decimal(val.toString())), new Decimal(0))

  return {
    balance: balance.toNumber(),
    totalIncome: totalIncome.toNumber(),
    totalExpense: totalExpense.toNumber(),
    recentTransactions: await getRecentTransactions(),
  }
}

export async function getRecentTransactions() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('transactions')
    .select(`
      *,
      categories (
        name,
        color,
        icon
      )
    `)
    .order('date', { ascending: false })
    .limit(5)
  
  return data
}

export async function getCategories() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('categories')
    .select('*')
    .order('name', { ascending: true })
  
  return data
}

export async function getSpendingByCategory() {
  const supabase = await createClient()
  
  const { data: transactions } = await supabase
    .from('transactions')
    .select(`
      amount,
      categories (
        name,
        color
      )
    `)
    .eq('type', 'expense')
    .gte('date', new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString())

  const formattedTransactions = transactions?.map(tx => {
    const category = Array.isArray(tx.categories) ? tx.categories[0] : tx.categories
    return {
      amount: tx.amount,
      category: category?.name || 'Sem categoria'
    }
  }) || []

  const totals = calculateCategoryTotals(formattedTransactions)

  return Object.keys(totals).map(name => {
    const tx = transactions?.find(t => {
      const category = Array.isArray(t.categories) ? t.categories[0] : t.categories
      return category?.name === name
    })
    const category = tx ? (Array.isArray(tx.categories) ? tx.categories[0] : tx.categories) : null
    return {
      name,
      value: totals[name].toNumber(),
      color: category?.color
    }
  })
}

export async function createTransaction(formData: FormData) {
  const supabase = await createClient()
  
  const rawData = {
    amount: formData.get('amount'),
    description: formData.get('description'),
    type: formData.get('type'),
    category_id: formData.get('category_id'),
    date: formData.get('date'),
  }

  const validation = transactionSchema.safeParse(rawData)
  if (!validation.success) {
    return { error: validation.error.issues[0]?.message || 'Erro de validação' }
  }

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Usuário não autenticado' }

  const { error } = await supabase.from('transactions').insert([{
    ...validation.data,
    user_id: user.id
  }])
  
  if (error) return { error: error.message }

  revalidatePath('/dashboard')
  return { success: true }
}

export async function deleteTransaction(id: string) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Usuário não autenticado' }

  // Soft Delete: Apenas atualiza o campo deleted_at
  const { error } = await supabase
    .from('transactions')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id)
    .eq('user_id', user.id) // Segurança extra além do RLS

  if (error) return { error: error.message }

  revalidatePath('/dashboard')
  revalidatePath('/dashboard/transactions')
  return { success: true }
}
