'use client';

import { useState } from 'react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { Task } from '@/types';

function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2); }
function todayStr() { return new Date().toISOString().split('T')[0]; }

function getWeekDates(): string[] {
  const today = new Date();
  const dow = today.getDay();
  const monday = new Date(today);
  monday.setDate(today.getDate() - (dow === 0 ? 6 : dow - 1));
  monday.setHours(0, 0, 0, 0);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d.toISOString().split('T')[0];
  });
}

function dayLabel(dateStr: string): string {
  const today = todayStr();
  const tom = new Date(); tom.setDate(tom.getDate() + 1);
  const tomStr = tom.toISOString().split('T')[0];
  if (dateStr === today) return 'Today';
  if (dateStr === tomStr) return 'Tomorrow';
  return new Date(dateStr + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
}

const PRIORITY_DOT: Record<Task['priority'], string> = {
  high: 'bg-red-500', medium: 'bg-amber-400', low: 'bg-green-500',
};
const TYPE_ICONS: Record<Task['type'], string> = {
  assignment: '📝', exam: '📚', quiz: '✏️', project: '🎯', other: '📌',
};

const emptyForm = { title: '', course: '', dueDate: todayStr(), priority: 'medium' as Task['priority'], type: 'assignment' as Task['type'] };

export default function DueThisWeek() {
  const [tasks, setTasks] = useLocalStorage<Task[]>('cc-tasks', []);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const today = todayStr();
  const weekDates = getWeekDates();
  const overdue = tasks.filter(t => !t.completed && t.dueDate < today);
  const weekTasks = tasks.filter(t => weekDates.includes(t.dueDate));
  const completed = tasks.filter(t => t.completed).length;
  const remaining = tasks.length - completed;

  const weekRange = [weekDates[0], weekDates[6]].map(d =>
    new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  ).join(' – ');

  const add = () => {
    if (!form.title.trim()) return;
    setTasks(prev => [...prev, { id: uid(), ...form, completed: false }]);
    setForm({ ...emptyForm, dueDate: today });
    setShowForm(false);
  };
  const toggle = (id: string) => setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  const remove = (id: string) => setTasks(prev => prev.filter(t => t.id !== id));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">

      {/* ── Left panel ── */}
      <aside className="lg:col-span-4 xl:col-span-3">
        <p className="text-[11px] font-black tracking-[0.18em] uppercase" style={{ color: '#9B1B30' }}>
          01 — Deadlines
        </p>
        <h2 className="text-4xl sm:text-5xl font-black text-gray-900 mt-2 leading-none tracking-tight">
          Due This<br />Week
        </h2>
        <p className="text-sm text-gray-500 mt-4 leading-relaxed">
          {weekRange}. All assignments, exams, and tasks for the week ahead.
        </p>

        <div className="mt-8 grid grid-cols-2 gap-4">
          <div className="pl-3 border-l-2" style={{ borderColor: '#9B1B30' }}>
            <p className="text-4xl font-black text-gray-900 tabular-nums">{remaining}</p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mt-1">Remaining</p>
          </div>
          <div className="pl-3 border-l-2 border-gray-200">
            <p className="text-4xl font-black text-gray-900 tabular-nums">{completed}</p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mt-1">Done</p>
          </div>
        </div>

        {tasks.length > 0 && (
          <div className="mt-6">
            <div className="h-px bg-gray-200 overflow-hidden">
              <div className="h-full transition-all duration-500" style={{ width: `${(completed / tasks.length) * 100}%`, backgroundColor: '#9B1B30' }} />
            </div>
            <p className="text-[10px] text-gray-400 mt-1.5 font-medium">{Math.round((completed / tasks.length) * 100)}% complete</p>
          </div>
        )}

        <button
          onClick={() => setShowForm(s => !s)}
          className="mt-8 w-full py-3 text-xs font-black uppercase tracking-[0.15em] text-white transition-opacity hover:opacity-80 rounded-sm"
          style={{ backgroundColor: '#9B1B30' }}
        >
          {showForm ? '— Cancel' : '+ Add Task'}
        </button>
      </aside>

      {/* ── Right panel ── */}
      <section className="lg:col-span-8 xl:col-span-9 space-y-7">

        {/* Add form */}
        {showForm && (
          <div className="bg-white border border-[#E2DDD6] rounded p-5 space-y-3">
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">New Task</p>
            <input autoFocus type="text" placeholder="Task title *" value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              onKeyDown={e => e.key === 'Enter' && add()}
              className="editorial-input" />
            <div className="grid grid-cols-2 gap-3">
              <input type="text" placeholder="Course (e.g. COMM 101)" value={form.course}
                onChange={e => setForm({ ...form, course: e.target.value })}
                className="editorial-input" />
              <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value as Task['type'] })} className="editorial-input">
                <option value="assignment">Assignment</option>
                <option value="exam">Exam</option>
                <option value="quiz">Quiz</option>
                <option value="project">Project</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input type="date" value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} className="editorial-input" />
              <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value as Task['priority'] })} className="editorial-input">
                <option value="high">High Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="low">Low Priority</option>
              </select>
            </div>
            <button onClick={add} className="w-full py-2.5 text-xs font-black uppercase tracking-widest text-white rounded-sm hover:opacity-80" style={{ backgroundColor: '#9B1B30' }}>
              Add Task
            </button>
          </div>
        )}

        {/* Overdue */}
        {overdue.length > 0 && (
          <div>
            <div className="flex items-center gap-3 mb-3">
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-red-500">⚠ Overdue</p>
              <span className="text-[10px] font-black bg-red-100 text-red-500 px-1.5 py-0.5 rounded">{overdue.length}</span>
            </div>
            <div className="bg-white border border-red-100 rounded overflow-hidden divide-y divide-gray-50">
              {overdue.map(t => <TaskRow key={t.id} task={t} onToggle={toggle} onDelete={remove} />)}
            </div>
          </div>
        )}

        {/* Week by day */}
        {weekDates.map(dateStr => {
          const dayTasks = weekTasks.filter(t => t.dueDate === dateStr);
          if (!dayTasks.length) return null;
          const isToday = dateStr === today;
          return (
            <div key={dateStr}>
              <p className={`text-[10px] font-black uppercase tracking-[0.18em] mb-3 ${isToday ? '' : 'text-gray-400'}`}
                style={isToday ? { color: '#9B1B30' } : {}}>
                {isToday && '● '}{dayLabel(dateStr)}
              </p>
              <div className="bg-white border border-[#E2DDD6] rounded overflow-hidden divide-y divide-[#F0EDE8]">
                {dayTasks.map(t => <TaskRow key={t.id} task={t} onToggle={toggle} onDelete={remove} />)}
              </div>
            </div>
          );
        })}

        {tasks.length === 0 && !showForm && (
          <div className="py-20 text-center">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-300">No tasks yet</p>
          </div>
        )}
      </section>
    </div>
  );
}

