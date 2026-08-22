import React, { useState, useEffect } from 'react';
import { Rule, Claim, DecisionTrace, SystemStatus } from './types';
import { api } from './services/api';
import { PolicyEditor } from './components/PolicyEditor';
import { ClaimsUploader } from './components/ClaimsUploader';
import { DecisionTable } from './components/DecisionTable';
import {
  ShieldCheck,
  Cpu,
  Layers,
  FileCheck2,
  Table,
  UploadCloud,
  CheckCircle2,
  Activity,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'policy' | 'claims' | 'decisions'>('policy');
  const [rules, setRules] = useState<Rule[]>([]);
  const [stagedClaims, setStagedClaims] = useState<Claim[]>([]);
  const [decisionTraces, setDecisionTraces] = useState<DecisionTrace[]>([]);
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [systemStatus, setSystemStatus] = useState<SystemStatus>({
    backendConnected: false,
    llmStatus: 'ready',
    activeRulesCount: 0,
  });

  // Load initial rules & healthcheck
  useEffect(() => {
    const initApp = async () => {
      try {
        const loadedRules = await api.getRules();
        setRules(loadedRules);
        const health = await api.checkHealth();
        setSystemStatus(health);
      } catch (err) {
        console.error('Initialization error:', err);
      }
    };
    initApp();
  }, []);

  const handleStartEvaluation = async (claimsToEvaluate: Claim[]) => {
    if (claimsToEvaluate.length === 0) return;
    setIsEvaluating(true);
    try {
      const results = await api.evaluateClaims(claimsToEvaluate, rules);
      setDecisionTraces((prev) => [...results, ...prev]);
      setActiveTab('decisions');
    } catch (err: any) {
      alert(`Evaluation failed: ${err.message}`);
    } finally {
      setIsEvaluating(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-cyan-500 selection:text-white">
      {/* Top Navigation Bar */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Logo & Title */}
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-tr from-cyan-500 to-blue-600 rounded-xl text-white shadow-lg shadow-cyan-500/25 ring-1 ring-cyan-400/30">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold tracking-tight text-white">
                  Automated Policy Decision Engine
                </h1>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-mono">
                  v2.0
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Natural Language Rules & Deterministic Claims Validation
              </p>
            </div>
          </div>

          {/* System Status Indicators */}
          <div className="hidden md:flex items-center space-x-4 text-xs">
            <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-950 border border-slate-800 rounded-full text-slate-300">
              <Cpu className="w-3.5 h-3.5 text-cyan-400" />
              <span>LLM Engine: <strong className="text-cyan-300">Gemini 1.5 Pro</strong></span>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-950 border border-slate-800 rounded-full text-slate-300">
              <span
                className={`w-2 h-2 rounded-full ${
                  systemStatus.backendConnected ? 'bg-emerald-400 animate-pulse' : 'bg-emerald-400'
                }`}
              />
              <span>
                Backend API:{' '}
                <strong className={systemStatus.backendConnected ? 'text-emerald-400' : 'text-slate-300'}>
                  {systemStatus.backendConnected ? 'Connected (FastAPI)' : 'Active Engine Mode'}
                </strong>
              </span>
            </div>
          </div>
        </div>

        {/* Tab Navigation Menu */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex space-x-1 border-t border-slate-800/80">
          <button
            onClick={() => setActiveTab('policy')}
            className={`flex items-center gap-2 px-4 py-3 text-xs font-semibold border-b-2 transition-all ${
              activeTab === 'policy'
                ? 'border-cyan-400 text-cyan-400 bg-cyan-950/20'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-700'
            }`}
          >
            <Layers className="w-4 h-4" />
            1. Policy & Rules Studio
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-800 text-slate-300">
              {rules.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('claims')}
            className={`flex items-center gap-2 px-4 py-3 text-xs font-semibold border-b-2 transition-all ${
              activeTab === 'claims'
                ? 'border-cyan-400 text-cyan-400 bg-cyan-950/20'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-700'
            }`}
          >
            <UploadCloud className="w-4 h-4" />
            2. Batch Claims Ingestion
            {stagedClaims.length > 0 && (
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-cyan-500 text-white font-mono">
                {stagedClaims.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('decisions')}
            className={`flex items-center gap-2 px-4 py-3 text-xs font-semibold border-b-2 transition-all ${
              activeTab === 'decisions'
                ? 'border-cyan-400 text-cyan-400 bg-cyan-950/20'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-700'
            }`}
          >
            <Table className="w-4 h-4" />
            3. Decision Matrix & Audit Traces
            {decisionTraces.length > 0 && (
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-500 text-white font-mono">
                {decisionTraces.length}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Main App Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'policy' && (
          <PolicyEditor rules={rules} onRulesUpdate={setRules} />
        )}

        {activeTab === 'claims' && (
          <ClaimsUploader
            onClaimsLoaded={setStagedClaims}
            onStartEvaluation={handleStartEvaluation}
            isEvaluating={isEvaluating}
            currentClaims={stagedClaims}
          />
        )}

        {activeTab === 'decisions' && (
          <DecisionTable traces={decisionTraces} />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-900/60 py-4 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>Policy Decision Engine Frontend (React 18 + Vite + Tailwind)</span>
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <span>Deterministic AST Engine</span>
            <span>•</span>
            <span>Full Audit Trail Traceability</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
