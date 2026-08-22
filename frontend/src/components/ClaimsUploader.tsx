import React, { useState, useRef } from 'react';
import Papa from 'papaparse';
import { Claim } from '../types';
import {
  UploadCloud,
  FileSpreadsheet,
  FileCode,
  CheckCircle2,
  AlertCircle,
  Play,
  Trash2,
  Download,
  FolderOpen,
  Sparkles,
} from 'lucide-react';

interface ClaimsUploaderProps {
  onClaimsLoaded: (claims: Claim[]) => void;
  onStartEvaluation: (claims: Claim[]) => void;
  isEvaluating: boolean;
  currentClaims: Claim[];
}

const SAMPLE_CLAIMS: Claim[] = [
  {
    id: 'CLM-9001',
    claimNumber: 'CLM-2024-9001',
    policyHolderName: 'Eleanor Vance',
    policyNumber: 'POL-HLTH-8821',
    claimType: 'Health',
    amount: 32000.0,
    submissionDate: '2024-05-12',
    diagnosisOrReason: 'Major emergency spinal fusion and rehabilitation',
    priorAuthorization: false,
    policyAgeDays: 140,
    riskScore: 84,
  },
  {
    id: 'CLM-9002',
    claimNumber: 'CLM-2024-9002',
    policyHolderName: 'Marcus Aurelius Sterling',
    policyNumber: 'POL-AUTO-1092',
    claimType: 'Auto',
    amount: 1150.0,
    submissionDate: '2024-05-14',
    diagnosisOrReason: 'Minor windshield crack replacement',
    priorAuthorization: true,
    policyAgeDays: 280,
    riskScore: 12,
  },
  {
    id: 'CLM-9003',
    claimNumber: 'CLM-2024-9003',
    policyHolderName: 'Sophia Lin',
    policyNumber: 'POL-PROP-5541',
    claimType: 'Property',
    amount: 8750.0,
    submissionDate: '2024-05-15',
    diagnosisOrReason: 'Basement pipe burst water damage',
    priorAuthorization: false,
    policyAgeDays: 18,
    riskScore: 72,
  },
  {
    id: 'CLM-9004',
    claimNumber: 'CLM-2024-9004',
    policyHolderName: 'David K. Hoffman',
    policyNumber: 'POL-HLTH-3319',
    claimType: 'Health',
    amount: 620.0,
    submissionDate: '2024-05-16',
    diagnosisOrReason: 'Routine preventative annual physical checkup & labs',
    priorAuthorization: true,
    policyAgeDays: 450,
    riskScore: 8,
  },
  {
    id: 'CLM-9005',
    claimNumber: 'CLM-2024-9005',
    policyHolderName: 'Clara Oswald',
    policyNumber: 'POL-AUTO-7732',
    claimType: 'Auto',
    amount: 4500.0,
    submissionDate: '2024-05-16',
    diagnosisOrReason: 'Rear bumper collision repair',
    priorAuthorization: false,
    policyAgeDays: 22,
    riskScore: 68,
  },
];

