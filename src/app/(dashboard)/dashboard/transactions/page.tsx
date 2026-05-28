import { getCategories, getRecentTransactions } from '@/lib/actions/transactions'
import TransactionsClient, { Category, Transaction } from './transactions-client'

export default async function TransactionsPage() {
  const [categories, transactions] = await Promise.all([
    getCategories(),
    getRecentTransactions()
  ])

  return (
    <TransactionsClient 
      initialTransactions={(transactions as unknown as Transaction[]) || []} 
      categories={(categories as unknown as Category[]) || []} 
    />
  )
}
