'use client';

import { useState } from 'react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { Project, Milestone } from '@/types';

function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2); }
function todayStr() { return new Date().toISOString().split('T')[0]; }

function daysUntil(dateStr: string): { label: string; urgent: boolean } {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const due = new Date(dateStr + 'T00:00:00');
  const diff = Math.ceil((due.getTime() - today.getTime()) / 86400000);
  if (diff < 0) return { label: `${Math.abs(diff)}d overdue`, urgent: true };
  if (diff === 0) return { label: 'Due today', urgent: true };
  if (diff === 1) return { label: 'Due tomorrow', urgent: true };
  if (diff <= 7) return { label: `${diff}d left`, urgent: true };
  return { label: `${diff}d left`, urgent: false };
}

const STATUS_CFG: Record<Project['status'], { label: string; dot: string }> = {
  'not-started': { label: 'Not Started', dot: 'bg-gray-300' },
  'in-progress': { label: 'In Progress', dot: 'bg-blue-400' },
  'review':      { label: 'Review',      dot: 'bg-amber-400' },
  'completed':   { label: 'Completed',   dot: 'bg-green-500' },
};

const emptyForm = { title: '', course: '', description: '', dueDate: '', status: 'not-started' as Project['status'] };

export default function Projects() {
  const [projects, setProjects] = useLocalStorage<Project[]>('cc-projects', []);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [milestoneInputs, setMilestoneInputs] = useState<Record<string, string>>({});

  const add = () => {
    if (!form.title.trim()) return;
    const p: Project = { id: uid(), ...form, milestones: [] };
    setProjects(prev => [...prev, p]);
    setForm(emptyForm);
    setShowForm(false);
    setExpandedId(p.id);
  };
  const updateStatus = (id: string, status: Project['status']) =>
    setProjects(prev => prev.map(p => p.id === id ? { ...p, status } : p));
  const removeProject = (id: string) => setProjects(prev => prev.filter(p => p.id !== id));

  const addMilestone = (pid: string) => {
    const text = milestoneInputs[pid]?.trim();
    if (!text) return;
    const m: Milestone = { id: uid(), title: text, completed: false };
    setProjects(prev => prev.map(p => p.id === pid ? { ...p, milestones: [...p.milestones, m] } : p));
    setMilestoneInputs(prev => ({ ...prev, [pid]: '' }));
  };
  const toggleMs = (pid: string, mid: string) =>
    setProjects(prev => prev.map(p => p.id === pid
      ? { ...p, milestones: p.milestones.map(m => m.id === mid ? { ...m, completed: !m.completed } : m) } : p));
  const removeMs = (pid: string, mid: string) =>
    setProjects(prev => prev.map(p => p.id === pid ? { ...p, milestones: p.milestones.filter(m => m.id !== mid) } : p));

  const active = projects.filter(p => p.status !== 'completed');
  const done = projects.filter(p => p.status === 'completed');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">

      {/* ── Left panel ── */}
      <aside className="lg:col-span-4 xl:col-span-3">
        <p className="text-[11px] font-black tracking-[0.18em] uppercase" style={{ color: '#9B1B30' }}>
          03 — Projects
        </p>
        <h2 className="text-4xl sm:text-5xl font-black text-gray-900 mt-2 leading-none tracking-tight">
          Projects
        </h2>
        <p className="text-sm text-gray-500 mt-4 leading-relaxed">
          Long-form work broken into milestones. Track status and progress.
        </p>

        <div className="mt-8 grid grid-cols-2 gap-4">
          <div className="pl-3 border-l-2" style={{ borderColor: '#9B1B30' }}>
            <p className="text-4xl font-black text-gray-900 tabular-nums">{active.length}</p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mt-1">Active</p>
          </div>
          <div className="pl-3 border-l-2 border-gray-200">
            <p className="text-4xl font-black text-gray-900 tabular-nums">{done.length}</p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mt-1">Completed</p>
          </div>
        </div>

        <button
          onClick={() => setShowForm(s => !s)}
          className="mt-8 w-full py-3 text-xs font-black uppercase tracking-[0.15em] text-white transition-opacity hover:opacity-80 rounded-sm"
          style={{ backgroundColor: '#9B1B30' }}>
          {showForm ? '— Cancel' : '+ Add Project'}
        </button>
      </aside>

      {/* ── Right panel ── */}
      <section className="lg:col-span-8 xl:col-span-9 space-y-7">

        {showForm && (
          <div className="bg-white border border-[#E2DDD6] rounded p-5 space-y-3">
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">New Project</p>
            <input autoFocus type="text" placeholder="Project title *" value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })} className="editorial-input" />
            <div className="grid grid-cols-2 gap-3">
              <input type="text" placeholder="Course" value={form.course}
                onChange={e => setForm({ ...form, course: e.target.value })} className="editorial-input" />
              <input type="date" value={form.dueDate}
                onChange={e => setForm({ ...form, dueDate: e.target.value })} className="editorial-input" />
            </div>
            <textarea placeholder="Description (optional)" value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              rows={2} className="editorial-input resize-none" />
            <button onClick={add} className="w-full py-2.5 text-xs font-black uppercase tracking-widest text-white rounded-sm hover:opacity-80"
              style={{ backgroundColor: '#9B1B30' }}>Add Project</button>
          </div>
        )}

        {active.length > 0 && (
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gray-400 mb-3">Active</p>
            <div className="space-y-3">
              {active.map(p => (
                <ProjectCard key={p.id} project={p}
                  expanded={expandedId === p.id}
                  onExpand={() => setExpandedId(expandedId === p.id ? null : p.id)}
                  onUpdateStatus={updateStatus} onDelete={removeProject}
                  onAddMs={addMilestone} onToggleMs={toggleMs} onRemoveMs={removeMs}
                  msInput={milestoneInputs[p.id] || ''}
                  onMsInputChange={v => setMilestoneInputs(prev => ({ ...prev, [p.id]: v }))} />
              ))}
            </div>
          </div>
        )}

        {done.length > 0 && (
          <div className="opacity-60">
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gray-400 mb-3">Completed</p>
            <div className="space-y-3">
              {done.map(p => (
                <ProjectCard key={p.id} project={p}
                  expanded={expandedId === p.id}
                  onExpand={() => setExpandedId(expandedId === p.id ? null : p.id)}
                  onUpdateStatus={updateStatus} onDelete={removeProject}
                  onAddMs={addMilestone} onToggleMs={toggleMs} onRemoveMs={removeMs}
                  msInput={milestoneInputs[p.id] || ''}
                  onMsInputChange={v => setMilestoneInputs(prev => ({ ...prev, [p.id]: v }))} />
              ))}
            </div>
          </div>
        )}

        {projects.length === 0 && !showForm && (
          <div className="py-20 text-center">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-300">No projects yet</p>
          </div>
        )}
      </section>
    </div>
  );
}

