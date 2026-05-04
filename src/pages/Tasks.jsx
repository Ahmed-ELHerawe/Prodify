import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTaskStore } from '../stores/taskStore'
import { Plus, Trash2, CheckCircle2, Circle, Search, X, Flag } from 'lucide-react'
import clsx from 'clsx'

const PRIORITY_CONFIG = {
  high: { color: 'text-accent-red', bg: 'bg-accent-red/10 border-accent-red/20', dot: 'bg-accent-red', label: 'High' },
  medium: { color: 'text-accent-gold', bg: 'bg-accent-gold/10 border-accent-gold/20', dot: 'bg-accent-gold', label: 'Medium' },
  low: { color: 'text-accent-green', bg: 'bg-accent-green/10 border-accent-green/20', dot: 'bg-accent-green', label: 'Low' },
}

const STATUS_CONFIG = {
  todo: { label: 'To Do', color: 'text-cream/50' },
  'in-progress': { label: 'In Progress', color: 'text-accent-blue' },
  done: { label: 'Done', color: 'text-accent-green' },
}

function AddTaskModal({ onClose }) {
  const addTask = useTaskStore((s) => s.addTask)
  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const onSubmit = (data) => {
    addTask(data)
    reset()
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="card w-full max-w-md animate-fade-up">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display font-bold text-lg text-cream">New Task</h2>
          <button onClick={onClose} className="btn-ghost p-2"><X size={16} /></button>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="label">Title</label>
            <input className="input" placeholder="What needs to be done?" {...register('title', { required: 'Required' })} />
            {errors.title && <p className="text-accent-red text-xs mt-1">{errors.title.message}</p>}
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input resize-none h-20" placeholder="Add details..." {...register('description')} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Priority</label>
              <select className="input" {...register('priority', { required: true })}>
                <option value="high">🔴 High</option>
                <option value="medium" selected>🟡 Medium</option>
                <option value="low">🟢 Low</option>
              </select>
            </div>
            <div>
              <label className="label">Category</label>
              <input className="input" placeholder="e.g. Dev, Design" {...register('category')} defaultValue="General" />
            </div>
          </div>
          <div>
            <label className="label">Due Date</label>
            <input type="date" className="input" {...register('dueDate')} />
          </div>
          <button type="submit" className="btn-primary w-full">Add Task</button>
        </form>
      </div>
    </div>
  )
}

