'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, LogIn, CheckCircle2, Shield, X, Sparkles } from 'lucide-react';
import { loginUser } from '@/lib/auth';
import { UserProfile } from '@/types/game';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: UserProfile) => void;
}

export default function AuthModal({ isOpen, onClose, onLoginSuccess }: AuthModalProps) {
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = loginUser(username);
    setLoading(false);

    if (result.success) {
      onLoginSuccess(result.user);
      onClose();
    } else {
      setError(result.message);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-[#0a1628] border border-purple-500/40 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative"
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-gray-400 hover:text-white p-1 rounded-lg hover:bg-gray-800 transition-colors"
        >
          <X size={20} />
        </button>

        <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-cyan-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg text-white">
          <User size={28} />
        </div>

        <h3 className="text-2xl font-black text-center text-white mb-1">
          Player Profile & Save
        </h3>
        <p className="text-xs text-gray-400 text-center mb-6">
          Log in with your username to persist your infinite streak, XP, and completed levels across sessions.
        </p>

        {error && (
          <div className="mb-4 p-3 bg-red-950/50 border border-red-500/50 rounded-xl text-xs text-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono uppercase text-gray-400 mb-2">
              Choose or Enter Username:
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. NeoHacker42"
              autoFocus
              className="w-full bg-[#050d1a] border border-purple-500/40 focus:border-cyan-400 rounded-xl px-4 py-3 text-white placeholder-gray-600 outline-none font-mono text-sm transition-all"
            />
          </div>

          <div className="p-3 bg-purple-950/30 border border-purple-500/20 rounded-xl flex items-start gap-2.5 text-xs text-purple-200">
            <Sparkles size={16} className="text-cyan-400 shrink-0 mt-0.5" />
            <span>Instant sync: If username exists, your saved progress loads automatically. If new, an account is created instantly!</span>
          </div>

          <button
            type="submit"
            disabled={!username.trim() || loading}
            className={`w-full py-3.5 rounded-xl font-bold font-mono text-sm flex items-center justify-center gap-2 transition-all shadow-lg ${
              username.trim() && !loading
                ? 'bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white cursor-pointer active:scale-95'
                : 'bg-gray-800 text-gray-500 cursor-not-allowed'
            }`}
          >
            <LogIn size={16} />
            <span>{loading ? 'Authenticating...' : 'Sign In & Sync Progress'}</span>
          </button>
        </form>

        <p className="text-[11px] text-gray-500 text-center mt-5 font-mono">
          🔒 Zero third-party trackers · Encrypted local & cloud state sync
        </p>
      </motion.div>
    </div>
  );
}
