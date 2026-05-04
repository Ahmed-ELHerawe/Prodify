import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const SAMPLE_TASKS = [
  { id: '1', title: 'Design new dashboard layout', description: 'Create wireframes and mockups for the new dashboard', priority: 'high', status: 'in-progress', category: 'Design', dueDate: new Date(Date.now() + 86400000 * 2).toISOString(), createdAt: new Date().toISOString() },
  { id: '2', title: 'Review pull requests', description: 'Go through pending PRs and provide feedback', priority: 'medium', status: 'todo', category: 'Dev', dueDate: new Date(Date.now() + 86400000 * 1).toISOString(), createdAt: new Date().toISOString() },
  { id: '3', title: 'Team standup meeting', description: 'Daily sync with the team', priority: 'low', status: 'done', category: 'Meeting', dueDate: new Date().toISOString(), createdAt: new Date().toISOString() },
  { id: '4', title: 'Write unit tests', description: 'Add coverage for the payment module', priority: 'high', status: 'todo', category: 'Dev', dueDate: new Date(Date.now() + 86400000 * 4).toISOString(), createdAt: new Date().toISOString() },
  { id: '5', title: 'Update documentation', description: 'Sync docs with latest API changes', priority: 'medium', status: 'todo', category: 'Docs', dueDate: new Date(Date.now() + 86400000 * 6).toISOString(), createdAt: new Date().toISOString() },
]

export const useTaskStore = create(
  persist(
    (set, get) => ({
      tasks: SAMPLE_TASKS,
      filter: 'all',
      priorityFilter: 'all',
      searchQuery: '',

      addTask: (task) => {
        const newTask = {
          ...task,
          id: Date.now().toString(),
          status: 'todo',
          createdAt: new Date().toISOString(),
        }
        set((state) => ({ tasks: [newTask, ...state.tasks] }))
      },

      updateTask: (id, updates) => {
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
        }))
      },

      deleteTask: (id) => {
        set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) }))
      },

      toggleStatus: (id) => {
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id
              ? { ...t, status: t.status === 'done' ? 'todo' : 'done' }
              : t
          ),
        }))
      },

      setFilter: (filter) => set({ filter }),
      setPriorityFilter: (priorityFilter) => set({ priorityFilter }),
      setSearchQuery: (searchQuery) => set({ searchQuery }),

      getFilteredTasks: () => {
        const { tasks, filter, priorityFilter, searchQuery } = get()
        return tasks
          .filter((t) => filter === 'all' || t.status === filter)
          .filter((t) => priorityFilter === 'all' || t.priority === priorityFilter)
          .filter((t) =>
            searchQuery === '' ||
            t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            t.description?.toLowerCase().includes(searchQuery.toLowerCase())
          )
      },

      getStats: () => {
        const tasks = get().tasks
        return {
          total: tasks.length,
          done: tasks.filter((t) => t.status === 'done').length,
          inProgress: tasks.filter((t) => t.status === 'in-progress').length,
          todo: tasks.filter((t) => t.status === 'todo').length,
        }
      },
    }),
    { name: 'prodify-tasks' }
  )
)
