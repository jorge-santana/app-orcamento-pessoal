import Decimal from 'decimal.js'

/**
 * Calcula o saldo total a partir de listas de receitas e despesas.
 * Garante precisão decimal para evitar erros de ponto flutuante.
 */
export function calculateBalance(incomes: (number | string | Decimal)[], expenses: (number | string | Decimal)[]) {
  const totalIncome = incomes.reduce<Decimal>((sum, val) => sum.plus(new Decimal(val.toString())), new Decimal(0))
  const totalExpense = expenses.reduce<Decimal>((sum, val) => sum.plus(new Decimal(val.toString())), new Decimal(0))
  return totalIncome.plus(totalExpense)
}

/**
 * Calcula o total gasto por categoria.
 */
export function calculateCategoryTotals(transactions: { amount: number | string | Decimal, category: string }[]) {
  return transactions.reduce((acc, tx) => {
    const amount = new Decimal(tx.amount.toString())
    if (!acc[tx.category]) {
      acc[tx.category] = new Decimal(0)
    }
    acc[tx.category] = acc[tx.category].plus(amount)
    return acc
  }, {} as Record<string, Decimal>)
}

/**
 * Calcula a porcentagem do orçamento utilizado.
 */
export function calculateBudgetPercentage(actual: number | string | Decimal, limit: number | string | Decimal) {
  const actualDec = new Decimal(actual.toString()).abs()
  const limitDec = new Decimal(limit.toString())
  
  if (limitDec.isZero() || limitDec.isNegative()) return 0
  return actualDec.dividedBy(limitDec).times(100).toNumber()
}

/**
 * Valida se o valor de uma transação é apropriado para o seu tipo.
 * Receitas devem ser positivas, Despesas devem ser negativas.
 */
export function validateTransactionAmount(amount: number | string | Decimal, type: 'income' | 'expense'): boolean {
  const val = new Decimal(amount.toString())
  if (type === 'income') return val.isPositive() || val.isZero()
  if (type === 'expense') return val.isNegative() || val.isZero()
  return false
}

/**
 * Normaliza o valor de uma transação de acordo com o seu tipo para fins de persistência.
 * Para despesas (expense), garante que o valor seja negativo.
 * Para receitas (income), garante que o valor seja positivo.
 */
export function normalizeTransactionAmount(amount: number | string | Decimal, type: 'income' | 'expense'): Decimal {
  let val = new Decimal(amount.toString())
  if (type === 'expense') {
    if (val.isPositive() && !val.isZero()) {
      val = val.negated()
    }
  } else if (type === 'income') {
    if (val.isNegative() && !val.isZero()) {
      val = val.negated()
    }
  }
  return val
}

