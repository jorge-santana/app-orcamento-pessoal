import Decimal from 'decimal.js'

export function formatCurrency(value: number | Decimal) {
  const numValue = value instanceof Decimal ? value.toNumber() : value
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(numValue)
}

export function formatDate(date: string) {
  return new Intl.DateTimeFormat('pt-BR').format(new Date(date))
}
