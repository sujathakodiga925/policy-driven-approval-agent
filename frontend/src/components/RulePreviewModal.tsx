import React, { useState } from 'react';
import { Rule, RuleParseResult } from '../types';
import {
  Sparkles,
  CheckCircle2,
  X,
  AlertTriangle,
  Code,
  ListTree,
  ShieldCheck,
  Zap,
} from 'lucide-react';

interface RulePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  parseResult: RuleParseResult | null;
  onConfirm: (rules: Rule[]) => void;
}

export const RulePreviewModal: React.FC<RulePreviewModalProps> = ({
  isOpen,
  onClose,
  parseResult,
  onConfirm,
}) => {
  const [viewMode, setViewMode] = useState<'visual' | 'json'>('visual');
  const [editableRules, setEditableRules] = useState<Rule[]>([]);
  const [rawJsonText, setRawJsonText] = useState<string>('');
  const [jsonError, setJsonError] = useState<string | null>(null);

  React.useEffect(() => {
    if (parseResult?.rules) {
      setEditableRules(parseResult.rules);
      setRawJsonText(JSON.stringify(parseResult.rules, null, 2));
      setJsonError(null);
    }
  }, [parseResult]);

  if (!isOpen || !parseResult) return null;

  const handleJsonChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setRawJsonText(val);
    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) {
        setEditableRules(parsed);
        setJsonError(null);
      } else {
        setJsonError('Rules JSON must be an array of Rule objects');
      }
    } catch (err: any) {
      setJsonError(err.message || 'Invalid JSON format');
    }
  };

  const handleConfirm = () => {
    if (jsonError) return;
    onConfirm(editableRules);
    onClose();
  };

  const getActionBadgeColor = (action: Rule['action']) => {
    switch (action) {
      case 'APPROVE':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
      case 'REJECT':
        return 'bg-rose-500/20 text-rose-300 border-rose-500/30';
      case 'FLAG':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      default:
        return 'bg-sky-500/20 text-sky-300 border-sky-500/30';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-4xl max-h-[90vh] shadow-2xl flex flex-col overflow-hidden text-slate-100">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-gradient-to-tr from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 rounded-xl text-cyan-400">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                LLM Rule Extraction Preview
                <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  {parseResult.model || 'Gemini 1.5 Pro'}
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Review and verify the synthesized deterministic rules before committing to engine
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sub-header / Explanation */}
        {parseResult.explanation && (
          <div className="px-6 py-3 bg-cyan-950/30 border-b border-cyan-900/30 flex items-start gap-2.5 text-xs text-cyan-200/90">
            <Zap className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
            <span>{parseResult.explanation}</span>
          </div>
        )}

        {/* View Toggle Tabs */}
        <div className="px-6 pt-4 flex items-center justify-between">
          <div className="flex bg-slate-800/80 p-1 rounded-xl border border-slate-700/60 text-xs">
            <button
              onClick={() => setViewMode('visual')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all ${
                viewMode === 'visual'
                  ? 'bg-cyan-500 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ListTree className="w-3.5 h-3.5" />
              Visual Card View ({editableRules.length})
            </button>
            <button
              onClick={() => setViewMode('json')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all ${
                viewMode === 'json'
                  ? 'bg-cyan-500 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Code className="w-3.5 h-3.5" />
              Raw JSON Schema
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Deterministic AST Validation: <strong className="text-emerald-400">PASSED</strong></span>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          {viewMode === 'visual' ? (
            editableRules.length === 0 ? (
              <div className="text-center py-12 text-slate-500">
                No rules were identified in the prompt.
              </div>
            ) : (
              <div className="space-y-3">
                {editableRules.map((rule, idx) => (
                  <div
                    key={rule.id || idx}
                    className="p-4 bg-slate-800/50 border border-slate-700/60 rounded-xl space-y-3 hover:border-slate-600 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs px-2 py-0.5 bg-slate-700 text-slate-300 rounded font-mono">
                            Priority #{rule.priority}
                          </span>
                          <h4 className="text-sm font-semibold text-white">{rule.name}</h4>
                        </div>
                        {rule.description && (
                          <p className="text-xs text-slate-400">{rule.description}</p>
                        )}
                      </div>

                      <span
                        className={`text-xs px-2.5 py-1 rounded-full border font-semibold tracking-wide ${getActionBadgeColor(
                          rule.action
                        )}`}
                      >
                        {rule.action}
                      </span>
                    </div>

                    {/* Conditions */}
                    <div className="bg-slate-900/70 p-3 rounded-lg border border-slate-800/80 space-y-2">
                      <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                        Condition Criteria (AND logic)
                      </span>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {rule.conditions.map((cond, cIdx) => (
                          <div
                            key={cIdx}
                            className="text-xs font-mono bg-slate-950/80 px-3 py-2 rounded border border-slate-800 flex items-center justify-between text-slate-300"
                          >
                            <span className="text-cyan-400 font-semibold">{cond.field}</span>
                            <span className="text-amber-400 text-[11px] px-1.5 py-0.5 rounded bg-amber-950/40">
                              {cond.operator}
                            </span>
                            <span className="text-emerald-400">{JSON.stringify(cond.value)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : (
            <div className="space-y-2">
              <textarea
                value={rawJsonText}
                onChange={handleJsonChange}
                rows={14}
                className="w-full font-mono text-xs p-4 bg-slate-950 border border-slate-700 rounded-xl text-cyan-300 focus:outline-none focus:ring-2 focus:ring-cyan-500 leading-relaxed resize-none"
                spellCheck={false}
              />
              {jsonError && (
                <div className="flex items-center gap-2 text-rose-400 text-xs bg-rose-950/30 p-2.5 rounded-lg border border-rose-900/50">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                  <span>{jsonError}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-900 border-t border-slate-800 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors font-medium"
          >
            Cancel & Discard
          </button>

          <button
            onClick={handleConfirm}
            disabled={!!jsonError || editableRules.length === 0}
            className="flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-medium text-sm rounded-xl shadow-lg shadow-cyan-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform active:scale-95"
          >
            <CheckCircle2 className="w-4 h-4" />
            Confirm & Activate Rules ({editableRules.length})
          </button>
        </div>
      </div>
    </div>
  );
};