function ProjectCard({ project, expanded, onExpand, onUpdateStatus, onDelete,
  onAddMs, onToggleMs, onRemoveMs, msInput, onMsInputChange }: {
  project: Project; expanded: boolean; onExpand: () => void;
  onUpdateStatus: (id: string, s: Project['status']) => void; onDelete: (id: string) => void;
  onAddMs: (pid: string) => void; onToggleMs: (pid: string, mid: string) => void;
  onRemoveMs: (pid: string, mid: string) => void; msInput: string; onMsInputChange: (v: string) => void;
}) {
  const { dot, label } = STATUS_CFG[project.status];
  const total = project.milestones.length;
  const done = project.milestones.filter(m => m.completed).length;
  const pct = total > 0 ? (done / total) * 100 : 0;
  const due = project.dueDate ? daysUntil(project.dueDate) : null;

  return (
    <div className="bg-white border border-[#E2DDD6] rounded overflow-hidden">
      <div className="px-4 py-4">
        <div className="flex items-start gap-3">
          <div className="flex-1 min-w-0 cursor-pointer" onClick={onExpand}>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-bold text-gray-900">{project.title}</h3>
              {project.course && <span className="text-xs text-gray-400 font-medium">{project.course}</span>}
            </div>
            {project.description && <p className="text-xs text-gray-500 mt-0.5">{project.description}</p>}
            {due && <p className={`text-xs mt-1 font-semibold ${due.urgent ? 'text-red-500' : 'text-gray-400'}`}>{due.label}</p>}
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <div className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${dot}`} />
              <select value={project.status}
                onChange={e => onUpdateStatus(project.id, e.target.value as Project['status'])}
                onClick={e => e.stopPropagation()}
                className="text-xs font-semibold text-gray-600 bg-transparent border-0 cursor-pointer focus:outline-none appearance-none pr-0">
                {Object.entries(STATUS_CFG).map(([v, { label: l }]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <button onClick={() => onDelete(project.id)} className="text-gray-300 hover:text-red-400 transition-colors text-xl leading-none">×</button>
          </div>
        </div>

        {total > 0 && (
          <div className="mt-3">
            <div className="flex justify-between text-[10px] text-gray-400 mb-1">
              <span>{done}/{total} milestones</span>
              <span>{Math.round(pct)}%</span>
            </div>
            <div className="h-px bg-gray-100 overflow-hidden">
              <div className="h-full transition-all duration-500" style={{ width: `${pct}%`, backgroundColor: '#9B1B30' }} />
            </div>
          </div>
        )}

        <button onClick={onExpand} className="mt-2 text-[10px] font-bold text-gray-400 hover:text-gray-600 uppercase tracking-wider transition-colors">
          {expanded ? '▲ Hide' : `▼ ${total > 0 ? `${total} milestones` : 'Add milestones'}`}
        </button>
      </div>

      {expanded && (
        <div className="border-t border-[#F0EDE8] px-4 pb-4 pt-3 space-y-2" style={{ backgroundColor: '#FDFCFB' }}>
          {project.milestones.map(m => (
            <div key={m.id} className="flex items-center gap-2.5 group">
              <button onClick={() => onToggleMs(project.id, m.id)}
                className={`w-3.5 h-3.5 rounded border-2 flex-shrink-0 flex items-center justify-center transition-all ${m.completed ? 'border-[#9B1B30]' : 'border-gray-300 hover:border-[#9B1B30]'}`}
                style={m.completed ? { backgroundColor: '#9B1B30' } : {}}>
                {m.completed && <span className="text-white text-[8px] font-black">✓</span>}
              </button>
              <span className={`text-sm flex-1 ${m.completed ? 'line-through text-gray-400' : 'text-gray-700'}`}>{m.title}</span>
              <button onClick={() => onRemoveMs(project.id, m.id)}
                className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 transition-all text-base leading-none">×</button>
            </div>
          ))}
          <div className="flex gap-2 mt-3">
            <input type="text" placeholder="Add a milestone…" value={msInput}
              onChange={e => onMsInputChange(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && onAddMs(project.id)}
              className="editorial-input flex-1" />
            <button onClick={() => onAddMs(project.id)}
              className="px-4 py-2 text-xs font-black uppercase tracking-wider text-white rounded-sm hover:opacity-80"
              style={{ backgroundColor: '#9B1B30' }}>Add</button>
          </div>
        </div>
      )}
    </div>
  );
}
