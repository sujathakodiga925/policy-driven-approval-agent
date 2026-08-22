import React, { useState } from 'react';
import { Rule, RuleParseResult } from '../types';
import { api } from '../services/api';
import { RulePreviewModal } from './RulePreviewModal';
import {
  Sparkles,
  Plus,
  Trash2,
  Sliders,
  CheckCircle,
  XCircle,
  AlertCircle,
  FileText,
  Save,
  ArrowUpDown,
  BookOpen,
  HelpCircle,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';

interface PolicyEditorProps {
  rules: Rule[];
  onRulesUpdate: (rules: Rule[]) => void;
}

const POLICY_PRESETS = [
  {
    title: 'High-Value Hospital Stays',
    text: 'Reject any Health claim over $10,000 without prior authorization. Flag all claims exceeding $5,000 for medical review.',
  },
  {
    title: 'New Policyholder Fraud Prevention',
    text: 'Flag any Auto or Property claim submitted within 15 days of policy initiation if risk score is greater than 50.',
  },
  {
    title: 'Routine Low-Risk Auto Approval',
    text: 'Approve Auto claims with amount under $1,200, policy age over 60 days, and risk score less than 20.',
  },
];

export const PolicyEditor: React.FC<PolicyEditorProps> = ({ rules, onRulesUpdate }) => {
  const [naturalText, setNaturalText] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  const [parseResult, setParseResult] = useState<RuleParseResult | null>(null);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  // Manual rule addition state
  const [isAddingManual, setIsAddingManual] = useState(false);
  const [manualRule, setManualRule] = useState<Partial<Rule>>({
    name: '',
    action: 'FLAG',
    priority: rules.length + 1,
    active: true,
    conditions: [{ field: 'amount', operator: 'GREATER_THAN', value: 1000 }],
  });

  const handleParse = async () => {
    if (!naturalText.trim()) return;
    setIsParsing(true);
    try {
      const result = await api.parseNaturalPolicy(naturalText);
      setParseResult(result);
      setShowPreviewModal(true);
    } catch (err: any) {
      alert(`Error parsing policy: ${err.message}`);
    } finally {
      setIsParsing(false);
    }
  };

  const handleApplyNewRules = (newRules: Rule[]) => {
    const updated = [...rules, ...newRules];
    onRulesUpdate(updated);
    api.saveRules(updated);
    setSaveStatus('Rules updated and persisted successfully');
    setTimeout(() => setSaveStatus(null), 3000);
  };

  const handleToggleRuleActive = (ruleId: string) => {
    const updated = rules.map((r) => (r.id === ruleId ? { ...r, active: !r.active } : r));
    onRulesUpdate(updated);
    api.saveRules(updated);
  };

  const handleDeleteRule = (ruleId: string) => {
    const updated = rules.filter((r) => r.id !== ruleId);
    onRulesUpdate(updated);
    api.saveRules(updated);
  };

  const handleMovePriority = (index: number, direction: 'up' | 'down') => {
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === rules.length - 1)
    ) {
      return;
    }
    const newRules = [...rules];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    const temp = newRules[index];
    newRules[index] = newRules[targetIdx];
    newRules[targetIdx] = temp;

    // re-assign priorities
    const reordered = newRules.map((r, i) => ({ ...r, priority: i + 1 }));
    onRulesUpdate(reordered);
    api.saveRules(reordered);
  };

  const handleAddManualRule = () => {
    if (!manualRule.name || !manualRule.conditions?.length) return;
    const newRuleObj: Rule = {
      id: `manual-rule-${Date.now()}`,
      name: manualRule.name,
      description: 'Manually defined decision rule',
      action: manualRule.action || 'MANUAL_REVIEW',
      priority: rules.length + 1,
      active: true,
      conditions: manualRule.conditions,
      confidenceScore: 1.0,
      parsedAt: new Date().toISOString(),
    };

    const updated = [...rules, newRuleObj];
    onRulesUpdate(updated);
    api.saveRules(updated);
    setIsAddingManual(false);
    setManualRule({
      name: '',
      action: 'FLAG',
      priority: updated.length + 1,
      active: true,
      conditions: [{ field: 'amount', operator: 'GREATER_THAN', value: 1000 }],
    });
  };

  const getActionBadge = (action: Rule['action']) => {
    switch (action) {
      case 'APPROVE':
        return (
          <span className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            <CheckCircle className="w-3.5 h-3.5" /> Approve
          </span>
        );
      case 'REJECT':
        return (
          <span className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30">
            <XCircle className="w-3.5 h-3.5" /> Reject
          </span>
        );
      case 'FLAG':
        return (
          <span className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
            <AlertCircle className="w-3.5 h-3.5" /> Flag
          </span>
        );
      default:
        return (
          <span className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/30">
            <HelpCircle className="w-3.5 h-3.5" /> Manual Review
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / NLP Prompt Input */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>

        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-tr from-cyan-500 to-blue-600 rounded-xl text-white shadow-lg shadow-cyan-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">
                Plain-English Policy Rule Synthesizer
              </h2>
              <p className="text-xs text-slate-400">
                Enter policy guidelines in natural language. Gemini translates them into verifiable deterministic logic ASTs.
              </p>
            </div>
          </div>

          <span className="text-xs font-medium text-cyan-400 bg-cyan-950/60 border border-cyan-800/60 px-3 py-1 rounded-full">
            LLM → AST Rule Engine
          </span>
        </div>

        {/* Text Input */}
        <div className="space-y-3">
          <textarea
            value={naturalText}
            onChange={(e) => setNaturalText(e.target.value)}
            placeholder="e.g., Reject any health claim over $8,000 without prior authorization. If policy is less than 30 days old and claim amount exceeds $3,000, flag for urgent underwriting review..."
            rows={3}
            className="w-full bg-slate-950/90 border border-slate-700/80 rounded-xl p-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/80 focus:border-cyan-500 transition-all resize-none shadow-inner"
          />

          {/* Quick Presets & Parse Button */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2 flex-wrap text-xs">
              <span className="text-slate-400 flex items-center gap-1 font-medium">
                <BookOpen className="w-3.5 h-3.5 text-cyan-400" /> Presets:
              </span>
              {POLICY_PRESETS.map((preset, pIdx) => (
                <button
                  key={pIdx}
                  onClick={() => setNaturalText(preset.text)}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/60 transition-colors text-xs"
                >
                  {preset.title}
                </button>
              ))}
            </div>

            <button
              onClick={handleParse}
              disabled={isParsing || !naturalText.trim()}
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-sm font-semibold rounded-xl shadow-lg shadow-cyan-500/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform active:scale-95 ml-auto"
            >
              {isParsing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Synthesizing Rules...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Parse & Generate Rules
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Rules Registry Management Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-slate-800 rounded-xl text-slate-300">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">Active Rule Registry</h3>
              <p className="text-xs text-slate-400">
                Rules are evaluated in priority sequence (1 = highest priority). Drag or toggle to activate/deactivate.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {saveStatus && (
              <span className="text-xs text-emerald-400 bg-emerald-950/40 border border-emerald-800/40 px-3 py-1 rounded-lg animate-pulse">
                {saveStatus}
              </span>
            )}
            <button
              onClick={() => setIsAddingManual(true)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 hover:text-white rounded-xl text-xs font-medium transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Manual Rule
            </button>
          </div>
        </div>

        {/* Manual Rule Form if Open */}
        {isAddingManual && (
          <div className="p-5 bg-slate-950/80 border border-cyan-500/40 rounded-xl space-y-4 animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-cyan-300 flex items-center gap-2">
                <FileText className="w-4 h-4" /> Define New Deterministic Rule
              </h4>
              <button
                onClick={() => setIsAddingManual(false)}
                className="text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="md:col-span-2">
                <label className="text-[11px] text-slate-400 block mb-1">Rule Name</label>
                <input
                  type="text"
                  placeholder="e.g. Travel Delay High Reimbursement Guard"
                  value={manualRule.name || ''}
                  onChange={(e) => setManualRule({ ...manualRule, name: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:ring-1 focus:ring-cyan-500"
                />
              </div>

              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Target Action</label>
                <select
                  value={manualRule.action}
                  onChange={(e) => setManualRule({ ...manualRule, action: e.target.value as any })}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:ring-1 focus:ring-cyan-500"
                >
                  <option value="APPROVE">APPROVE</option>
                  <option value="REJECT">REJECT</option>
                  <option value="FLAG">FLAG</option>
                  <option value="MANUAL_REVIEW">MANUAL_REVIEW</option>
                </select>
              </div>
            </div>

            {/* Simple Condition Builder */}
            <div className="space-y-2">
              <label className="text-[11px] text-slate-400 block">Condition (Field / Operator / Value)</label>
              <div className="grid grid-cols-3 gap-2">
                <select
                  value={manualRule.conditions?.[0]?.field || 'amount'}
                  onChange={(e) =>
                    setManualRule({
                      ...manualRule,
                      conditions: [
                        {
                          field: e.target.value,
                          operator: manualRule.conditions?.[0]?.operator || 'GREATER_THAN',
                          value: manualRule.conditions?.[0]?.value || 0,
                        },
                      ],
                    })
                  }
                  className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                >
                  <option value="amount">amount ($)</option>
                  <option value="riskScore">riskScore (0-100)</option>
                  <option value="claimType">claimType</option>
                  <option value="policyAgeDays">policyAgeDays</option>
                  <option value="priorAuthorization">priorAuthorization</option>
                </select>

                <select
                  value={manualRule.conditions?.[0]?.operator || 'GREATER_THAN'}
                  onChange={(e) =>
                    setManualRule({
                      ...manualRule,
                      conditions: [
                        {
                          field: manualRule.conditions?.[0]?.field || 'amount',
                          operator: e.target.value as any,
                          value: manualRule.conditions?.[0]?.value || 0,
                        },
                      ],
                    })
                  }
                  className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                >
                  <option value="GREATER_THAN">GREATER_THAN</option>
                  <option value="LESS_THAN">LESS_THAN</option>
                  <option value="EQUALS">EQUALS</option>
                  <option value="NOT_EQUALS">NOT_EQUALS</option>
                </select>

                <input
                  type="text"
                  placeholder="Target Value"
                  value={manualRule.conditions?.[0]?.value !== undefined ? String(manualRule.conditions[0].value) : ''}
                  onChange={(e) => {
                    const val = isNaN(Number(e.target.value)) ? e.target.value : Number(e.target.value);
                    setManualRule({
                      ...manualRule,
                      conditions: [
                        {
                          field: manualRule.conditions?.[0]?.field || 'amount',
                          operator: manualRule.conditions?.[0]?.operator || 'GREATER_THAN',
                          value: val,
                        },
                      ],
                    });
                  }}
                  className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                />
              </div>
            </div>

            <button
              onClick={handleAddManualRule}
              className="flex items-center gap-1.5 px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs font-semibold"
            >
              <Save className="w-3.5 h-3.5" /> Save to Active Rules
            </button>
          </div>
        )}

        {/* Rules List Cards */}
        {rules.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-slate-800 rounded-xl text-slate-500 text-sm">
            No rules currently configured. Type a prompt above or click "Add Manual Rule".
          </div>
        ) : (
          <div className="space-y-3">
            {rules.map((rule, idx) => (
              <div
                key={rule.id}
                className={`p-4 rounded-xl border transition-all ${
                  rule.active
                    ? 'bg-slate-800/40 border-slate-700/80 hover:border-slate-600'
                    : 'bg-slate-950/40 border-slate-800/60 opacity-60'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    {/* Priority & Reordering */}
                    <div className="flex flex-col items-center justify-center bg-slate-900 border border-slate-700/70 rounded-lg p-1 text-slate-400">
                      <button
                        onClick={() => handleMovePriority(idx, 'up')}
                        disabled={idx === 0}
                        className="hover:text-cyan-400 disabled:opacity-20 p-0.5"
                        title="Move higher priority"
                      >
                        ▲
                      </button>
                      <span className="text-[11px] font-mono font-bold text-white px-1">
                        #{rule.priority}
                      </span>
                      <button
                        onClick={() => handleMovePriority(idx, 'down')}
                        disabled={idx === rules.length - 1}
                        className="hover:text-cyan-400 disabled:opacity-20 p-0.5"
                        title="Move lower priority"
                      >
                        ▼
                      </button>
                    </div>

                    {/* Rule Info */}
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-sm font-semibold text-white">{rule.name}</h4>
                        {rule.confidenceScore && (
                          <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800">
                            LLM Score: {(rule.confidenceScore * 100).toFixed(0)}%
                          </span>
                        )}
                      </div>

                      {rule.description && (
                        <p className="text-xs text-slate-400 leading-relaxed">{rule.description}</p>
                      )}

                      {/* Conditions Badges */}
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        {rule.conditions.map((cond, cIdx) => (
                          <span
                            key={cIdx}
                            className="inline-flex items-center gap-1 text-[11px] font-mono bg-slate-900/90 text-slate-300 border border-slate-700/60 px-2 py-1 rounded"
                          >
                            <span className="text-cyan-400">{cond.field}</span>
                            <span className="text-amber-400 text-[10px]">{cond.operator}</span>
                            <span className="text-emerald-400 font-semibold">
                              {JSON.stringify(cond.value)}
                            </span>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Actions Right Side */}
                  <div className="flex items-center gap-3 flex-shrink-0">
                    {getActionBadge(rule.action)}

                    <button
                      onClick={() => handleToggleRuleActive(rule.id)}
                      className="p-1 text-slate-400 hover:text-white transition-colors"
                      title={rule.active ? 'Disable rule' : 'Enable rule'}
                    >
                      {rule.active ? (
                        <ToggleRight className="w-6 h-6 text-emerald-400" />
                      ) : (
                        <ToggleLeft className="w-6 h-6 text-slate-600" />
                      )}
                    </button>

                    <button
                      onClick={() => handleDeleteRule(rule.id)}
                      className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
                      title="Delete rule"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* LLM Preview Modal */}
      <RulePreviewModal
        isOpen={showPreviewModal}
        onClose={() => setShowPreviewModal(false)}
        parseResult={parseResult}
        onConfirm={handleApplyNewRules}
      />
    </div>
  );
};
