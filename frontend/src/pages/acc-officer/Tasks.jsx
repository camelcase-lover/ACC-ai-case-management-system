// src/pages/acc-officer/Tasks.jsx
// Officer task list with completion tracking.
// Plain JavaScript (no TypeScript).

import { useState } from 'react'
import { Link } from 'react-router-dom'

export default function Tasks({ initialTasks = [], onToggle }) {
  const [tasks, setTasks] = useState([...initialTasks])

  const handleToggle = (id) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)))
    if (onToggle) onToggle(id)
  }

  return (
    <div className="flex flex-col gap-lg">
      <div className="flex flex-wrap items-center justify-between gap-md">
        <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-background">Officer Tasks</h1>
        <Link to="/officer/tasks/model-query" className="h-9 inline-flex items-center rounded-sm bg-surface px-md font-body text-body-md text-on-surface underline underline-offset-4">AI evaluation checks</Link>
      </div>
      <div className="flex flex-col gap-sm">
      {tasks.map((task) => (
        <div key={task.id} className="flex items-center gap-sm">
          <input
            type="checkbox"
            checked={task.completed}
            onChange={() => handleToggle(task.id)}
            className="rounded-sm text-primary focus:ring-primary"
          />
          <span
            className={`font-body text-body-md ${task.completed ? 'text-on-surface/60' : 'text-on-surface'}`}
          >
            {task.title}
          </span>
          {task.dueDate && (
            <span className="font-mono text-mono-sm text-on-surface/70 ml-auto">
              {task.dueDate}
            </span>
          )}
        </div>
      ))}
      {tasks.length === 0 && (
        <div className="bg-surface rounded-sm p-lg">
          <p className="font-body text-body-md text-on-surface">No tasks assigned.</p>
        </div>
      )}
      </div>
    </div>
  )
}
