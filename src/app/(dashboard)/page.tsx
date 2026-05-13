import { getDashboardData, getSpendingByCategory } from '@/lib/actions/transactions'
import { Card } from '@/components/ui/card'
import { TrendingUp, TrendingDown, Wallet, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { formatCurrency } from '@/lib/utils'
import { CategoryChart } from '@/components/charts/category-chart'

export default async function DashboardPage() {
  const [data, chartData] = await Promise.all([
    getDashboardData(),
    getSpendingByCategory()
  ])

  if (!data) return null

  const stats = [
    { 
      label: 'Saldo Total', 
      value: data.balance, 
      icon: Wallet, 
      color: 'text-primary',
      bg: 'bg-primary/10'
    },
    { 
      label: 'Receitas (Mês)', 
      value: data.totalIncome, 
      icon: TrendingUp, 
      color: 'text-accent',
      bg: 'bg-accent/10'
    },
    { 
      label: 'Despesas (Mês)', 
      value: data.totalExpense, 
      icon: TrendingDown, 
      color: 'text-destructive',
      bg: 'bg-destructive/10'
    },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Resumo Financeiro</h1>
        <p className="text-muted-foreground">Acompanhe seu desempenho este mês</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat) => (
          <Card key={stat.label} className="p-6 glass-card border-none">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
                <stat.icon size={24} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground font-medium">{stat.label}</p>
                <p className={`text-2xl font-bold ${stat.color}`}>
                  {formatCurrency(stat.value)}
                </p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Transactions */}
        <Card className="glass-card border-none p-6 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold">Últimas Transações</h2>
            <Link 
              href="/dashboard/transactions" 
              className="text-sm text-primary hover:underline flex items-center gap-1"
            >
              Ver todas <ArrowRight size={14} />
            </Link>
          </div>

          <div className="space-y-4 flex-1">
            {data.recentTransactions?.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">Nenhuma transação recente</p>
            ) : (
              data.recentTransactions?.map((tx) => (
                <div key={tx.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-10 h-10 rounded-full flex items-center justify-center text-white"
                      style={{ backgroundColor: tx.categories?.color || '#6366f1' }}
                    >
                      {/* Placeholder for Icon - we'd use a map of icon names to components */}
                      <Receipt size={18} />
                    </div>
                    <div>
                      <p className="font-semibold">{tx.description}</p>
                      <p className="text-xs text-muted-foreground">{tx.categories?.name}</p>
                    </div>
                  </div>
                  <div className={`font-bold ${tx.type === 'income' ? 'text-accent' : 'text-white'}`}>
                    {tx.type === 'income' ? '+' : '-'} {formatCurrency(tx.amount)}
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Expenses by Category Chart */}
        <Card className="glass-card border-none p-6">
          <h2 className="text-xl font-bold mb-6">Gastos por Categoria</h2>
          <CategoryChart data={chartData} />
        </Card>
      </div>
    </div>
  )
}

function Receipt({ size, className }: { size?: number, className?: string }) {
  return <TrendingUp size={size} className={className} />
}

function PieChart({ size, className }: { size?: number, className?: string }) {
  return <TrendingDown size={size} className={className} />
}
