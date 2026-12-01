'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PenTool, X, Trash2, Plus, Sparkles } from 'lucide-react';

interface TraceRow {
  step: number;
  pointerL: string;
  pointerR: string;
  state: string;
  notes: string;
}

interface NotebookScratchpadProps {
  isOpen: boolean;
  onClose: () => void;
  challengeId?: string;
  challengeTitle?: string;
}

const DEFAULT_ROWS: TraceRow[] = [{ step: 1, pointerL: '', pointerR: '', state: '', notes: '' }];

export default function NotebookScratchpad({
  isOpen,
  onClose,
  challengeId = 'default',
  challengeTitle = 'Current Challenge',
}: NotebookScratchpadProps) {
  const storageKey = `invarix_scratchpad_${challengeId}`;
  const [activeTab, setActiveTab] = useState<'table' | 'notes'>('table');
  const [rows, setRows] = useState<TraceRow[]>(DEFAULT_ROWS);
  const [freeNotes, setFreeNotes] = useState<string>(
    `# Logic Dry-Run Notes — ${challengeTitle}\n- Loop Invariant:\n- Base / Edge Cases:\n- Time & Space Complexity:`
  );

  // Load persisted scratchpad per challenge
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.rows) && parsed.rows.length > 0) {
          setRows(parsed.rows);
        } else {
          setRows(DEFAULT_ROWS);
        }
        if (typeof parsed.freeNotes === 'string') {
          setFreeNotes(parsed.freeNotes);
        }
      } else {
        setRows(DEFAULT_ROWS);
        setFreeNotes(
          `# Logic Dry-Run Notes — ${challengeTitle}\n- Loop Invariant:\n- Base / Edge Cases:\n- Time & Space Complexity:`
        );
      }
    } catch {
      setRows(DEFAULT_ROWS);
    }
  }, [storageKey, challengeTitle]);

  // Save changes automatically
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(storageKey, JSON.stringify({ rows, freeNotes }));
    } catch {}
  }, [storageKey, rows, freeNotes]);

  // Escape key closes modal
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const addRow = () => {
    setRows([
      ...rows,
      {
        step: rows.length + 1,
        pointerL: '',
        pointerR: '',
        state: '',
        notes: '',
      },
    ]);
  };

  const updateRow = (index: number, field: keyof TraceRow, value: string) => {
    const updated = [...rows];
    updated[index] = { ...updated[index], [field]: value };
    setRows(updated);
  };

  const clearRows = () => {
    setRows([{ step: 1, pointerL: '', pointerR: '', state: '', notes: '' }]);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-label="Interactive Notebook Scratchpad"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          className="bg-[#081220] border border-amber-500/40 rounded-3xl w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        >
          <div className="bg-gradient-to-r from-amber-950/60 via-purple-950/50 to-cyan-950/60 p-4 border-b border-amber-500/30 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                <PenTool size={18} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>Interactive Logic Scratchpad</span>
                  <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full font-mono border border-amber-500/30">
                    Auto-Saved
                  </span>
                </h3>
                <p className="text-[11px] text-gray-400">
                  Trace loop invariants, variable changes, and boundary dry-runs for {challengeTitle}.
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              aria-label="Close scratchpad"
              className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          <div className="flex items-center justify-between px-4 py-2 bg-[#050a14] border-b border-gray-800 text-xs font-mono">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab('table')}
                className={`px-3 py-1 rounded-lg transition-colors font-bold ${
                  activeTab === 'table' ? 'bg-amber-500 text-black' : 'text-gray-400 hover:text-white'
                }`}
              >
                Trace Table
              </button>
              <button
                onClick={() => setActiveTab('notes')}
                className={`px-3 py-1 rounded-lg transition-colors font-bold ${
                  activeTab === 'notes' ? 'bg-amber-500 text-black' : 'text-gray-400 hover:text-white'
                }`}
              >
                Markdown Notes
              </button>
            </div>

            {activeTab === 'table' && (
              <div className="flex items-center gap-2">
                <button
                  onClick={addRow}
                  className="flex items-center gap-1 text-[11px] bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 px-2.5 py-1 rounded-lg transition-colors"
                >
                  <Plus size={13} />
                  <span>Add Step</span>
                </button>
                <button
                  onClick={clearRows}
                  className="text-gray-500 hover:text-red-400 p-1 transition-colors"
                  aria-label="Clear trace table"
                  title="Clear Table"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            )}
          </div>

          <div className="p-4 overflow-y-auto flex-1 font-mono text-xs">
            {activeTab === 'table' ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-800 text-gray-400 text-[11px]">
                      <th className="py-2 px-2 w-12">Step</th>
                      <th className="py-2 px-2 w-32">Pointer 1 / Low</th>
                      <th className="py-2 px-2 w-32">Pointer 2 / High</th>
                      <th className="py-2 px-2 w-36">Current State</th>
                      <th className="py-2 px-2">Transition / Invariant Check</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row, idx) => (
                      <tr key={idx} className="border-b border-gray-900 hover:bg-gray-800/30">
                        <td className="py-2 px-2 text-amber-400 font-bold">{row.step}</td>
                        <td className="py-1 px-1">
                          <input
                            type="text"
                            value={row.pointerL}
                            onChange={(e) => updateRow(idx, 'pointerL', e.target.value)}
                            placeholder="e.g. L=0"
                            className="w-full bg-[#030712] border border-gray-800 rounded px-2 py-1 text-cyan-300 focus:outline-none focus:border-amber-400 text-xs"
                          />
                        </td>
                        <td className="py-1 px-1">
                          <input
                            type="text"
                            value={row.pointerR}
                            onChange={(e) => updateRow(idx, 'pointerR', e.target.value)}
                            placeholder="e.g. R=4"
                            className="w-full bg-[#030712] border border-gray-800 rounded px-2 py-1 text-purple-300 focus:outline-none focus:border-amber-400 text-xs"
                          />
                        </td>
                        <td className="py-1 px-1">
                          <input
                            type="text"
                            value={row.state}
                            onChange={(e) => updateRow(idx, 'state', e.target.value)}
                            placeholder="e.g. sum=27"
                            className="w-full bg-[#030712] border border-gray-800 rounded px-2 py-1 text-emerald-300 focus:outline-none focus:border-amber-400 text-xs"
                          />
                        </td>
                        <td className="py-1 px-1">
                          <input
                            type="text"
                            value={row.notes}
                            onChange={(e) => updateRow(idx, 'notes', e.target.value)}
                            placeholder="e.g. sum > target -> R--"
                            className="w-full bg-[#030712] border border-gray-800 rounded px-2 py-1 text-gray-300 focus:outline-none focus:border-amber-400 text-xs"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <textarea
                value={freeNotes}
                onChange={(e) => setFreeNotes(e.target.value)}
                rows={12}
                aria-label="Freehand markdown notes"
                className="w-full bg-[#030712] border border-gray-800 rounded-xl p-3 text-gray-200 focus:outline-none focus:border-amber-400 resize-none leading-relaxed font-mono"
              />
            )}
          </div>

          <div className="bg-[#050a14] p-3 border-t border-gray-800 flex items-center justify-between text-[11px] text-gray-400 font-sans">
            <span className="flex items-center gap-1.5 text-amber-300">
              <Sparkles size={13} />
              <span>Tip: Tracing variables manually prevents 90% of off-by-one boundary defects.</span>
            </span>
            <button
              onClick={onClose}
              className="bg-amber-600 hover:bg-amber-500 text-black font-bold px-4 py-1.5 rounded-lg text-xs font-mono transition-colors"
            >
              Done Tracing
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
