# 🚀 Prodify — All-in-One Productivity App

A modern productivity application built with React, Vite, Tailwind CSS, Zustand, React Hook Form, and React Router DOM.

## ✨ Features

- 📊 **Dashboard** — Overview of all modules with charts
- 💰 **Finance** — Track income & expenses with charts by category & month
- ✅ **Tasks** — Task manager with priorities, filters, and status tracking
- 📝 **Notes** — Notes with categories, pin, search, and color coding

## 🛠️ Tech Stack

| Library | Purpose |
|---|---|
| React 18 + Vite | Core framework & build tool |
| Tailwind CSS | Styling |
| Zustand + persist | Global state management with localStorage |
| React Hook Form | Form validation |
| React Router DOM v6 | Client-side routing |
| Recharts | Charts & data visualization |
| Lucide React | Icons |
| date-fns | Date utilities |

## 📁 Project Structure

```
src/
├── stores/
│   ├── financeStore.js   # Zustand store for finance
│   ├── taskStore.js      # Zustand store for tasks
│   └── notesStore.js     # Zustand store for notes
├── pages/
│   ├── Dashboard.jsx     # Overview page
│   ├── Finance.jsx       # Finance tracker
│   ├── Tasks.jsx         # Task manager
│   └── Notes.jsx         # Notes manager
├── components/
│   └── Layout.jsx        # Sidebar + layout wrapper
├── App.jsx               # Router setup
├── main.jsx              # Entry point
└── index.css             # Global styles + Tailwind
```

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build
```

## 💡 Notes

- All data is persisted in **localStorage** via Zustand's `persist` middleware
- Each store has its own key: `prodify-finance`, `prodify-tasks`, `prodify-notes`
- Sample data is pre-loaded on first run
