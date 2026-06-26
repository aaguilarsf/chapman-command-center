'use client';

import { useState } from 'react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { ClassInfo } from '@/types';

function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2); }

const emptyForm = { name: '', code: '', professor: '', schedule: '', location: '', officeHours: '', email: '', notes: '' };
type FormState = typeof emptyForm;

export default function Classes() {
  const [classes, setClasses] = useLocalStorage<ClassInfo[]>('cc-classes', []);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [editId, setEditId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<FormState>(emptyForm);

  const addClass = () => {
    if (!form.name.trim()) return;
    setClasses(prev => [...prev, { id: uid(), ...form }]);
    setForm(emptyForm);
    setShowForm(false);
  };
  const startEdit = (c: ClassInfo) => {
    setEditId(c.id);
    setEditForm({ name: c.name, code: c.code, professor: c.professor, schedule: c.schedule, location: c.location, officeHours: c.officeHours, email: c.email, notes: c.notes });
  };
  const saveEdit = () => {
    if (!editForm.name.trim()) return;
    setClasses(prev => prev.map(c => c.id === editId ? { ...c, ...editForm } : c));
    setEditId(null);
  };
  const remove = (id: string) => setClasses(prev => prev.filter(c => c.id !== id));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">

      {/* ── Left panel ── */}
      <aside className="lg:col-span-4 xl:col-span-3">
        <p className="text-[11px] font-black tracking-[0.18em] uppercase" style={{ color: '#9B1B30' }}>
          04 — Classes
        </p>
        <h2 className="text-4xl sm:text-5xl font-black text-gray-900 mt-2 leading-none tracking-tight">
          Classes
        </h2>
        <p className="text-sm text-gray-500 mt-4 leading-relaxed">
          Fall 2026 course information — professors, schedules, locations, and office hours.
        </p>

        <div className="mt-8 grid grid-cols-2 gap-4">
          <div className="pl-3 border-l-2" style={{ borderColor: '#9B1B30' }}>
            <p className="text-4xl font-black text-gray-900 tabular-nums">{classes.length}</p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mt-1">Classes</p>
          </div>
          <div className="pl-3 border-l-2 border-gray-200">
            <p className="text-4xl font-black text-gray-900 tabular-nums">
              {classes.filter(c => c.professor).length}
            </p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mt-1">With Prof.</p>
          </div>
        </div>

        <button
          onClick={() => { setShowForm(s => !s); setEditId(null); }}
          className="mt-8 w-full py-3 text-xs font-black uppercase tracking-[0.15em] text-white transition-opacity hover:opacity-80 rounded-sm"
          style={{ backgroundColor: '#9B1B30' }}>
          {showForm ? '— Cancel' : '+ Add Class'}
        </button>
      </aside>

      {/* ── Right panel ── */}
      <section className="lg:col-span-8 xl:col-span-9 space-y-5">

        {showForm && (
          <ClassForm form={form} onChange={setForm} onSubmit={addClass}
            onCancel={() => { setShowForm(false); setForm(emptyForm); }}
            label="New Class" submitLabel="Add Class" />
        )}

        {editId && (
          <ClassForm form={editForm} onChange={setEditForm} onSubmit={saveEdit}
            onCancel={() => setEditId(null)}
            label="Edit Class" submitLabel="Save Changes" />
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {classes.filter(c => c.id !== editId).map(cls => (
            <ClassCard key={cls.id} cls={cls} onEdit={startEdit} onDelete={remove} />
          ))}
        </div>

        {classes.length === 0 && !showForm && (
          <div className="py-20 text-center">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-300">No classes added yet</p>
          </div>
        )}
      </section>
    </div>
  );
}

function ClassCard({ cls, onEdit, onDelete }: { cls: ClassInfo; onEdit: (c: ClassInfo) => void; onDelete: (id: string) => void }) {
  return (
    <div className="bg-white border border-[#E2DDD6] rounded p-4 group relative">
      <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button onClick={() => onEdit(cls)}
          className="text-[10px] font-black uppercase tracking-wider text-gray-400 hover:text-[#9B1B30] px-2 py-1 border border-[#E2DDD6] hover:border-[#9B1B30] rounded transition-colors bg-white">
          Edit
        </button>
        <button onClick={() => onDelete(cls.id)}
          className="text-gray-300 hover:text-red-400 transition-colors text-xl leading-none px-1 bg-white">×</button>
      </div>

      <div className="pr-16">
        <div className="w-8 h-8 rounded flex items-center justify-center text-white text-xs font-black mb-3"
          style={{ backgroundColor: '#9B1B30' }}>
          {cls.name.charAt(0).toUpperCase()}
        </div>
        <h3 className="font-black text-gray-900 text-sm leading-snug tracking-tight">{cls.name}</h3>
        {cls.code && <p className="text-[11px] font-black uppercase tracking-wider mt-0.5" style={{ color: '#9B1B30' }}>{cls.code}</p>}
      </div>

      <div className="mt-4 space-y-1.5 border-t border-[#F0EDE8] pt-3">
        {cls.professor && <InfoRow icon="👤" value={cls.professor} />}
        {cls.schedule && <InfoRow icon="🕐" value={cls.schedule} />}
        {cls.location && <InfoRow icon="📍" value={cls.location} />}
        {cls.officeHours && <InfoRow icon="🕗" value={cls.officeHours} />}
        {cls.email && (
          <div className="flex gap-2 items-start text-xs">
            <span className="text-gray-300 w-4 flex-shrink-0 mt-px">✉️</span>
            <a href={`mailto:${cls.email}`} className="font-medium hover:underline" style={{ color: '#9B1B30' }}>{cls.email}</a>
          </div>
        )}
        {cls.notes && <div className="mt-2 p-2 rounded text-xs text-gray-600 leading-relaxed" style={{ backgroundColor: '#F7F4EF' }}>{cls.notes}</div>}
      </div>
    </div>
  );
}

function InfoRow({ icon, value }: { icon: string; value: string }) {
  return (
    <div className="flex gap-2 items-start text-xs">
      <span className="text-gray-300 w-4 flex-shrink-0 mt-px">{icon}</span>
      <span className="text-gray-700">{value}</span>
    </div>
  );
}

function ClassForm({ form, onChange, onSubmit, onCancel, label, submitLabel }: {
  form: FormState; onChange: (f: FormState) => void;
  onSubmit: () => void; onCancel: () => void; label: string; submitLabel: string;
}) {
  return (
    <div className="bg-white border border-[#E2DDD6] rounded p-5 space-y-3">
      <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">{label}</p>
      <input autoFocus type="text" placeholder="Class name *" value={form.name}
        onChange={e => onChange({ ...form, name: e.target.value })} className="editorial-input" />
      <input type="text" placeholder="Course code  (e.g. COMM 201)" value={form.code}
        onChange={e => onChange({ ...form, code: e.target.value })} className="editorial-input" />
      <div className="grid grid-cols-2 gap-3">
        <input type="text" placeholder="Professor" value={form.professor}
          onChange={e => onChange({ ...form, professor: e.target.value })} className="editorial-input" />
        <input type="text" placeholder="Schedule  (e.g. MWF 10–11am)" value={form.schedule}
          onChange={e => onChange({ ...form, schedule: e.target.value })} className="editorial-input" />
        <input type="text" placeholder="Room / Location" value={form.location}
          onChange={e => onChange({ ...form, location: e.target.value })} className="editorial-input" />
        <input type="text" placeholder="Office hours" value={form.officeHours}
          onChange={e => onChange({ ...form, officeHours: e.target.value })} className="editorial-input" />
      </div>
      <input type="email" placeholder="Professor email" value={form.email}
        onChange={e => onChange({ ...form, email: e.target.value })} className="editorial-input" />
      <textarea placeholder="Notes" value={form.notes}
        onChange={e => onChange({ ...form, notes: e.target.value })}
        rows={2} className="editorial-input resize-none" />
      <div className="flex gap-2 pt-1">
        <button onClick={onSubmit} className="flex-1 py-2.5 text-xs font-black uppercase tracking-widest text-white rounded-sm hover:opacity-80"
          style={{ backgroundColor: '#9B1B30' }}>{submitLabel}</button>
        <button onClick={onCancel} className="px-4 py-2.5 border border-[#E2DDD6] text-xs text-gray-500 rounded-sm hover:bg-gray-50">Cancel</button>
      </div>
    </div>
  );
}
