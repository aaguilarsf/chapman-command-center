'use client';

import { useState } from 'react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { LifeItem } from '@/types';

function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2); }

const CATS = [
  { id: 'all',      label: 'All',      emoji: '✦'  },
  { id: 'health',   label: 'Health',   emoji: '🏃' },
  { id: 'social',   label: 'Social',   emoji: '👯' },
  { id: 'personal', label: 'Personal', emoji: '🌱' },
  { id: 'finance',  label: 'Finance',  emoji: '💰' },
  { id: 'other',    label: 'Other',    emoji: '📌' },
] as const;

type CatFilter = 'all' | LifeItem['category'];

const CAT_STYLE: Record<LifeItem['category'], string> = {
  health:   'text-emerald-700 bg-emerald-50',
  social:   'text-purple-700 bg-purple-50',
  personal: 'text-blue-700 bg-blue-50',
  finance:  'text-amber-700 bg-amber-50',
  other:    'text-gray-600 bg-gray-100',
};

const emptyForm = { title: '', category: 'personal' as LifeItem['category'], date: '', notes: '' };

export default function Life() {
  const [items, setItems] = useLocalStorage<LifeItem[]>('cc-life', []);
  const [filter, setFilter] = useState<CatFilter>('all');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [quickAdd, setQuickAdd] = useState('');

  const add = () => {
    if (!form.title.trim()) return;
    setItems(prev => [...prev, { id: uid(), ...form, completed: false }]);
    setForm(emptyForm);
    setShowForm(false);
  };
  const quickAddItem = () => {
    if (!quickAdd.trim()) return;
    setItems(prev => [...prev, { id: uid(), title: quickAdd.trim(), category: 'personal', date: '', notes: '', completed: false }]);
    setQuickAdd('');
  };
  const toggle = (id: string) => setItems(prev => prev.map(i => i.id === id ? { ...i, completed: !i.completed } : i));
  const remove = (id: string) => setItems(prev => prev.filter(i => i.id !== id));

  const filtered = filter === 'all' ? items : items.filter(i => i.category === filter);
  const pending = items.filter(i => !i.completed).length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">

      {/* ── Left panel ── */}
      <aside className="lg:col-span-4 xl:col-span-3">
        <p className="text-[11px] font-black tracking-[0.18em] uppercase" style={{ color: '#9B1B30' }}>
          05 — Life
        </p>
        <h2 className="text-4xl sm:text-5xl font-black text-gray-900 mt-2 leading-none tracking-tight">
          Life
        </h2>
        <p className="text-sm text-gray-500 mt-4 leading-relaxed">
          Personal wellness, social plans, finances, and everything else.
        </p>

        <div className="mt-8 grid grid-cols-2 gap-4">
          <div className="pl-3 border-l-2" style={{ borderColor: '#9B1B30' }}>
            <p className="text-4xl font-black text-gray-900 tabular-nums">{pending}</p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mt-1">Pending</p>
          </div>
          <div className="pl-3 border-l-2 border-gray-200">
            <p className="text-4xl font-black text-gray-900 tabular-nums">{items.length - pending}</p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mt-1">Done</p>
          </div>
        </div>

        {/* Category filter */}
        <div className="mt-8 flex flex-wrap gap-1.5">
          {CATS.map(cat => (
            <button key={cat.id} onClick={() => setFilter(cat.id as CatFilter)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded text-[10px] font-black uppercase tracking-wider transition-colors ${
                filter === cat.id ? 'text-white' : 'bg-white border border-[#E2DDD6] text-gray-400 hover:text-gray-700'
              }`}
              style={filter === cat.id ? { backgroundColor: '#9B1B30' } : {}}>
              <span>{cat.emoji}</span>
              <span className="hidden sm:inline">{cat.label}</span>
            </button>
          ))}
        </div>

        <button
          onClick={() => setShowForm(s => !s)}
          className="mt-6 w-full py-3 text-xs font-black uppercase tracking-[0.15em] text-white transition-opacity hover:opacity-80 rounded-sm"
          style={{ backgroundColor: '#9B1B30' }}>
          {showForm ? '— Cancel' : '+ Add Item'}
        </button>
      </aside>

      {/* ── Right panel ── */}
      <section className="lg:col-span-8 xl:col-span-9 space-y-5">

        {/* Quick add */}
        <div className="flex gap-2">
          <input type="text" placeholder="Quick add a personal item…" value={quickAdd}
            onChange={e => setQuickAdd(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && quickAddItem()}
            className="editorial-input flex-1" />
          <button onClick={quickAddItem}
            className="px-5 py-2.5 text-xs font-black uppercase tracking-wider text-white rounded-sm hover:opacity-80"
            style={{ backgroundColor: '#9B1B30' }}>Add</button>
        </div>

        {showForm && (
          <div className="bg-white border border-[#E2DDD6] rounded p-5 space-y-3">
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">Add with Details</p>
            <input autoFocus type="text" placeholder="Title *" value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })} className="editorial-input" />
            <div className="grid grid-cols-2 gap-3">
              <select value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value as LifeItem['category'] })}
                className="editorial-input">
                <option value="health">🏃 Health</option>
                <option value="social">👯 Social</option>
                <option value="personal">🌱 Personal</option>
                <option value="finance">💰 Finance</option>
                <option value="other">📌 Other</option>
              </select>
              <input type="date" value={form.date}
                onChange={e => setForm({ ...form, date: e.target.value })} className="editorial-input" />
            </div>
            <textarea placeholder="Notes (optional)" value={form.notes}
              onChange={e => setForm({ ...form, notes: e.target.value })}
              rows={2} className="editorial-input resize-none" />
            <button onClick={add} className="w-full py-2.5 text-xs font-black uppercase tracking-widest text-white rounded-sm hover:opacity-80"
              style={{ backgroundColor: '#9B1B30' }}>Add Item</button>
          </div>
        )}

        {filtered.length > 0 && (
          <div className="bg-white border border-[#E2DDD6] rounded overflow-hidden divide-y divide-[#F0EDE8]">
            {filtered.map(item => {
              const cat = CATS.find(c => c.id === item.category);
              const dateLabel = item.date
                ? new Date(item.date + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                : null;
              return (
                <div key={item.id} className={`flex items-center gap-3 px-4 py-3 group transition-opacity ${item.completed ? 'opacity-40' : ''}`}>
                  <button onClick={() => toggle(item.id)}
                    className={`w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${item.completed ? 'border-[#9B1B30]' : 'border-gray-300 hover:border-[#9B1B30]'}`}
                    style={item.completed ? { backgroundColor: '#9B1B30' } : {}}>
                    {item.completed && <span className="text-white text-[9px] font-black">✓</span>}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-semibold ${item.completed ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                      {item.title}
                    </p>
                    <div className="flex flex-wrap gap-2 mt-0.5 items-center">
                      {cat && cat.id !== 'all' && (
                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-black uppercase tracking-wider ${CAT_STYLE[item.category]}`}>
                          {cat.emoji} {cat.label}
                        </span>
                      )}
                      {dateLabel && <span className="text-xs text-gray-400">{dateLabel}</span>}
                      {item.notes && <span className="text-xs text-gray-400 italic truncate max-w-[200px]">{item.notes}</span>}
                    </div>
                  </div>
                  <button onClick={() => remove(item.id)}
                    className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 transition-all text-xl leading-none flex-shrink-0">×</button>
                </div>
              );
            })}
          </div>
        )}

        {items.length === 0 && (
          <div className="py-20 text-center">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-300">Life is clear</p>
          </div>
        )}
        {filtered.length === 0 && items.length > 0 && (
          <div className="py-12 text-center">
            <p className="text-xs text-gray-300">Nothing in this category</p>
          </div>
        )}
      </section>
    </div>
  );
}