function TaskRow({ task, onToggle, onDelete }: {
  task: Task; onToggle: (id: string) => void; onDelete: (id: string) => void;
}) {
  return (
    <div className={`flex items-center gap-3 px-4 py-3 group transition-opacity ${task.completed ? 'opacity-40' : ''}`}>
      <button
        onClick={() => onToggle(task.id)}
        className={`w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${
          task.completed ? 'border-[#9B1B30]' : 'border-gray-300 hover:border-[#9B1B30]'
        }`}
        style={task.completed ? { backgroundColor: '#9B1B30' } : {}}
      >
        {task.completed && <span className="text-white text-[9px] font-black">✓</span>}
      </button>

      <div className="flex-1 min-w-0 flex items-baseline gap-3 flex-wrap">
        <p className={`text-sm font-semibold ${task.completed ? 'line-through text-gray-400' : 'text-gray-900'}`}>
          {task.title}
        </p>
        {task.course && <span className="text-xs text-gray-400 font-medium">{task.course}</span>}
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        <span className={`inline-block w-1.5 h-1.5 rounded-full ${PRIORITY_DOT[task.priority]}`} />
        <span className="text-sm">{TYPE_ICONS[task.type]}</span>
        <button
          onClick={() => onDelete(task.id)}
          className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 transition-all text-xl leading-none"
        >
          ×
        </button>
      </div>
    </div>
  );
}
