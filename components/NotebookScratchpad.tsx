'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PenTool, X, Trash2, Plus, Sparkles, CheckSquare } from 'lucide-react';

interface TraceRow {
  step: number;
  pointerL: string;
  pointerR: string;
  state: string;
  notes: string;
}

export default function NotebookScratchpad({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [activeTab, setActiveTab] = useState<'table' | 'notes'>('table');
  const [rows, setRows] = useState<TraceRow[]>([
    { step: 1, pointerL: '0 (nums[0]=2)', pointerR: '4 (nums[4]=25)', state: 'sum = 27', notes: '27 > target, decrement R' },
    { step: 2, pointerL: '0 (nums[0]=2)', pointerR: '3 (nums[3]=16)', state: 'sum = 18', notes: '18 > target, decrement R' },
    { step: 3, pointerL: '1 (nums[1]=6)', pointerR: '3 (nums[3]=16)', state: 'sum = 22', notes: 'Match found on paper!' },
  ]);
  const [freeNotes, setFreeNotes] = useState<string>(
    `# My Logic Journey Notes (Paper & Pen Mental Model)\n- Invariant: Array is sorted monotonically.\n- If sum < target: increment Left pointer.\n- If sum > target: decrement Right pointer.\n- Verified Edge Case: Empty or 1-element arrays return -1.`
  );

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
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-[#081220] border border-amber-500/40 rounded-3xl w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-amber-950/60 via-purple-950/50 to-cyan-950/60 p-4 border-b border-amber-500/30 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                <PenTool size={18} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>Interactive Notebook & Pen Scratchpad</span>
                  <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full font-mono border border-amber-500/30">
                    Human Logic Journey
                  </span>
                </h3>
                <p className="text-[11px] text-gray-400">
                  Trace loop invariants, pointer transitions, and dry-run state line-by-line.
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          {/* Sub Navigation */}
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
                Freehand Markdown Notes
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
                  title="Clear Table"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            )}
          </div>

          {/* Body Content */}
          <div className="p-4 overflow-y-auto flex-1 font-mono text-xs">
            {activeTab === 'table' ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-800 text-gray-400 text-[11px]">
                      <th className="py-2 px-2 w-12">Step</th>
                      <th className="py-2 px-2 w-32">Left / Ptr 1</th>
                      <th className="py-2 px-2 w-32">Right / Ptr 2</th>
                      <th className="py-2 px-2 w-36">Current State / Sum</th>
                      <th className="py-2 px-2">Dry-Run Notes & Decision</th>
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
                className="w-full bg-[#030712] border border-gray-800 rounded-xl p-3 text-gray-200 focus:outline-none focus:border-amber-400 resize-none leading-relaxed font-mono"
              />
            )}
          </div>

          {/* Footer Advice */}
          <div className="bg-[#050a14] p-3 border-t border-gray-800 flex items-center justify-between text-[11px] text-gray-400 font-sans">
            <span className="flex items-center gap-1.5 text-amber-300">
              <Sparkles size={13} />
              <span>Tip: Tracing on paper prevents 90% of off-by-one and boundary bugs.</span>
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
