import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useFinanceStore } from '../stores/financeStore'
import { PlusCircle, Trash2, TrendingUp, TrendingDown, DollarSign, X } from 'lucide-react'
import { BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend } from 'recharts'
import clsx from 'clsx'

function Modal({ onClose, onAdd }) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm()
  const categories = useFinanceStore((s) => s.categories)

  const onSubmit = (data) => {
    onAdd({ ...data, amount: parseFloat(data.amount) })
    reset()
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="card w-full max-w-md animate-fade-up">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display font-bold text-lg text-cream">Add Transaction</h2>
          <button onClick={onClose} className="btn-ghost p-2"><X size={16} /></button>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Type */}
          <div>
            <label className="label">Type</label>
            <div className="flex gap-2">
              {['income', 'expense'].map((t) => (
                <label key={t} className="flex-1 cursor-pointer">
                  <input type="radio" value={t} {...register('type', { required: true })} className="hidden peer" defaultChecked={t === 'expense'} />
                  <div className={clsx(
                    'text-center py-2.5 rounded-xl border text-sm font-display font-semibold capitalize transition-all',
                    'border-white/10 text-cream/40',
                    'peer-checked:border-accent-gold peer-checked:text-accent-gold peer-checked:bg-accent-gold/10'
                  )}>
                    {t}
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="label">Description</label>
            <input className="input" placeholder="e.g. Grocery shopping" {...register('description', { required: 'Required' })} />
            {errors.description && <p className="text-accent-red text-xs mt-1">{errors.description.message}</p>}
          </div>

          <div>
            <label className="label">Amount ($)</label>
            <input type="number" step="0.01" className="input" placeholder="0.00"
              {...register('amount', { required: 'Required', min: { value: 0.01, message: 'Must be > 0' } })} />
            {errors.amount && <p className="text-accent-red text-xs mt-1">{errors.amount.message}</p>}
          </div>

          <div>
            <label className="label">Category</label>
            <select className="input" {...register('category', { required: true })}>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.icon} {c.label}</option>
              ))}
            </select>
          </div>

          <button type="submit" className="btn-primary w-full mt-2">Add Transaction</button>
        </form>
      </div>
    </div>
  )
}

