import React, { useState, useMemo } from 'react';
import { DecisionTrace, DecisionStatus } from '../types';
import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  HelpCircle,
  Search,
  Download,
  X,
  ChevronRight,
  ShieldAlert,
  Clock,
  DollarSign,
  TrendingUp,
  SlidersHorizontal,
  FileJson,
  Check,
  Zap,
} from 'lucide-react';

interface DecisionTableProps {
  traces: DecisionTrace[];
}

export const DecisionTable: React.FC<DecisionTableProps> = ({ traces }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [selectedTrace, setSelectedTrace] = useState<DecisionTrace | null>(null);
  const [sortBy, setSortBy] = useState<'amount' | 'time' | 'confidence'>('amount');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Metrics summary
  const stats = useMemo(() => {
    const total = traces.length;
    if (total === 0) {
      return {
        total: 0,
        approved: 0,
        rejected: 0,
        flagged: 0,
        manual: 0,
        approvalRate: 0,
        totalAmount: 0,
        approvedAmount: 0,
        avgLatency: 0,
      };
    }

    const approved = traces.filter((t) => t.status === 'APPROVED').length;
    const rejected = traces.filter((t) => t.status === 'REJECTED').length;
    const flagged = traces.filter((t) => t.status === 'FLAGGED').length;
    const manual = traces.filter((t) => t.status === 'MANUAL_REVIEW').length;
    const totalAmount = traces.reduce((acc, t) => acc + (t.totalAmount || 0), 0);
    const approvedAmount = traces
      .filter((t) => t.status === 'APPROVED')
      .reduce((acc, t) => acc + (t.totalAmount || 0), 0);
    const avgLatency = traces.reduce((acc, t) => acc + (t.executionTimeMs || 0), 0) / total;

    return {
      total,
      approved,
      rejected,
      flagged,
      manual,
      approvalRate: ((approved / total) * 100).toFixed(1),
      totalAmount,
      approvedAmount,
      avgLatency: avgLatency.toFixed(1),
    };
  }, [traces]);

  // Unique claim types for filter dropdown
  const availableTypes = useMemo(() => {
    const types = new Set<string>();
    traces.forEach((t) => {
      if (t.claimType) types.add(t.claimType);
    });
    return Array.from(types);
  }, [traces]);

  // Filtered & sorted traces
  const filteredTraces = useMemo(() => {
    return traces
      .filter((trace) => {
        const matchesSearch =
          trace.claimNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
          trace.policyHolderName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          trace.summaryReason.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus = statusFilter === 'ALL' || trace.status === statusFilter;
        const matchesType = typeFilter === 'ALL' || trace.claimType === typeFilter;

        return matchesSearch && matchesStatus && matchesType;
      })
      .sort((a, b) => {
        let valA = 0;
        let valB = 0;
        if (sortBy === 'amount') {
          valA = a.totalAmount;
          valB = b.totalAmount;
        } else if (sortBy === 'time') {
          valA = a.executionTimeMs;
          valB = b.executionTimeMs;
        } else if (sortBy === 'confidence') {
          valA = a.decisionConfidence;
          valB = b.decisionConfidence;
        }
        return sortOrder === 'desc' ? valB - valA : valA - valB;
      });
  }, [traces, searchTerm, statusFilter, typeFilter, sortBy, sortOrder]);

  const getStatusBadge = (status: DecisionStatus) => {
    switch (status) {
      case 'APPROVED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            <CheckCircle className="w-3.5 h-3.5" /> Approved
          </span>
        );
      case 'REJECTED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/30">
            <XCircle className="w-3.5 h-3.5" /> Rejected
          </span>
        );
      case 'FLAGGED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
            <AlertTriangle className="w-3.5 h-3.5" /> Flagged
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-sky-500/20 text-sky-300 border border-sky-500/30">
            <HelpCircle className="w-3.5 h-3.5" /> Manual Review
          </span>
        );
    }
  };

  const exportResultsCsv = () => {
    if (traces.length === 0) return;
    const headers = 'Claim Number,Policyholder,Type,Amount,Status,Confidence,Summary Reason,Triggered Rules\n';
    const rows = filteredTraces
      .map(
        (t) =>
          `"${t.claimNumber}","${t.policyHolderName}","${t.claimType}",${t.totalAmount},"${t.status}",${(t.decisionConfidence * 100).toFixed(0)}%,"${t.summaryReason.replace(/"/g, '""')}","${t.triggeredRules.map((r) => r.ruleName).join('; ')}"`
      )
      .join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `claims_decision_audit_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Metrics Banner */}
      {traces.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg">
            <span className="text-[11px] font-semibold uppercase text-slate-400">Total Processed</span>
            <div className="text-xl font-bold text-white mt-1">{stats.total}</div>
            <span className="text-[10px] text-slate-500">Claims in matrix</span>
          </div>

          <div className="bg-slate-900 border border-emerald-900/30 rounded-xl p-4 shadow-lg">
            <span className="text-[11px] font-semibold uppercase text-emerald-400 flex items-center gap-1">
              <CheckCircle className="w-3.5 h-3.5" /> Auto-Approved
            </span>
            <div className="text-xl font-bold text-emerald-300 mt-1">{stats.approved}</div>
            <span className="text-[10px] text-emerald-500/80">{stats.approvalRate}% rate</span>
          </div>

          <div className="bg-slate-900 border border-rose-900/30 rounded-xl p-4 shadow-lg">
            <span className="text-[11px] font-semibold uppercase text-rose-400 flex items-center gap-1">
              <XCircle className="w-3.5 h-3.5" /> Auto-Rejected
            </span>
            <div className="text-xl font-bold text-rose-300 mt-1">{stats.rejected}</div>
            <span className="text-[10px] text-rose-500/80">
              {stats.total ? (((stats.rejected as number) / (stats.total as number)) * 100).toFixed(0) : 0}% rate
            </span>
          </div>

          <div className="bg-slate-900 border border-amber-900/30 rounded-xl p-4 shadow-lg">
            <span className="text-[11px] font-semibold uppercase text-amber-400 flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" /> Flagged / Review
            </span>
            <div className="text-xl font-bold text-amber-300 mt-1">
              {(stats.flagged as number) + (stats.manual as number)}
            </div>
            <span className="text-[10px] text-amber-500/80">Requires Adjuster</span>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg">
            <span className="text-[11px] font-semibold uppercase text-slate-400 flex items-center gap-1">
              <DollarSign className="w-3.5 h-3.5 text-cyan-400" /> Payout Value
            </span>
            <div className="text-xl font-bold text-cyan-300 mt-1">
              ${(stats.approvedAmount as number).toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </div>
            <span className="text-[10px] text-slate-500">
              of ${(stats.totalAmount as number).toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </span>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg">
            <span className="text-[11px] font-semibold uppercase text-slate-400 flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 text-yellow-400" /> Avg Engine Latency
            </span>
            <div className="text-xl font-bold text-white mt-1">{stats.avgLatency} ms</div>
            <span className="text-[10px] text-emerald-400">Sub-millisecond AST</span>
          </div>
        </div>
      )}

      {/* Main Results Table Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        {/* Table Top Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-800">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            {/* Search */}
            <div className="relative min-w-[240px] max-w-sm flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search claim #, policyholder, reason..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700/80 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
              />
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-700/80 rounded-xl p-1 text-xs">
              {(['ALL', 'APPROVED', 'REJECTED', 'FLAGGED', 'MANUAL_REVIEW'] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                    statusFilter === st
                      ? 'bg-slate-800 text-white shadow-sm font-semibold'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {st === 'MANUAL_REVIEW' ? 'REVIEW' : st}
                </button>
              ))}
            </div>

            {/* Type Filter */}
            {availableTypes.length > 0 && (
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:ring-1 focus:ring-cyan-500"
              >
                <option value="ALL">All Claim Types</option>
                {availableTypes.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={exportResultsCsv}
              disabled={traces.length === 0}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white rounded-xl text-xs font-medium transition-colors disabled:opacity-40"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          </div>
        </div>

        {/* Results Matrix */}
        {filteredTraces.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-slate-800 rounded-xl text-slate-500 text-sm space-y-2">
            <SlidersHorizontal className="w-8 h-8 mx-auto text-slate-600 mb-2" />
            <p className="text-white font-medium">No evaluation decisions found</p>
            <p className="text-xs text-slate-400">
              Upload claims in the Ingestion tab or adjust your filter query above.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/60">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/90 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3">Claim & Holder</th>
                  <th className="px-4 py-3">Type</th>
                  <th
                    className="px-4 py-3 cursor-pointer hover:text-cyan-400"
                    onClick={() => {
                      setSortBy('amount');
                      setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
                    }}
                  >
                    Amount ↕
                  </th>
                  <th className="px-4 py-3">Decision Status</th>
                  <th className="px-4 py-3">Reason / Triggered Rule</th>
                  <th className="px-4 py-3">Confidence</th>
                  <th className="px-4 py-3 text-right">Audit Trace</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {filteredTraces.map((trace) => (
                  <tr
                    key={trace.claimId}
                    onClick={() => setSelectedTrace(trace)}
                    className="hover:bg-slate-800/40 cursor-pointer transition-colors group"
                  >
                    <td className="px-4 py-3">
                      <div className="font-mono font-bold text-cyan-400 group-hover:text-cyan-300">
                        {trace.claimNumber}
                      </div>
                      <div className="text-xs text-slate-300 font-sans">{trace.policyHolderName}</div>
                    </td>

                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded bg-slate-800/90 text-slate-300 border border-slate-700/60 text-[11px]">
                        {trace.claimType}
                      </span>
                    </td>

                    <td className="px-4 py-3 font-mono font-semibold text-emerald-400">
                      ${trace.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>

                    <td className="px-4 py-3">{getStatusBadge(trace.status)}</td>

                    <td className="px-4 py-3 max-w-sm truncate text-slate-300 text-xs">
                      {trace.summaryReason}
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <div className="w-12 bg-slate-800 rounded-full h-1.5 overflow-hidden">
                          <div
                            className="bg-cyan-500 h-full rounded-full"
                            style={{ width: `${trace.decisionConfidence * 100}%` }}
                          />
                        </div>
                        <span className="font-mono text-[11px] text-slate-400">
                          {(trace.decisionConfidence * 100).toFixed(0)}%
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedTrace(trace);
                        }}
                        className="inline-flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300 bg-cyan-950/40 hover:bg-cyan-900/40 border border-cyan-800/40 px-3 py-1.5 rounded-lg transition-all"
                      >
                        Inspect Trace
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* RULE TRACE SLIDE-OVER DRAWER */}
      {selectedTrace && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-2xl bg-slate-900 border-l border-slate-800 shadow-2xl flex flex-col text-slate-100 overflow-hidden">
              
              {/* Drawer Header */}
              <div className="p-6 border-b border-slate-800 bg-slate-900/90 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2.5 bg-gradient-to-tr from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 rounded-xl text-cyan-400">
                    <ShieldAlert className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-white font-mono">
                        {selectedTrace.claimNumber}
                      </h3>
                      {getStatusBadge(selectedTrace.status)}
                    </div>
                    <p className="text-xs text-slate-400 font-sans">
                      Policyholder: <strong className="text-white">{selectedTrace.policyHolderName}</strong> ({selectedTrace.claimType})
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedTrace(null)}
                  className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Body */}
              <div className="p-6 overflow-y-auto flex-1 space-y-6">
                
                {/* Summary Reason Card */}
                <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Decision Summary & Outcome
                  </span>
                  <p className="text-sm font-medium text-white leading-relaxed">
                    {selectedTrace.summaryReason}
                  </p>
                  <div className="flex items-center gap-4 text-xs text-slate-400 pt-2 border-t border-slate-800/80">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-cyan-400" /> Latency:{' '}
                      <strong className="text-white">{selectedTrace.executionTimeMs} ms</strong>
                    </span>
                    <span className="flex items-center gap-1">
                      <TrendingUp className="w-3.5 h-3.5 text-emerald-400" /> Confidence:{' '}
                      <strong className="text-white">
                        {(selectedTrace.decisionConfidence * 100).toFixed(0)}%
                      </strong>
                    </span>
                  </div>
                </div>

                {/* Triggered Rules Section */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2">
                    <Zap className="w-4 h-4" /> Evaluated Rules Breakdown ({selectedTrace.allEvaluations.length})
                  </h4>

                  {selectedTrace.allEvaluations.map((evalLog, idx) => (
                    <div
                      key={idx}
                      className={`p-4 rounded-xl border transition-all ${
                        evalLog.matched
                          ? 'bg-slate-800/60 border-cyan-500/50 shadow-md'
                          : 'bg-slate-950/40 border-slate-800/60 opacity-70'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${
                              evalLog.matched
                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                                : 'bg-slate-800 text-slate-500'
                            }`}
                          >
                            {evalLog.matched ? '✓' : '✗'}
                          </span>
                          <span className="text-xs font-semibold text-white">
                            {evalLog.ruleName}
                          </span>
                        </div>

                        <span
                          className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded ${
                            evalLog.matched
                              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                              : 'bg-slate-800 text-slate-500'
                          }`}
                        >
                          Action: {evalLog.action} (Priority #{evalLog.priority})
                        </span>
                      </div>

                      {/* Conditions list */}
                      <div className="space-y-1.5 mt-3">
                        {evalLog.conditionsEvaluated.map((ce, cIdx) => (
                          <div
                            key={cIdx}
                            className={`text-xs font-mono p-2 rounded-lg border flex items-center justify-between ${
                              ce.passed
                                ? 'bg-emerald-950/20 border-emerald-800/40 text-emerald-300'
                                : 'bg-rose-950/20 border-rose-900/40 text-rose-300'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span>{ce.passed ? '✓' : '✗'}</span>
                              <span>
                                {ce.condition.field}{' '}
                                <strong className="text-slate-200">
                                  {ce.condition.operator}
                                </strong>{' '}
                                {JSON.stringify(ce.condition.value)}
                              </span>
                            </div>

                            <span className="text-slate-400 text-[11px]">
                              Actual: <strong className="text-white">{String(ce.actualValue)}</strong>
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Claim Snapshot Payload */}
                {selectedTrace.claimSnapshot && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                      <FileJson className="w-4 h-4" /> Ingested Claim Payload
                    </h4>
                    <pre className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-[11px] font-mono text-cyan-300 overflow-x-auto">
                      {JSON.stringify(selectedTrace.claimSnapshot, null, 2)}
                    </pre>
                  </div>
                )}
              </div>

              {/* Drawer Footer */}
              <div className="p-4 bg-slate-900 border-t border-slate-800 flex items-center justify-between">
                <button
                  onClick={() => setSelectedTrace(null)}
                  className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
                >
                  Close Trace View
                </button>

                <button
                  onClick={() => {
                    const blob = new Blob([JSON.stringify(selectedTrace, null, 2)], {
                      type: 'application/json',
                    });
                    const link = document.createElement('a');
                    link.href = URL.createObjectURL(blob);
                    link.setAttribute('download', `trace_${selectedTrace.claimNumber}.json`);
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white rounded-xl text-xs font-medium transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download Audit JSON
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
