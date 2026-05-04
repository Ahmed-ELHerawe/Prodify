import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const CATEGORIES = [
  { id: 'food', label: 'Food & Dining', color: '#D4A853', icon: '🍽️' },
  { id: 'transport', label: 'Transport', color: '#5A8FE0', icon: '🚗' },
  { id: 'shopping', label: 'Shopping', color: '#E05A5A', icon: '🛍️' },
  { id: 'health', label: 'Health', color: '#4CAF78', icon: '💊' },
  { id: 'bills', label: 'Bills & Utilities', color: '#9B59B6', icon: '⚡' },
  { id: 'entertainment', label: 'Entertainment', color: '#E07A5A', icon: '🎬' },
  { id: 'education', label: 'Education', color: '#3498DB', icon: '📚' },
  { id: 'other', label: 'Other', color: '#95A5A6', icon: '📦' },
]

const SAMPLE_TRANSACTIONS = [
  { id: '1', type: 'expense', amount: 120, category: 'food', description: 'Grocery shopping', date: new Date(Date.now() - 86400000 * 1).toISOString() },
  { id: '2', type: 'income', amount: 5000, category: 'other', description: 'Monthly salary', date: new Date(Date.now() - 86400000 * 2).toISOString() },
  { id: '3', type: 'expense', amount: 45, category: 'transport', description: 'Uber rides', date: new Date(Date.now() - 86400000 * 2).toISOString() },
  { id: '4', type: 'expense', amount: 200, category: 'shopping', description: 'New shoes', date: new Date(Date.now() - 86400000 * 3).toISOString() },
  { id: '5', type: 'expense', amount: 80, category: 'bills', description: 'Internet bill', date: new Date(Date.now() - 86400000 * 4).toISOString() },
  { id: '6', type: 'expense', amount: 60, category: 'entertainment', description: 'Cinema & drinks', date: new Date(Date.now() - 86400000 * 5).toISOString() },
  { id: '7', type: 'income', amount: 800, category: 'other', description: 'Freelance project', date: new Date(Date.now() - 86400000 * 6).toISOString() },
  { id: '8', type: 'expense', amount: 35, category: 'health', description: 'Pharmacy', date: new Date(Date.now() - 86400000 * 7).toISOString() },
]

export const useFinanceStore = create(
  persist(
    (set, get) => ({
      transactions: SAMPLE_TRANSACTIONS,
      budget: 3000,
      categories: CATEGORIES,

      addTransaction: (transaction) => {
        const newTx = {
          ...transaction,
          id: Date.now().toString(),
          date: new Date().toISOString(),
        }
        set((state) => ({ transactions: [newTx, ...state.transactions] }))
      },

      deleteTransaction: (id) => {
        set((state) => ({
          transactions: state.transactions.filter((t) => t.id !== id),
        }))
      },

      setBudget: (amount) => set({ budget: amount }),

      getTotalIncome: () => {
        return get().transactions
          .filter((t) => t.type === 'income')
          .reduce((sum, t) => sum + t.amount, 0)
      },

      getTotalExpenses: () => {
        return get().transactions
          .filter((t) => t.type === 'expense')
          .reduce((sum, t) => sum + t.amount, 0)
      },

      getBalance: () => {
        const { getTotalIncome, getTotalExpenses } = get()
        return getTotalIncome() - getTotalExpenses()
      },

      getExpensesByCategory: () => {
        const expenses = get().transactions.filter((t) => t.type === 'expense')
        const grouped = {}
        expenses.forEach((t) => {
          grouped[t.category] = (grouped[t.category] || 0) + t.amount
        })
        return Object.entries(grouped).map(([cat, total]) => {
          const catInfo = CATEGORIES.find((c) => c.id === cat) || CATEGORIES[7]
          return { ...catInfo, total }
        })
      },

      getMonthlyData: () => {
        const now = new Date()
        const months = []
        for (let i = 5; i >= 0; i--) {
          const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
          const label = d.toLocaleString('default', { month: 'short' })
          const income = get().transactions
            .filter((t) => {
              const td = new Date(t.date)
              return t.type === 'income' && td.getMonth() === d.getMonth() && td.getFullYear() === d.getFullYear()
            })
            .reduce((s, t) => s + t.amount, 0)
          const expenses = get().transactions
            .filter((t) => {
              const td = new Date(t.date)
              return t.type === 'expense' && td.getMonth() === d.getMonth() && td.getFullYear() === d.getFullYear()
            })
            .reduce((s, t) => s + t.amount, 0)
          months.push({ label, income, expenses })
        }
        return months
      },
    }),
    { name: 'prodify-finance' }
  )
)
