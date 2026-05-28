import { describe, it, expect } from 'vitest'
import { calculateBalance, calculateCategoryTotals, calculateBudgetPercentage, validateTransactionAmount, normalizeTransactionAmount } from './finance'
import { formatCurrency } from './utils'
import Decimal from 'decimal.js'

describe('Finance Utilities', () => {
  describe('calculateBalance', () => {
    it('should calculate balance correctly with positive income and negative expenses', () => {
      const incomes = [1000, '500.50']
      const expenses = [-200, '-300.25']
      const balance = calculateBalance(incomes, expenses)
      expect(balance.toNumber()).toBe(1000.25)
    })

    it('should handle empty arrays', () => {
      expect(calculateBalance([], []).toNumber()).toBe(0)
    })
  })

  describe('calculateCategoryTotals', () => {
    it('should group totals by category', () => {
      const transactions = [
        { amount: -100, category: 'Food' },
        { amount: -50, category: 'Food' },
        { amount: -200, category: 'Transport' },
        { amount: 500, category: 'Salary' }
      ]
      const totals = calculateCategoryTotals(transactions)
      expect(totals['Food'].toNumber()).toBe(-150)
      expect(totals['Transport'].toNumber()).toBe(-200)
      expect(totals['Salary'].toNumber()).toBe(500)
    })
  })

  describe('calculateBudgetPercentage', () => {
    it('should calculate percentage correctly', () => {
      expect(calculateBudgetPercentage(-50, 100)).toBe(50)
      expect(calculateBudgetPercentage(-120, 100)).toBe(120)
    })

    it('should return 0 if limit is zero', () => {
      expect(calculateBudgetPercentage(-50, 0)).toBe(0)
    })
  })

  describe('formatCurrency', () => {
    it('should format numbers to BRL locale', () => {
      // Note: Intl might have slight differences in spaces/characters depending on environment
      // but the structure should be correct.
      const formatted = formatCurrency(1250.50)
      expect(formatted).toContain('1.250,50')
      expect(formatted).toContain('R$')
    })

    it('should format Decimal objects to BRL locale', () => {
      const formatted = formatCurrency(new Decimal('1250.50'))
      expect(formatted).toContain('1.250,50')
      expect(formatted).toContain('R$')
    })
  })

  describe('validateTransactionAmount', () => {
    it('should accept positive income', () => {
      expect(validateTransactionAmount(100, 'income')).toBe(true)
      expect(validateTransactionAmount('50.5', 'income')).toBe(true)
      expect(validateTransactionAmount(0, 'income')).toBe(true)
    })

    it('should reject negative income', () => {
      expect(validateTransactionAmount(-100, 'income')).toBe(false)
    })

    it('should accept negative expense', () => {
      expect(validateTransactionAmount(-100, 'expense')).toBe(true)
      expect(validateTransactionAmount('-50.5', 'expense')).toBe(true)
      expect(validateTransactionAmount(0, 'expense')).toBe(true)
    })

    it('should reject positive expense', () => {
      expect(validateTransactionAmount(100, 'expense')).toBe(false)
    })
  })

  describe('normalizeTransactionAmount', () => {
    it('should keep income amount positive', () => {
      expect(normalizeTransactionAmount(100, 'income').toNumber()).toBe(100)
      expect(normalizeTransactionAmount('50.5', 'income').toNumber()).toBe(50.5)
      expect(normalizeTransactionAmount(0, 'income').toNumber()).toBe(0)
    })

    it('should convert positive expense to negative', () => {
      expect(normalizeTransactionAmount(100, 'expense').toNumber()).toBe(-100)
      expect(normalizeTransactionAmount('50.5', 'expense').toNumber()).toBe(-50.5)
    })

    it('should keep negative expense negative', () => {
      expect(normalizeTransactionAmount(-100, 'expense').toNumber()).toBe(-100)
    })

    it('should handle zero expense', () => {
      expect(normalizeTransactionAmount(0, 'expense').toNumber()).toBe(0)
    })
  })
})
