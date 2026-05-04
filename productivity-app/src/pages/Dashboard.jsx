import { useFinanceStore } from '../stores/financeStore'
import { useTaskStore } from '../stores/taskStore'
import { useNotesStore } from '../stores/notesStore'
import { Link } from 'react-router-dom'
import { TrendingUp, TrendingDown, CheckCircle2, Clock, FileText, ArrowRight, Wallet } from 'lucide-react'
import { AreaChart, Area, ResponsiveContainer, Tooltip, XAxis } from 'recharts'
import clsx from 'clsx'

const PRIORITY_COLORS = { high: 'text-accent-red', medium: 'text-accent-gold', low: 'text-accent-green' }

function StatCard({ label, value, sub, icon: Icon, color, delay = 0 }) {
  return (
    <div className={clsx('card card-hover animate-fade-up opacity-0')} style={{ animationDelay: `${delay}ms`, animationFillMode: 'forwards' }}>
      <div className="flex items-start justify-between mb-3">
        <div className={clsx('w-9 h-9 rounded-xl flex items-center justify-center', color)}>
          <Icon size={17} />
        </div>
      </div>
      <p className="font-display text-2xl font-bold text-cream">{value}</p>
      <p className="text-xs text-cream/40 mt-0.5 font-body">{label}</p>
      {sub && <p className="text-xs text-cream/30 mt-1">{sub}</p>}
    </div>
  )
}

export default function Dashboard() {
  const getTotalIncome = useFinanceStore((s) => s.getTotalIncome)
  const getTotalExpenses = useFinanceStore((s) => s.getTotalExpenses)
  const getMonthlyData = useFinanceStore((s) => s.getMonthlyData)
  const transactions = useFinanceStore((s) => s.transactions)

  const getStats = useTaskStore((s) => s.getStats)
  const tasks = useTaskStore((s) => s.tasks)

  const notes = useNotesStore((s) => s.notes)

  const income = getTotalIncome()
  const expenses = getTotalExpenses()
  const balance = income - expenses
  const taskStats = getStats()
  const monthlyData = getMonthlyData()

  const recentTasks = tasks.filter((t) => t.status !== 'done').slice(0, 4)
  const recentNotes = notes.slice(0, 3)
  const recentTx = transactions.slice(0, 5)

  const fmt = (n) => n >= 1000 ? `$${(n / 1000).toFixed(1)}k` : `$${n}`

  return (
    <div className="p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8 animate-fade-up opacity-0" style={{ animationFillMode: 'forwards' }}>
        <p className="text-xs font-mono text-cream/30 uppercase tracking-widest mb-1">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
        <h1 className="font-display text-3xl font-bold text-cream">
          Good morning <span className="text-gradient">👋</span>
        </h1>
        <p className="text-cream/40 text-sm mt-1">Here's your productivity overview</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Net Balance" value={fmt(balance)} icon={Wallet}
          color={balance >= 0 ? 'bg-accent-green/10 text-accent-green' : 'bg-accent-red/10 text-accent-red'}
          delay={100} />
        <StatCard label="Total Expenses" value={fmt(expenses)} icon={TrendingDown}
          color="bg-accent-red/10 text-accent-red" delay={150} />
        <StatCard label="Tasks Done" value={`${taskStats.done}/${taskStats.total}`}
          icon={CheckCircle2} color="bg-accent-gold/10 text-accent-gold" delay={200} />
        <StatCard label="Active Tasks" value={taskStats.todo + taskStats.inProgress}
          icon={Clock} color="bg-accent-blue/10 text-accent-blue" delay={250} />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <div className="lg:col-span-2 card animate-fade-up opacity-0 animate-delay-300" style={{ animationFillMode: 'forwards' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold text-cream">Income vs Expenses</h2>
            <Link to="/finance" className="text-xs text-accent-gold hover:text-amber-400 flex items-center gap-1 transition-colors">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={monthlyData}>
              <defs>
                <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4CAF78" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#4CAF78" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#E05A5A" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#E05A5A" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="label" tick={{ fill: '#ffffff30', fontSize: 11, fontFamily: 'DM Mono' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#1A1A1A', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, color: '#F5F0E8', fontSize: 12 }}
                formatter={(v, n) => [`$${v}`, n === 'income' ? 'Income' : 'Expenses']}
              />
              <Area type="monotone" dataKey="income" stroke="#4CAF78" strokeWidth={2} fill="url(#incomeGrad)" />
              <Area type="monotone" dataKey="expenses" stroke="#E05A5A" strokeWidth={2} fill="url(#expGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Recent Transactions */}
        <div className="card animate-fade-up opacity-0 animate-delay-400" style={{ animationFillMode: 'forwards' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold text-cream text-sm">Recent Transactions</h2>
            <Link to="/finance" className="text-xs text-accent-gold hover:text-amber-400 transition-colors flex items-center gap-1">
              All <ArrowRight size={11} />
            </Link>
          </div>
          <div className="space-y-2.5">
            {recentTx.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between">
                <div className="min-w-0">
                  <p className="text-sm text-cream/80 truncate">{tx.description}</p>
                  <p className="text-xs text-cream/30 capitalize">{tx.category}</p>
                </div>
                <span className={clsx('font-mono text-sm font-medium ml-3 flex-shrink-0',
                  tx.type === 'income' ? 'text-accent-green' : 'text-accent-red'
                )}>
                  {tx.type === 'income' ? '+' : '-'}${tx.amount}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Active Tasks */}
        <div className="card animate-fade-up opacity-0" style={{ animationDelay: '350ms', animationFillMode: 'forwards' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold text-cream text-sm">Active Tasks</h2>
            <Link to="/tasks" className="text-xs text-accent-gold hover:text-amber-400 transition-colors flex items-center gap-1">
              All <ArrowRight size={11} />
            </Link>
          </div>
          <div className="space-y-2.5">
            {recentTasks.length === 0 && (
              <p className="text-cream/30 text-sm">All caught up! 🎉</p>
            )}
            {recentTasks.map((task) => (
              <div key={task.id} className="flex items-start gap-2.5">
                <div className={clsx('w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0',
                  task.priority === 'high' ? 'bg-accent-red' :
                  task.priority === 'medium' ? 'bg-accent-gold' : 'bg-accent-green'
                )} />
                <div className="min-w-0">
                  <p className="text-sm text-cream/80 truncate">{task.title}</p>
                  <p className={clsx('text-xs capitalize', PRIORITY_COLORS[task.priority])}>{task.priority} priority</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Notes */}
        <div className="lg:col-span-2 card animate-fade-up opacity-0" style={{ animationDelay: '400ms', animationFillMode: 'forwards' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold text-cream text-sm">Recent Notes</h2>
            <Link to="/notes" className="text-xs text-accent-gold hover:text-amber-400 transition-colors flex items-center gap-1">
              All <ArrowRight size={11} />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {recentNotes.map((note) => (
              <Link key={note.id} to="/notes" className="p-3 rounded-xl border border-white/5 hover:border-white/10 transition-all group cursor-pointer block"
                style={{ borderLeftColor: note.color, borderLeftWidth: 3 }}>
                <p className="text-sm font-display font-semibold text-cream truncate group-hover:text-accent-gold transition-colors">{note.title}</p>
                <p className="text-xs text-cream/40 mt-1 line-clamp-2">{note.content}</p>
                <span className="text-xs text-cream/20 mt-2 block">{note.category}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
