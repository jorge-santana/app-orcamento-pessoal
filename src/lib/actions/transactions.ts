'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const transactionSchema = z.object({
  amount: z.coerce.number().positive('O valor deve ser positivo'),
  description: z.string().min(1, 'Descrição é obrigatória'),
  type: z.enum(['income', 'expense']),
  category_id: z.string().uuid('Selecione uma categoria'),
  date: z.string().min(1, 'Data é obrigatória'),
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

  const totalIncome = transactions
    ?.filter(t => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0) || 0

  const totalExpense = transactions
    ?.filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0) || 0

  return {
    balance: totalIncome - totalExpense,
    totalIncome,
    totalExpense,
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

  const grouped = transactions?.reduce((acc: any, tx: any) => {
    const name = tx.categories.name
    if (!acc[name]) {
      acc[name] = { name, value: 0, color: tx.categories.color }
    }
    acc[name].value += Number(tx.amount)
    return acc
  }, {})

  return Object.values(grouped || {})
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
    return { error: validation.error.errors[0].message }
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