export const ClaimsUploader: React.FC<ClaimsUploaderProps> = ({
  onClaimsLoaded,
  onStartEvaluation,
  isEvaluating,
  currentClaims,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = (file: File) => {
    setErrorMsg(null);
    setFileName(file.name);

    if (file.name.endsWith('.csv')) {
      Papa.parse(file, {
        header: true,
        dynamicTyping: true,
        skipEmptyLines: true,
        complete: (results) => {
          try {
            const parsedClaims: Claim[] = results.data.map((row: any, idx: number) => ({
              id: row.id || `CLM-CSV-${idx + 100}`,
              claimNumber: row.claimNumber || row.claim_number || `CLM-${Date.now()}-${idx}`,
              policyHolderName: row.policyHolderName || row.policy_holder || 'Unknown Holder',
              policyNumber: row.policyNumber || row.policy_number || 'POL-GEN',
              claimType: row.claimType || row.claim_type || 'General',
              amount: parseFloat(row.amount || row.claim_amount || 0),
              submissionDate: row.submissionDate || row.date || new Date().toISOString().split('T')[0],
              diagnosisOrReason: row.diagnosisOrReason || row.reason || row.description || '',
              priorAuthorization:
                typeof row.priorAuthorization === 'boolean'
                  ? row.priorAuthorization
                  : String(row.priorAuthorization).toLowerCase() === 'true',
              policyAgeDays: parseInt(row.policyAgeDays || row.policy_age_days || '90', 10),
              riskScore: parseInt(row.riskScore || row.risk_score || '30', 10),
            }));

            if (parsedClaims.length === 0) {
              setErrorMsg('No valid claim rows could be parsed from the CSV.');
              return;
            }
            onClaimsLoaded(parsedClaims);
          } catch (e: any) {
            setErrorMsg(`CSV schema parsing error: ${e.message}`);
          }
        },
        error: (err) => {
          setErrorMsg(`Failed to parse CSV: ${err.message}`);
        },
      });
    } else if (file.name.endsWith('.json')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const json = JSON.parse(e.target?.result as string);
          const claimList = Array.isArray(json) ? json : json.claims || [json];
          onClaimsLoaded(claimList);
        } catch (err: any) {
          setErrorMsg(`Invalid JSON file: ${err.message}`);
        }
      };
      reader.readAsText(file);
    } else {
      setErrorMsg('Please upload a .CSV or .JSON file containing claims.');
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleDownloadSampleCsv = () => {
    const csvContent =
      'id,claimNumber,policyHolderName,policyNumber,claimType,amount,submissionDate,priorAuthorization,policyAgeDays,riskScore,diagnosisOrReason\n' +
      'CLM-101,CLM-2024-101,Jane Doe,POL-9812,Health,12500,2024-05-10,false,45,65,Emergency Room appendectomy\n' +
      'CLM-102,CLM-2024-102,John Smith,POL-3321,Auto,850,2024-05-11,true,180,15,Side mirror replacement\n' +
      'CLM-103,CLM-2024-103,Alice Walker,POL-4411,Property,29000,2024-05-12,false,12,88,Roof collapse storm damage';

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', 'claims_batch_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const totalLoadedAmount = currentClaims.reduce((acc, c) => acc + (c.amount || 0), 0);

  return (
    <div className="space-y-6">
      {/* Upload Zone Container */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <UploadCloud className="w-5 h-5 text-cyan-400" /> Batch Claims Ingestion
            </h3>
            <p className="text-xs text-slate-400">
              Upload CSV or JSON files with claim batches for automated policy decisioning.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setFileName('sample_synthetic_batch.json');
                onClaimsLoaded(SAMPLE_CLAIMS);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-cyan-950/60 hover:bg-cyan-900/60 border border-cyan-800/60 text-cyan-300 rounded-xl text-xs font-medium transition-all"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Load Demo Batch (5 Claims)
            </button>

            <button
              onClick={handleDownloadSampleCsv}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white rounded-xl text-xs font-medium transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Download CSV Template
            </button>
          </div>
        </div>

        {/* Drag & Drop Zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-200 ${
            isDragging
              ? 'border-cyan-400 bg-cyan-950/20 scale-[1.01]'
              : 'border-slate-700/80 hover:border-cyan-500/60 bg-slate-950/50 hover:bg-slate-950/80'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.json"
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                processFile(e.target.files[0]);
              }
            }}
          />

          <div className="flex flex-col items-center justify-center space-y-3">
            <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl text-cyan-400 shadow-inner">
              <FolderOpen className="w-8 h-8 animate-bounce" />
            </div>

            <div className="space-y-1">
              <p className="text-sm font-semibold text-white">
                Drag and drop your batch file here, or{' '}
                <span className="text-cyan-400 hover:underline">browse computer</span>
              </p>
              <p className="text-xs text-slate-500">
                Supports CSV (comma-delimited) and JSON payload structures
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2 text-[11px] text-slate-400">
              <span className="flex items-center gap-1 bg-slate-900 px-2.5 py-1 rounded-md border border-slate-800">
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" /> .CSV
              </span>
              <span className="flex items-center gap-1 bg-slate-900 px-2.5 py-1 rounded-md border border-slate-800">
                <FileCode className="w-3.5 h-3.5 text-amber-400" /> .JSON
              </span>
            </div>
          </div>
        </div>

        {errorMsg && (
          <div className="p-3 bg-rose-950/30 border border-rose-900/60 rounded-xl text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>

      {/* Claims Batch Staging Table */}
      {currentClaims.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-slate-800 rounded-xl text-cyan-400">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white flex items-center gap-2">
                  Staged Batch Queue ({currentClaims.length} Claims)
                  {fileName && (
                    <span className="text-xs font-mono text-slate-400 font-normal">
                      [{fileName}]
                    </span>
                  )}
                </h4>
                <p className="text-xs text-slate-400">
                  Total Batch Value:{' '}
                  <strong className="text-emerald-400">
                    ${totalLoadedAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </strong>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => onClaimsLoaded([])}
                className="flex items-center gap-1 px-3 py-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-xl text-xs transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" /> Clear
              </button>

              <button
                onClick={() => onStartEvaluation(currentClaims)}
                disabled={isEvaluating}
                className="flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-emerald-500/20 disabled:opacity-50 transition-all transform active:scale-95"
              >
                {isEvaluating ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Executing Policy Engine...
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    Run Decision Engine on Batch ({currentClaims.length})
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Staging Data Grid */}
          <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/60 max-h-72 overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/90 text-slate-400 uppercase text-[10px] tracking-wider sticky top-0 border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3">Claim #</th>
                  <th className="px-4 py-3">Policyholder</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Prior Auth</th>
                  <th className="px-4 py-3">Policy Age</th>
                  <th className="px-4 py-3">Risk Score</th>
                  <th className="px-4 py-3">Reason / Diagnosis</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono text-slate-300">
                {currentClaims.map((claim) => (
                  <tr key={claim.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-4 py-2.5 font-semibold text-cyan-400">{claim.claimNumber}</td>
                    <td className="px-4 py-2.5 font-sans text-white">{claim.policyHolderName}</td>
                    <td className="px-4 py-2.5">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 text-[11px]">
                        {claim.claimType}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 font-semibold text-emerald-400">
                      ${claim.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-2.5">
                      {claim.priorAuthorization ? (
                        <span className="text-emerald-400">Yes</span>
                      ) : (
                        <span className="text-slate-500">No</span>
                      )}
                    </td>
                    <td className="px-4 py-2.5">{claim.policyAgeDays ?? 'N/A'} d</td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`font-semibold ${
                          (claim.riskScore || 0) > 60
                            ? 'text-rose-400'
                            : (claim.riskScore || 0) > 30
                            ? 'text-amber-400'
                            : 'text-emerald-400'
                        }`}
                      >
                        {claim.riskScore ?? 0}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 font-sans text-slate-400 truncate max-w-xs">
                      {claim.diagnosisOrReason || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
