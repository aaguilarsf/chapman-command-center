'use client';

import { useState } from 'react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { Reading } from '@/types';

function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2); }
function todayStr() { return new Date().toISOString().split('T')[0]; }

type Filter = 'all' | 'unread' | 'read';

const emptyForm = { title: '', course: '', pages: '', dueDate: todayStr(), notes: '' };

export default function ReadingsPrep() {
  const [readings, setReadings] = useLocalStorage<Reading[]>('cc-readings', []);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('all');

  const add = () => {
    if (!form.title.trim()) return;
    setReadings(prev => [...prev, { id: uid(), ...form, completed: false }]);
    setForm({ ...emptyForm, dueDate: todayStr() });
    setShowForm(false);
  };
  const toggle = (id: string) => setReadings(prev => prev.map(r => r.id === id ? { ...r, completed: !r.completed } : r));
  const remove = (id: string) => setReadings(prev => prev.filter(r => r.id !== id));
  const updateNotes = (id: string, notes: string) => setReadings(prev => prev.map(r => r.id === id ? { ...r, notes } : r));

  const filtered = readings.filter(r => filter === 'all' ? true : filter === 'read' ? r.completed : !r.completed);
  const courses = [...new Set(filtered.map(r => r.course?.trim() || 'Uncategorized'))];
  const unreadCount = readings.filter(r => !r.completed).length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">

      {/* ── Left panel ── */}
      <aside className="lg:col-span-4 xl:col-span-3">
        <p className="text-[11px] font-black tracking-[0.18em] uppercase" style={{ color: '#9B1B30' }}>
          02 — Readings &amp; Prep
        </p>
        <h2 className="text-4xl sm:text-5xl font-black text-gray-900 mt-2 leading-none tracking-tight">
          Readings<br />&amp; Prep
        </h2>
        <p className="text-sm text-gray-500 mt-4 leading-relaxed">
          Chapters, articles, and course materials to work through.
        </p>

        <div className="mt-8 grid grid-cols-2 gap-4">
          <div className="pl-3 border-l-2" style={{ borderColor: '#9B1B30' }}>
            <p className="text-4xl font-black text-gray-900 tabular-nums">{unreadCount}</p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mt-1">To Read</p>
          </div>
          <div className="pl-3 border-l-2 border-gray-200">
            <p className="text-4xl font-black text-gray-900 tabular-nums">{readings.length - unreadCount}</p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mt-1">Done</p>
          </div>
        </div>

        {/* Filter */}
        <div className="mt-8 flex gap-1.5">
          {(['all', 'unread', 'read'] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded text-[10px] font-black uppercase tracking-wider transition-colors ${
                filter === f ? 'text-white' : 'bg-white border border-[#E2DDD6] text-gray-400 hover:text-gray-700'
              }`}
              style={filter === f ? { backgroundColor: '#9B1B30' } : {}}>
              {f}
            </button>
          ))}
        </div>

        <button
          onClick={() => setShowForm(s => !s)}
          className="mt-6 w-full py-3 text-xs font-black uppercase tracking-[0.15em] text-white transition-opacity hover:opacity-80 rounded-sm"
          style={{ backgroundColor: '#9B1B30' }}>
          {showForm ? '— Cancel' : '+ Add Reading'}
        </button>
      </aside>

      {/* ── Right panel ── */}
      <section className="lg:col-span-8 xl:col-span-9 space-y-7">

        {showForm && (
          <div className="bg-white border border-[#E2DDD6] rounded p-5 space-y-3">
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">New Reading</p>
            <input autoFocus type="text" placeholder="Title / Chapter / Article *" value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              onKeyDown={e => e.key === 'Enter' && add()} className="editorial-input" />
            <div className="grid grid-cols-2 gap-3">
              <input type="text" placeholder="Course" value={form.course}
                onChange={e => setForm({ ...form, course: e.target.value })} className="editorial-input" />
              <input type="text" placeholder="Pages (e.g. 45–67)" value={form.pages}
                onChange={e => setForm({ ...form, pages: e.target.value })} className="editorial-input" />
            </div>
            <input type="date" value={form.dueDate}
              onChange={e => setForm({ ...form, dueDate: e.target.value })} className="editorial-input" />
            <textarea placeholder="Notes (optional)" value={form.notes}
              onChange={e => setForm({ ...form, notes: e.target.value })}
              rows={2} className="editorial-input resize-none" />
            <button onClick={add} className="w-full py-2.5 text-xs font-black uppercase tracking-widest text-white rounded-sm hover:opacity-80"
              style={{ backgroundColor: '#9B1B30' }}>
              Add Reading
            </button>
          </div>
        )}

        {courses.map(course => {
          const cr = filtered.filter(r => (r.course?.trim() || 'Uncategorized') === course);
          if (!cr.length) return null;
          return (
            <div key={course}>
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gray-400 mb-3">{course}</p>
              <div className="bg-white border border-[#E2DDD6] rounded overflow-hidden divide-y divide-[#F0EDE8]">
                {cr.map(r => (
                  <ReadingRow key={r.id} reading={r}
                    expanded={expandedId === r.id}
                    onExpand={() => setExpandedId(expandedId === r.id ? null : r.id)}
                    onToggle={toggle} onDelete={remove} onUpdateNotes={updateNotes} />
                ))}
              </div>
            </div>
          );
        })}

        {readings.length === 0 && !showForm && (
          <div className="py-20 text-center">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-300">No readings yet</p>
          </div>
        )}
        {filtered.length === 0 && readings.length > 0 && (
          <div className="py-12 text-center">
            <p className="text-xs text-gray-300">Nothing for this filter</p>
          </div>
        )}
      </section>
    </div>
  );
}

function ReadingRow({ reading, expanded, onExpand, onToggle, onDelete, onUpdateNotes }: {
  reading: Reading; expanded: boolean;
  onExpand: () => void; onToggle: (id: string) => void;
  onDelete: (id: string) => void; onUpdateNotes: (id: string, v: string) => void;
}) {
  const [editingNotes, setEditingNotes] = useState(false);
  const [notesVal, setNotesVal] = useState(reading.notes);

  const dueLabel = reading.dueDate
    ? new Date(reading.dueDate + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    : null;

  return (
    <div>
      <div className={`flex items-center gap-3 px-4 py-3 group transition-opacity ${reading.completed ? 'opacity-40' : ''}`}>
        <button onClick={() => onToggle(reading.id)}
          className={`w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${reading.completed ? 'border-[#9B1B30]' : 'border-gray-300 hover:border-[#9B1B30]'}`}
          style={reading.completed ? { backgroundColor: '#9B1B30' } : {}}>
          {reading.completed && <span className="text-white text-[9px] font-black">✓</span>}
        </button>

        <div className="flex-1 min-w-0 cursor-pointer" onClick={onExpand}>
          <p className={`text-sm font-semibold ${reading.completed ? 'line-through text-gray-400' : 'text-gray-900'}`}>
            {reading.title}
          </p>
          <div className="flex gap-3 mt-0.5">
            {reading.pages && <span className="text-xs text-gray-400">pp. {reading.pages}</span>}
            {dueLabel && <span className="text-xs text-gray-400">Due {dueLabel}</span>}
            {reading.notes && <span className="text-xs font-semibold" style={{ color: '#9B1B30' }}>+ notes</span>}
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <button onClick={onExpand} className="text-gray-300 hover:text-gray-500 text-xs">{expanded ? '▲' : '▼'}</button>
          <button onClick={() => onDelete(reading.id)} className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 transition-all text-xl leading-none">×</button>
        </div>
      </div>

      {expanded && (
        <div className="px-4 pb-4 pt-2 border-t border-[#F0EDE8]" style={{ backgroundColor: '#FDFCFB' }}>
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Notes</p>
          {editingNotes ? (
            <div className="space-y-2">
              <textarea autoFocus value={notesVal} onChange={e => setNotesVal(e.target.value)} rows={3}
                className="editorial-input resize-none" placeholder="Your notes…" />
              <div className="flex gap-2">
                <button onClick={() => { onUpdateNotes(reading.id, notesVal); setEditingNotes(false); }}
                  className="text-xs px-3 py-1.5 text-white font-black uppercase tracking-wider rounded-sm"
                  style={{ backgroundColor: '#9B1B30' }}>Save</button>
                <button onClick={() => { setNotesVal(reading.notes); setEditingNotes(false); }}
                  className="text-xs px-3 py-1.5 border border-[#E2DDD6] text-gray-500 rounded-sm">Cancel</button>
              </div>
            </div>
          ) : (
            <div onClick={() => { setNotesVal(reading.notes); setEditingNotes(true); }}
              className="min-h-8 text-sm text-gray-600 cursor-pointer hover:text-gray-900 transition-colors">
              {reading.notes || <span className="text-gray-300 italic text-xs">Click to add notes…</span>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
