import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const SAMPLE_NOTES = [
  { id: '1', title: 'Project Ideas', content: 'Build a productivity app with React + Zustand. Include finance tracking, task management, and notes. Add charts with Recharts.', category: 'Ideas', color: '#D4A853', pinned: true, createdAt: new Date(Date.now() - 86400000 * 1).toISOString(), updatedAt: new Date(Date.now() - 86400000 * 1).toISOString() },
  { id: '2', title: 'Meeting Notes — Q2 Planning', content: 'Discussed roadmap for Q2. Key priorities: redesign dashboard, improve performance, add export features. Next meeting: Friday 3pm.', category: 'Work', color: '#5A8FE0', pinned: false, createdAt: new Date(Date.now() - 86400000 * 2).toISOString(), updatedAt: new Date(Date.now() - 86400000 * 2).toISOString() },
  { id: '3', title: 'Books to Read', content: 'Atomic Habits — James Clear\nDeep Work — Cal Newport\nThe Pragmatic Programmer\nClean Architecture', category: 'Personal', color: '#4CAF78', pinned: true, createdAt: new Date(Date.now() - 86400000 * 4).toISOString(), updatedAt: new Date(Date.now() - 86400000 * 3).toISOString() },
  { id: '4', title: 'Workout Plan', content: 'Monday: Chest & Triceps\nTuesday: Back & Biceps\nWednesday: Rest\nThursday: Legs\nFriday: Shoulders\nWeekend: Cardio', category: 'Health', color: '#E05A5A', pinned: false, createdAt: new Date(Date.now() - 86400000 * 6).toISOString(), updatedAt: new Date(Date.now() - 86400000 * 5).toISOString() },
]

const CATEGORIES = ['All', 'Ideas', 'Work', 'Personal', 'Health', 'Study', 'Other']
const COLORS = ['#D4A853', '#5A8FE0', '#4CAF78', '#E05A5A', '#9B59B6', '#E07A5A', '#3498DB']

export const useNotesStore = create(
  persist(
    (set, get) => ({
      notes: SAMPLE_NOTES,
      activeCategory: 'All',
      searchQuery: '',
      categories: CATEGORIES,
      colors: COLORS,

      addNote: (note) => {
        const newNote = {
          ...note,
          id: Date.now().toString(),
          pinned: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
        set((state) => ({ notes: [newNote, ...state.notes] }))
      },

      updateNote: (id, updates) => {
        set((state) => ({
          notes: state.notes.map((n) =>
            n.id === id ? { ...n, ...updates, updatedAt: new Date().toISOString() } : n
          ),
        }))
      },

      deleteNote: (id) => {
        set((state) => ({ notes: state.notes.filter((n) => n.id !== id) }))
      },

      togglePin: (id) => {
        set((state) => ({
          notes: state.notes.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n)),
        }))
      },

      setActiveCategory: (activeCategory) => set({ activeCategory }),
      setSearchQuery: (searchQuery) => set({ searchQuery }),

      getFilteredNotes: () => {
        const { notes, activeCategory, searchQuery } = get()
        const filtered = notes
          .filter((n) => activeCategory === 'All' || n.category === activeCategory)
          .filter((n) =>
            searchQuery === '' ||
            n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            n.content.toLowerCase().includes(searchQuery.toLowerCase())
          )
        return [
          ...filtered.filter((n) => n.pinned),
          ...filtered.filter((n) => !n.pinned),
        ]
      },
    }),
    { name: 'prodify-notes' }
  )
)
