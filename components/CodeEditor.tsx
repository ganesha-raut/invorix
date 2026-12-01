'use client';
import React, { useRef } from 'react';
import { Language } from '@/types/game';

interface CodeEditorProps {
  value: string;
  onChange: (next: string) => void;
  language: Language;
  placeholder?: string;
}

const KEYWORDS = new Set([
  'def', 'return', 'if', 'elif', 'else', 'while', 'for', 'in', 'range', 'class',
  'import', 'from', 'as', 'pass', 'lambda', 'is', 'not', 'and', 'or', 'None',
  'True', 'False', 'function', 'const', 'let', 'var', 'new', 'typeof', 'public',
  'static', 'class', 'pub', 'fn', 'mut', 'func', 'struct', 'SELECT', 'FROM',
  'WHERE', 'COUNT', 'SUM', 'OVER', 'ORDER', 'BY', 'ROWS', 'BETWEEN', 'AND', 'OR',
  'IS', 'NULL', 'COALESCE', 'DISTINCT', 'AS', 'len', 'sum', 'min', 'max', 'round',
  'Number', 'Math', 'using', 'namespace', 'include', 'int', 'long', 'bool', 'boolean',
]);

function highlightLine(line: string): React.ReactNode[] {
  // Comment highlighting
  const trimmed = line.trimStart();
  if (trimmed.startsWith('#') || trimmed.startsWith('//') || trimmed.startsWith('--')) {
    return [<span key="cmt" className="text-gray-500 italic">{line}</span>];
  }

  // Tokenize preserving whitespace exactly for zero caret drift
  const tokens = line.split(/(\s+|[()[\]{}.,:;+\-*/=<>!]+|"[^"]*"|'[^']*')/g);
  return tokens.map((tok, i) => {
    if (!tok) return null;
    if ((tok.startsWith('"') && tok.endsWith('"')) || (tok.startsWith("'") && tok.endsWith("'"))) {
      return <span key={i} className="text-amber-300">{tok}</span>;
    }
    if (/^\d+(\.\d+)?$/.test(tok)) {
      return <span key={i} className="text-orange-400">{tok}</span>;
    }
    if (KEYWORDS.has(tok) || KEYWORDS.has(tok.toUpperCase())) {
      return <span key={i} className="text-purple-400 font-semibold">{tok}</span>;
    }
    if (/^[a-zA-Z_]\w*$/.test(tok)) {
      return <span key={i} className="text-cyan-200">{tok}</span>;
    }
    return <span key={i} className="text-gray-300">{tok}</span>;
  });
}

export default function CodeEditor({
  value,
  onChange,
  language,
  placeholder = 'Write your solution here...',
}: CodeEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const preRef = useRef<HTMLPreElement>(null);

  const lines = value.split('\n');
  const lineCount = Math.max(12, lines.length);

  const handleScroll = () => {
    if (textareaRef.current && preRef.current) {
      preRef.current.scrollTop = textareaRef.current.scrollTop;
      preRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const ta = textareaRef.current;
      if (!ta) return;
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const indent = '    ';
      const updated = value.slice(0, start) + indent + value.slice(end);
      onChange(updated);
      requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = start + indent.length;
      });
    }
  };

  return (
    <div className="code-dark-surface relative flex-1 flex bg-[#060a14] min-h-[300px] sm:min-h-[340px] max-h-[440px] overflow-hidden font-mono text-xs sm:text-sm leading-6">
      {/* Line Numbers Gutter */}
      <div
        aria-hidden="true"
        className="w-10 py-3 bg-[#050812] select-none text-right pr-2.5 text-gray-600 border-r border-gray-800/80 shrink-0 overflow-hidden"
      >
        {Array.from({ length: lineCount }).map((_, i) => (
          <div key={i}>{i + 1}</div>
        ))}
      </div>

      {/* Synchronized Highlight Layer + Editable Textarea */}
      <div className="relative flex-1 overflow-hidden">
        <pre
          ref={preRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 p-3 m-0 overflow-hidden whitespace-pre font-mono text-xs sm:text-sm leading-6"
        >
          {lines.map((line, idx) => (
            <div key={idx} className="min-h-[1.5rem]">
              {line.length > 0 ? highlightLine(line) : ' '}
            </div>
          ))}
        </pre>

        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onScroll={handleScroll}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          aria-label={`${language} code editor`}
          placeholder={placeholder}
          className="relative z-10 w-full h-full p-3 bg-transparent text-transparent caret-cyan-300 font-mono text-xs sm:text-sm leading-6 resize-none focus:outline-none selection:bg-cyan-500/30 overflow-auto whitespace-pre"
        />
      </div>
    </div>
  );
}
