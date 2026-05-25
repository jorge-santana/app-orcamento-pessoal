import { getCategories, getRecentTransactions } from '@/lib/actions/transactions'
import TransactionsClient from './transactions-client'

export default async function TransactionsPage() {
  const [categories, transactions] = await Promise.all([
    getCategories(),
    getRecentTransactions()
  ])

  return (
    <TransactionsClient 
      initialTransactions={(transactions as any) || []} 
      categories={(categories as any) || []} 
    />
  )
}