export default function Finance() {
  const [showModal, setShowModal] = useState(false)
  const [activeTab, setActiveTab] = useState('all')

  const transactions = useFinanceStore((s) => s.transactions)
  const addTransaction = useFinanceStore((s) => s.addTransaction)
  const deleteTransaction = useFinanceStore((s) => s.deleteTransaction)
  const getTotalIncome = useFinanceStore((s) => s.getTotalIncome)
  const getTotalExpenses = useFinanceStore((s) => s.getTotalExpenses)
  const getBalance = useFinanceStore((s) => s.getBalance)
  const getExpensesByCategory = useFinanceStore((s) => s.getExpensesByCategory)
  const getMonthlyData = useFinanceStore((s) => s.getMonthlyData)
  const categories = useFinanceStore((s) => s.categories)

  const income = getTotalIncome()
  const expenses = getTotalExpenses()
  const balance = getBalance()
  const catData = getExpensesByCategory()
  const monthlyData = getMonthlyData()

  const filtered = activeTab === 'all' ? transactions
    : transactions.filter((t) => t.type === activeTab)

  const getCatInfo = (id) => categories.find((c) => c.id === id) || categories[7]

  return (
    <div className="p-8 max-w-6xl mx-auto">
      {showModal && <Modal onClose={() => setShowModal(false)} onAdd={addTransaction} />}

      {/* Header */}
      <div className="flex items-center justify-between mb-8 animate-fade-up opacity-0" style={{ animationFillMode: 'forwards' }}>
        <div>
          <h1 className="section-title">Finance</h1>
          <p className="text-cream/40 text-sm mt-0.5">Track your income & expenses</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
          <PlusCircle size={15} /> Add Transaction
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Net Balance', value: balance, icon: DollarSign, color: balance >= 0 ? 'text-accent-green' : 'text-accent-red', bg: balance >= 0 ? 'bg-accent-green/10' : 'bg-accent-red/10' },
          { label: 'Total Income', value: income, icon: TrendingUp, color: 'text-accent-green', bg: 'bg-accent-green/10' },
          { label: 'Total Expenses', value: expenses, icon: TrendingDown, color: 'text-accent-red', bg: 'bg-accent-red/10' },
        ].map(({ label, value, icon: Icon, color, bg }, i) => (
          <div key={label} className="card animate-fade-up opacity-0" style={{ animationDelay: `${i * 80}ms`, animationFillMode: 'forwards' }}>
            <div className={clsx('w-9 h-9 rounded-xl flex items-center justify-center mb-3', bg, color)}>
              <Icon size={17} />
            </div>
            <p className={clsx('font-display text-2xl font-bold', color)}>${Math.abs(value).toLocaleString()}</p>
            <p className="text-xs text-cream/40 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Monthly Bar Chart */}
        <div className="card animate-fade-up opacity-0 animate-delay-200" style={{ animationFillMode: 'forwards' }}>
          <h3 className="font-display font-semibold text-cream mb-4">Monthly Overview</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={monthlyData} barGap={4}>
              <XAxis dataKey="label" tick={{ fill: '#ffffff30', fontSize: 11, fontFamily: 'DM Mono' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#ffffff20', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#1A1A1A', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, color: '#F5F0E8', fontSize: 12 }}
                formatter={(v) => [`$${v}`]}
              />
              <Bar dataKey="income" fill="#4CAF78" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expenses" fill="#E05A5A" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="flex gap-4 mt-2 justify-center">
            <span className="flex items-center gap-1.5 text-xs text-cream/40"><span className="w-2 h-2 rounded-full bg-accent-green" />Income</span>
            <span className="flex items-center gap-1.5 text-xs text-cream/40"><span className="w-2 h-2 rounded-full bg-accent-red" />Expenses</span>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="card animate-fade-up opacity-0 animate-delay-300" style={{ animationFillMode: 'forwards' }}>
          <h3 className="font-display font-semibold text-cream mb-4">Expenses by Category</h3>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width="50%" height={180}>
              <PieChart>
                <Pie data={catData} dataKey="total" cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3}>
                  {catData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: '#1A1A1A', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, color: '#F5F0E8', fontSize: 12 }}
                  formatter={(v) => [`$${v}`]}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-1.5">
              {catData.slice(0, 5).map((c) => (
                <div key={c.id} className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 text-cream/60">
                    <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: c.color }} />
                    {c.label}
                  </span>
                  <span className="font-mono text-cream/80">${c.total}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Transactions List */}
      <div className="card animate-fade-up opacity-0 animate-delay-400" style={{ animationFillMode: 'forwards' }}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-semibold text-cream">Transactions</h3>
          <div className="flex gap-1">
            {['all', 'income', 'expense'].map((tab) => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className={clsx('px-3 py-1.5 rounded-lg text-xs font-display capitalize transition-all',
                  activeTab === tab ? 'bg-accent-gold/15 text-accent-gold border border-accent-gold/20' : 'text-cream/40 hover:text-cream hover:bg-white/5'
                )}>
                {tab}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          {filtered.map((tx) => {
            const cat = getCatInfo(tx.category)
            return (
              <div key={tx.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/3 group transition-all">
                <div className="w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center text-base flex-shrink-0">
                  {cat.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-cream/80">{tx.description}</p>
                  <p className="text-xs text-cream/30 capitalize">{cat.label} · {new Date(tx.date).toLocaleDateString()}</p>
                </div>
                <span className={clsx('font-mono font-semibold text-sm',
                  tx.type === 'income' ? 'text-accent-green' : 'text-accent-red'
                )}>
                  {tx.type === 'income' ? '+' : '-'}${tx.amount.toLocaleString()}
                </span>
                <button onClick={() => deleteTransaction(tx.id)}
                  className="opacity-0 group-hover:opacity-100 text-cream/20 hover:text-accent-red transition-all ml-1 p-1">
                  <Trash2 size={13} />
                </button>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
