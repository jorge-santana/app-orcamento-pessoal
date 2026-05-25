'use client'

import { useState, useTransition, Activity } from 'react'
import { createTransaction, deleteTransaction } from '@/lib/actions/transactions'
import { Input, Button } from '@/components/ui/base'
import { Card } from '@/components/ui/card'
import { Plus, Search, Filter, Trash2, Calendar, TrendingUp } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { formatCurrency, formatDate } from '@/lib/utils'
import { DeleteConfirmationDialog } from '@/components/ui/DeleteConfirmationDialog'
import { useRouter } from 'next/navigation'

interface Category {
  id: string
  name: string
  color: string
  icon: string
  type: 'income' | 'expense'
}

interface Transaction {
  id: string
  description: string
  amount: number
  type: 'income' | 'expense'
  category_id: string
  date: string
  categories: {
    name: string
    color: string
    icon: string
  } | null | {
    name: string
    color: string
    icon: string
  }[]
}

interface TransactionsClientProps {
  initialTransactions: Transaction[]
  categories: Category[]
}

export default function TransactionsClient({ initialTransactions, categories }: TransactionsClientProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedType, setSelectedType] = useState<'all' | 'income' | 'expense'>('all')

  // Delete state
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // Real-time local filtering for extreme responsiveness
  const filteredTransactions = initialTransactions.filter((tx) => {
    const category = Array.isArray(tx.categories) ? tx.categories[0] : tx.categories
    const matchesSearch = 
      tx.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (category?.name.toLowerCase().includes(searchQuery.toLowerCase()) ?? false)
    
    const matchesType = selectedType === 'all' || tx.type === selectedType

    return matchesSearch && matchesType
  })

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    setError(null)
    const result = await createTransaction(formData)
    
    if (result?.error) {
      setError(result.error)
      setLoading(false)
    } else {
      setShowForm(false)
      setError(null)
      setLoading(false)
      
      // Atualiza os dados na rota do servidor
      startTransition(() => {
        router.refresh()
      })
    }
  }

  async function handleDelete() {
    if (!deleteId) return
    setIsDeleting(true)
    const result = await deleteTransaction(deleteId)
    
    if (result?.error) {
      setError(result.error)
    } else {
      setDeleteId(null)
      setError(null)
      
      // Atualiza os dados na rota do servidor
      startTransition(() => {
        router.refresh()
      })
    }
    setIsDeleting(false)
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Transações</h1>
          <p className="text-muted-foreground">Gerencie seus ganhos e gastos detalhadamente</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus size={18} /> Nova Transação
        </Button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <Card className="p-6 glass-card border-none">
              <form action={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Input 
                  name="description" 
                  label="Descrição" 
                  placeholder="Ex: Aluguel, Supermercado..." 
                  required 
                />
                <Input 
                  name="amount" 
                  label="Valor" 
                  placeholder="0,00" 
                  type="number" 
                  step="0.01" 
                  required 
                />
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
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground ml-1">Tipo</label>
                  <select 
                    name="type" 
                    className="w-full bg-secondary/50 border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/50 text-foreground"
                    required
                  >
                    <option value="expense">Despesa</option>
                    <option value="income">Receita</option>
                  </select>
                </div>
                <Input 
                  name="date" 
                  label="Data" 
                  type="date" 
                  defaultValue={new Date().toISOString().split('T')[0]} 
                  icon={Calendar}
                  required 
                />
                <div className="flex items-end gap-3">
                  <Button type="submit" className="flex-1" isLoading={loading || isPending}>Salvar</Button>
                  <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>Cancelar</Button>
                </div>
              </form>
              {error && <p className="text-destructive text-sm mt-4 text-center">{error}</p>}
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* List */}
      <Card className="glass-card border-none overflow-hidden">
        <div className="p-6 border-b border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
            <input 
              placeholder="Buscar transações..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/5 rounded-xl pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50 text-foreground placeholder:text-muted-foreground/50"
            />
          </div>
          <div className="flex items-center gap-3">
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value as 'all' | 'income' | 'expense')}
              className="bg-white/5 border border-white/5 rounded-xl px-4 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              <option value="all">Todas as transações</option>
              <option value="income">Apenas receitas</option>
              <option value="expense">Apenas despesas</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-muted-foreground text-sm border-b border-white/5">
                <th className="px-6 py-4 font-medium">Data</th>
                <th className="px-6 py-4 font-medium">Descrição</th>
                <th className="px-6 py-4 font-medium">Categoria</th>
                <th className="px-6 py-4 font-medium text-right">Valor</th>
                <th className="px-6 py-4 font-medium text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                    Nenhuma transação encontrada.
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((tx) => {
                  const category = Array.isArray(tx.categories) ? tx.categories[0] : tx.categories
                  return (
                    <tr key={tx.id} className="hover:bg-white/5 transition-colors group">
                      <td className="px-6 py-4 text-sm">{formatDate(tx.date)}</td>
                      <td className="px-6 py-4 font-medium">{tx.description}</td>
                      <td className="px-6 py-4">
                        {category ? (
                          <span 
                            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                            style={{ backgroundColor: `${category.color}20`, color: category.color }}
                          >
                            {category.name}
                          </span>
                        ) : (
                          <span className="text-muted-foreground text-xs">Sem categoria</span>
                        )}
                      </td>
                      <td className={`px-6 py-4 text-right font-bold ${tx.type === 'income' ? 'text-accent' : 'text-foreground'}`}>
                        {tx.type === 'income' ? '+' : ''}{formatCurrency(tx.amount)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button 
                          onClick={() => setDeleteId(tx.id)}
                          className="text-muted-foreground hover:text-destructive transition-colors p-2 rounded-lg hover:bg-destructive/10"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <DeleteConfirmationDialog 
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Excluir Transação"
        description="Esta ação marcará a transação como excluída."
        isLoading={isDeleting}
      />
    </div>
  )
}
