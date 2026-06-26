'use client';

import { useState } from 'react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { Question } from '@/types';

function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2); }

type Filter = 'all' | 'unanswered' | 'answered';

const emptyForm = { question: '', course: '' };

export default function Questions() {
  const [questions, setQuestions] = useLocalStorage<Question[]>('cc-questions', []);
  const [filter, setFilter] = useState<Filter>('all');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editingAnswerId, setEditingAnswerId] = useState<string | null>(null);
  const [answerText, setAnswerText] = useState('');

  const add = () => {
    if (!form.question.trim()) return;
    const q: Question = {
      id: uid(), question: form.question.trim(), course: form.course.trim(),
      answered: false, answer: '', dateAdded: new Date().toISOString().split('T')[0],
    };
    setQuestions(prev => [q, ...prev]);
    setForm(emptyForm);
    setShowForm(false);
  };
  const toggleAnswered = (id: string) =>
    setQuestions(prev => prev.map(q => q.id === id ? { ...q, answered: !q.answered } : q));
  const saveAnswer = (id: string) => {
    setQuestions(prev => prev.map(q => q.id === id
      ? { ...q, answer: answerText, answered: answerText.trim().length > 0 } : q));
    setEditingAnswerId(null);
  };
  const remove = (id: string) => setQuestions(prev => prev.filter(q => q.id !== id));

  const filtered = questions.filter(q =>
    filter === 'all' ? true : filter === 'answered' ? q.answered : !q.answered
  );
  const openCount = questions.filter(q => !q.answered).length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">

      {/* ── Left panel ── */}
      <aside className="lg:col-span-4 xl:col-span-3">
        <p className="text-[11px] font-black tracking-[0.18em] uppercase" style={{ color: '#9B1B30' }}>
          06 — Questions
        </p>
        <h2 className="text-4xl sm:text-5xl font-black text-gray-900 mt-2 leading-none tracking-tight">
          Questions
        </h2>
        <p className="text-sm text-gray-500 mt-4 leading-relaxed">
          Log questions for professors, research topics, and things to figure out.
        </p>

        <div className="mt-8 grid grid-cols-2 gap-4">
          <div className="pl-3 border-l-2" style={{ borderColor: '#9B1B30' }}>
            <p className="text-4xl font-black text-gray-900 tabular-nums">{openCount}</p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mt-1">Open</p>
          </div>
          <div className="pl-3 border-l-2 border-gray-200">
            <p className="text-4xl font-black text-gray-900 tabular-nums">{questions.length - openCount}</p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mt-1">Answered</p>
          </div>
        </div>

        {/* Filter */}
        <div className="mt-8 flex gap-1.5">
          {(['all', 'unanswered', 'answered'] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded text-[10px] font-black uppercase tracking-wider transition-colors capitalize ${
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
          {showForm ? '— Cancel' : '+ Add Question'}
        </button>
      </aside>

      {/* ── Right panel ── */}
      <section className="lg:col-span-8 xl:col-span-9 space-y-5">

        {showForm && (
          <div className="bg-white border border-[#E2DDD6] rounded p-5 space-y-3">
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">New Question</p>
            <textarea autoFocus placeholder="What's your question? *" value={form.question}
              onChange={e => setForm({ ...form, question: e.target.value })}
              rows={3} className="editorial-input resize-none" />
            <input type="text" placeholder="Course (optional)" value={form.course}
              onChange={e => setForm({ ...form, course: e.target.value })} className="editorial-input" />
            <button onClick={add} className="w-full py-2.5 text-xs font-black uppercase tracking-widest text-white rounded-sm hover:opacity-80"
              style={{ backgroundColor: '#9B1B30' }}>Add Question</button>
          </div>
        )}

        {filtered.length > 0 && (
          <div className="space-y-3">
            {filtered.map(q => (
              <div key={q.id} className={`bg-white border rounded overflow-hidden ${q.answered ? 'border-green-200' : 'border-[#E2DDD6]'}`}>
                <div className="flex items-start gap-3 px-4 py-4">
                  <button onClick={() => toggleAnswered(q.id)} title={q.answered ? 'Mark unanswered' : 'Mark answered'}
                    className={`mt-0.5 w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${q.answered ? 'bg-green-500 border-green-500' : 'border-gray-300 hover:border-green-400'}`}>
                    {q.answered && <span className="text-white text-[9px] font-black">✓</span>}
                  </button>

                  <div className="flex-1 min-w-0 cursor-pointer" onClick={() => setExpandedId(expandedId === q.id ? null : q.id)}>
                    <p className={`text-sm font-semibold leading-snug ${q.answered ? 'text-gray-500' : 'text-gray-900'}`}>
                      {q.question}
                    </p>
                    <div className="flex flex-wrap items-center gap-2.5 mt-1.5">
                      {q.course && <span className="text-[10px] font-black uppercase tracking-wider text-gray-400 bg-gray-50 px-1.5 py-0.5 rounded">{q.course}</span>}
                      <span className="text-[10px] text-gray-400">
                        {new Date(q.dateAdded + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                      {q.answered && <span className="text-[10px] font-black text-green-600 uppercase tracking-wider">● Answered</span>}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <button onClick={() => setExpandedId(expandedId === q.id ? null : q.id)}
                      className="text-gray-300 hover:text-gray-500 transition-colors text-xs">{expandedId === q.id ? '▲' : '▼'}</button>
                    <button onClick={() => remove(q.id)}
                      className="text-gray-300 hover:text-red-400 transition-colors text-xl leading-none">×</button>
                  </div>
                </div>

                {expandedId === q.id && (
                  <div className="border-t border-[#F0EDE8] px-4 pb-4 pt-3" style={{ backgroundColor: '#FDFCFB' }}>
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Answer / Notes</p>
                    {editingAnswerId === q.id ? (
                      <div className="space-y-2">
                        <textarea autoFocus value={answerText} onChange={e => setAnswerText(e.target.value)}
                          rows={3} placeholder="Write the answer or your notes…" className="editorial-input resize-none" />
                        <div className="flex gap-2">
                          <button onClick={() => saveAnswer(q.id)}
                            className="text-xs px-3 py-1.5 text-white font-black uppercase tracking-wider rounded-sm"
                            style={{ backgroundColor: '#9B1B30' }}>Save</button>
                          <button onClick={() => setEditingAnswerId(null)}
                            className="text-xs px-3 py-1.5 border border-[#E2DDD6] text-gray-500 rounded-sm">Cancel</button>
                        </div>
                      </div>
                    ) : (
                      <div onClick={() => { setEditingAnswerId(q.id); setAnswerText(q.answer); }}
                        className="min-h-8 text-sm text-gray-600 cursor-pointer hover:text-gray-900 transition-colors">
                        {q.answer || <span className="text-gray-300 italic text-xs">Click to add an answer or notes…</span>}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {questions.length === 0 && !showForm && (
          <div className="py-20 text-center">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-300">No questions yet</p>
          </div>
        )}
        {filtered.length === 0 && questions.length > 0 && (
          <div className="py-12 text-center">
            <p className="text-xs text-gray-300">Nothing for this filter</p>
          </div>
        )}
      </section>
    </div>
  );
}
