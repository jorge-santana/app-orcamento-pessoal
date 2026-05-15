import Decimal from 'decimal.js'

export function calculateBalance(incomes: (number | string | Decimal)[], expenses: (number | string | Decimal)[]) {
  const totalIncome = incomes.reduce((sum, val) => sum.plus(new Decimal(val.toString())), new Decimal(0))
  const totalExpense = expenses.reduce((sum, val) => sum.plus(new Decimal(val.toString())), new Decimal(0))
  return totalIncome.plus(totalExpense)
}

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

export function calculateBudgetPercentage(actual: number | string | Decimal, limit: number | string | Decimal) {
  const actualDec = new Decimal(actual.toString()).abs()
  const limitDec = new Decimal(limit.toString())
  
  if (limitDec.isZero()) return 0
  return actualDec.dividedBy(limitDec).times(100).toNumber()
}
