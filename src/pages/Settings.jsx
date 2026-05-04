import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useAuthStore } from '../stores/authStore'
import { useFinanceStore } from '../stores/financeStore'
import { useTaskStore } from '../stores/taskStore'
import { useNotesStore } from '../stores/notesStore'
import { User, Palette, Database, LogOut, Sun, Moon, Check, Trash2, Download } from 'lucide-react'
import clsx from 'clsx'

function Section({ title, icon: Icon, children }) {
  return (
    <div className="card mb-4">
      <div className="flex items-center gap-2.5 mb-5 pb-4 border-b border-white/5">
        <div className="w-8 h-8 rounded-xl bg-accent-gold/10 flex items-center justify-center">
          <Icon size={15} className="text-accent-gold" />
        </div>
        <h2 className="font-display font-semibold text-cream">{title}</h2>
      </div>
      {children}
    </div>
  )
}

export default function Settings() {
  const user = useAuthStore((s) => s.user)
  const theme = useAuthStore((s) => s.theme)
  const toggleTheme = useAuthStore((s) => s.toggleTheme)
  const updateProfile = useAuthStore((s) => s.updateProfile)
  const logout = useAuthStore((s) => s.logout)

  const financeTransactions = useFinanceStore((s) => s.transactions)
  const tasks = useTaskStore((s) => s.tasks)
  const notes = useNotesStore((s) => s.notes)

  const [saved, setSaved] = useState(false)
  const [confirmClear, setConfirmClear] = useState(null)

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { name: user?.name || '', email: user?.email || '' }
  })

  const onSaveProfile = (data) => {
    updateProfile(data)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleExport = () => {
    const data = {
      exportedAt: new Date().toISOString(),
      user: { name: user?.name, email: user?.email },
      finance: { transactions: financeTransactions },
      tasks,
      notes,
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `prodify-backup-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleClearData = (type) => {
    if (type === 'finance') localStorage.removeItem('prodify-finance')
    if (type === 'tasks') localStorage.removeItem('prodify-tasks')
    if (type === 'notes') localStorage.removeItem('prodify-notes')
    if (type === 'all') {
      localStorage.removeItem('prodify-finance')
      localStorage.removeItem('prodify-tasks')
      localStorage.removeItem('prodify-notes')
    }
    setConfirmClear(null)
    window.location.reload()
  }

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <div className="mb-8 animate-fade-up opacity-0" style={{ animationFillMode: 'forwards' }}>
        <h1 className="section-title">Settings</h1>
        <p className="text-cream/40 text-sm mt-0.5">Manage your account & preferences</p>
      </div>

      {/* Profile */}
      <div className="animate-fade-up opacity-0 animate-delay-100" style={{ animationFillMode: 'forwards' }}>
        <Section title="Profile" icon={User}>
          <div className="flex items-center gap-4 mb-5">
            <div className="w-14 h-14 rounded-2xl bg-accent-gold/20 border border-accent-gold/30 flex items-center justify-center">
              <span className="font-display font-bold text-xl text-accent-gold">{user?.avatar || '?'}</span>
            </div>
            <div>
              <p className="font-display font-semibold text-cream">{user?.name}</p>
              <p className="text-sm text-cream/40">{user?.email}</p>
              <p className="text-xs text-cream/20 font-mono mt-0.5">
                Member since {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '—'}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSaveProfile)} className="space-y-3">
            <div>
              <label className="label">Full Name</label>
              <input className="input" {...register('name', { required: true })} />
            </div>
            <div>
              <label className="label">Email</label>
              <input type="email" className="input" {...register('email', { required: true })} />
            </div>
            <button type="submit"
              className={clsx('btn-primary flex items-center gap-2 transition-all',
                saved && 'bg-accent-green hover:bg-accent-green text-white'
              )}>
              {saved ? <><Check size={14} /> Saved!</> : 'Save Changes'}
            </button>
          </form>
        </Section>
      </div>

      {/* Appearance */}
      <div className="animate-fade-up opacity-0 animate-delay-200" style={{ animationFillMode: 'forwards' }}>
        <Section title="Appearance" icon={Palette}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-cream font-display font-medium">Theme</p>
              <p className="text-xs text-cream/40 mt-0.5">Switch between dark and light mode</p>
            </div>
            <button onClick={toggleTheme}
              className={clsx(
                'relative w-14 h-7 rounded-full border transition-all duration-300 flex items-center px-1',
                theme === 'dark'
                  ? 'bg-ink-muted border-white/10'
                  : 'bg-accent-gold/20 border-accent-gold/30'
              )}>
              <span className={clsx(
                'w-5 h-5 rounded-full flex items-center justify-center transition-all duration-300',
                theme === 'dark'
                  ? 'translate-x-0 bg-ink-soft text-cream/50'
                  : 'translate-x-7 bg-accent-gold text-ink'
              )}>
                {theme === 'dark' ? <Moon size={11} /> : <Sun size={11} />}
              </span>
            </button>
          </div>

          <div className="mt-4 pt-4 border-t border-white/5">
            <p className="text-xs text-cream/30 font-mono">Current: {theme === 'dark' ? '🌙 Dark Mode' : '☀️ Light Mode'}</p>
          </div>
        </Section>
      </div>

      {/* Data */}
      <div className="animate-fade-up opacity-0 animate-delay-300" style={{ animationFillMode: 'forwards' }}>
        <Section title="Data & Storage" icon={Database}>
          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 mb-5">
            {[
              { label: 'Transactions', value: financeTransactions.length, color: 'text-accent-gold' },
              { label: 'Tasks', value: tasks.length, color: 'text-accent-blue' },
              { label: 'Notes', value: notes.length, color: 'text-accent-green' },
            ].map(({ label, value, color }) => (
              <div key={label} className="bg-ink-muted rounded-xl p-3 text-center">
                <p className={clsx('font-display font-bold text-xl', color)}>{value}</p>
                <p className="text-xs text-cream/40">{label}</p>
              </div>
            ))}
          </div>

          {/* Export */}
          <button onClick={handleExport}
            className="w-full flex items-center gap-3 p-3 rounded-xl border border-white/5 hover:border-accent-gold/20 hover:bg-accent-gold/5 transition-all mb-3 text-left group">
            <div className="w-8 h-8 rounded-lg bg-accent-gold/10 flex items-center justify-center group-hover:bg-accent-gold/20 transition-colors">
              <Download size={14} className="text-accent-gold" />
            </div>
            <div>
              <p className="text-sm text-cream font-display font-medium">Export All Data</p>
              <p className="text-xs text-cream/30">Download your data as JSON backup</p>
            </div>
          </button>

          {/* Clear Data */}
          <div className="space-y-2">
            {[
              { key: 'finance', label: 'Clear Finance Data' },
              { key: 'tasks', label: 'Clear Tasks Data' },
              { key: 'notes', label: 'Clear Notes Data' },
              { key: 'all', label: 'Clear All Data', danger: true },
            ].map(({ key, label, danger }) => (
              <div key={key}>
                {confirmClear === key ? (
                  <div className="flex items-center gap-2 p-3 rounded-xl bg-accent-red/10 border border-accent-red/20">
                    <p className="text-sm text-accent-red flex-1">Are you sure?</p>
                    <button onClick={() => handleClearData(key)}
                      className="px-3 py-1.5 bg-accent-red text-white rounded-lg text-xs font-display font-semibold">
                      Yes, clear
                    </button>
                    <button onClick={() => setConfirmClear(null)}
                      className="px-3 py-1.5 text-cream/60 hover:text-cream rounded-lg text-xs transition-colors">
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button onClick={() => setConfirmClear(key)}
                    className={clsx(
                      'w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left',
                      danger
                        ? 'border-accent-red/10 hover:border-accent-red/30 hover:bg-accent-red/5'
                        : 'border-white/5 hover:border-white/10 hover:bg-white/3'
                    )}>
                    <Trash2 size={14} className={danger ? 'text-accent-red' : 'text-cream/30'} />
                    <span className={clsx('text-sm font-display', danger ? 'text-accent-red' : 'text-cream/60')}>{label}</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        </Section>
      </div>

      {/* Logout */}
      <div className="animate-fade-up opacity-0 animate-delay-400" style={{ animationFillMode: 'forwards' }}>
        <button onClick={logout}
          className="w-full flex items-center justify-center gap-2 p-3.5 rounded-xl border border-accent-red/10 text-accent-red hover:bg-accent-red/10 transition-all font-display font-semibold text-sm">
          <LogOut size={16} /> Sign Out
        </button>
      </div>
    </div>
  )
}