function TaskCard({ task }) {
  const toggleStatus = useTaskStore((s) => s.toggleStatus)
  const deleteTask = useTaskStore((s) => s.deleteTask)
  const updateTask = useTaskStore((s) => s.updateTask)
  const p = PRIORITY_CONFIG[task.priority]

  return (
    <div className={clsx(
      'card card-hover group animate-fade-up opacity-0 border-l-2 transition-all',
      task.status === 'done' ? 'opacity-60 border-l-accent-green/30' : 'border-l-transparent hover:border-l-accent-gold/30'
    )} style={{ animationFillMode: 'forwards' }}>
      <div className="flex items-start gap-3">
        {/* Check */}
        <button onClick={() => toggleStatus(task.id)} className="mt-0.5 flex-shrink-0 transition-transform hover:scale-110">
          {task.status === 'done'
            ? <CheckCircle2 size={18} className="text-accent-green" />
            : <Circle size={18} className="text-cream/20 hover:text-cream/60" />
          }
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <p className={clsx('text-sm font-display font-semibold', task.status === 'done' ? 'line-through text-cream/30' : 'text-cream')}>
            {task.title}
          </p>
          {task.description && (
            <p className="text-xs text-cream/40 mt-0.5 line-clamp-1">{task.description}</p>
          )}
          <div className="flex items-center gap-2 mt-2">
            <span className={clsx('badge border text-xs', p.bg, p.color)}>
              <span className={clsx('w-1 h-1 rounded-full', p.dot)} />
              {p.label}
            </span>
            {task.category && (
              <span className="badge bg-white/5 text-cream/40 text-xs">{task.category}</span>
            )}
            {task.dueDate && (
              <span className="text-xs text-cream/20 font-mono">
                {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <select
            value={task.status}
            onChange={(e) => updateTask(task.id, { status: e.target.value })}
            className="text-xs bg-ink-muted border border-white/10 rounded-lg px-2 py-1 text-cream/60 focus:outline-none"
          >
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="done">Done</option>
          </select>
          <button onClick={() => deleteTask(task.id)} className="p-1.5 text-cream/20 hover:text-accent-red transition-colors">
            <Trash2 size={13} />
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Tasks() {
  const [showModal, setShowModal] = useState(false)
  const getFilteredTasks = useTaskStore((s) => s.getFilteredTasks)
  const getStats = useTaskStore((s) => s.getStats)
  const filter = useTaskStore((s) => s.filter)
  const priorityFilter = useTaskStore((s) => s.priorityFilter)
  const searchQuery = useTaskStore((s) => s.searchQuery)
  const setFilter = useTaskStore((s) => s.setFilter)
  const setPriorityFilter = useTaskStore((s) => s.setPriorityFilter)
  const setSearchQuery = useTaskStore((s) => s.setSearchQuery)

  const tasks = getFilteredTasks()
  const stats = getStats()

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {showModal && <AddTaskModal onClose={() => setShowModal(false)} />}

      {/* Header */}
      <div className="flex items-center justify-between mb-8 animate-fade-up opacity-0" style={{ animationFillMode: 'forwards' }}>
        <div>
          <h1 className="section-title">Tasks</h1>
          <p className="text-cream/40 text-sm mt-0.5">{stats.done} of {stats.total} completed</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
          <Plus size={15} /> New Task
        </button>
      </div>

      {/* Progress */}
      <div className="card mb-6 animate-fade-up opacity-0 animate-delay-100" style={{ animationFillMode: 'forwards' }}>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-cream/40 font-mono">Progress</span>
          <span className="text-xs font-mono text-accent-gold">{stats.total > 0 ? Math.round((stats.done / stats.total) * 100) : 0}%</span>
        </div>
        <div className="h-1.5 bg-ink-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-accent-gold to-amber-400 rounded-full transition-all duration-500"
            style={{ width: `${stats.total > 0 ? (stats.done / stats.total) * 100 : 0}%` }}
          />
        </div>
        <div className="flex gap-4 mt-3">
          {[
            { label: 'To Do', value: stats.todo, color: 'text-cream/50' },
            { label: 'In Progress', value: stats.inProgress, color: 'text-accent-blue' },
            { label: 'Done', value: stats.done, color: 'text-accent-green' },
          ].map(({ label, value, color }) => (
            <div key={label} className="text-center">
              <p className={clsx('font-display font-bold text-lg', color)}>{value}</p>
              <p className="text-xs text-cream/30">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6 animate-fade-up opacity-0 animate-delay-200" style={{ animationFillMode: 'forwards' }}>
        {/* Search */}
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-cream/30" />
          <input
            className="input pl-9"
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Status Filter */}
        <div className="flex gap-1 bg-ink-soft border border-white/5 rounded-xl p-1">
          {['all', 'todo', 'in-progress', 'done'].map((s) => (
            <button key={s} onClick={() => setFilter(s)}
              className={clsx('px-3 py-1.5 rounded-lg text-xs font-display capitalize transition-all whitespace-nowrap',
                filter === s ? 'bg-accent-gold/15 text-accent-gold' : 'text-cream/40 hover:text-cream'
              )}>
              {s === 'all' ? 'All' : STATUS_CONFIG[s]?.label || s}
            </button>
          ))}
        </div>

        {/* Priority Filter */}
        <div className="flex gap-1 bg-ink-soft border border-white/5 rounded-xl p-1">
          {['all', 'high', 'medium', 'low'].map((p) => (
            <button key={p} onClick={() => setPriorityFilter(p)}
              className={clsx('px-3 py-1.5 rounded-lg text-xs font-display capitalize transition-all',
                priorityFilter === p ? 'bg-white/10 text-cream' : 'text-cream/40 hover:text-cream'
              )}>
              {p === 'all' ? 'All' : p}
            </button>
          ))}
        </div>
      </div>

      {/* Task List */}
      <div className="space-y-2">
        {tasks.length === 0 && (
          <div className="card text-center py-12">
            <p className="text-cream/20 font-display text-lg mb-1">No tasks found</p>
            <p className="text-cream/10 text-sm">Try adjusting your filters or add a new task</p>
          </div>
        )}
        {tasks.map((task, i) => (
          <div key={task.id} style={{ animationDelay: `${i * 40}ms` }}>
            <TaskCard task={task} />
          </div>
        ))}
      </div>
    </div>
  )
}
