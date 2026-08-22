export type RuleAction = 'APPROVE' | 'REJECT' | 'FLAG' | 'MANUAL_REVIEW';

export type RuleConditionOperator =
  | 'EQUALS'
  | 'NOT_EQUALS'
  | 'GREATER_THAN'
  | 'LESS_THAN'
  | 'GREATER_THAN_OR_EQUAL'
  | 'LESS_THAN_OR_EQUAL'
  | 'CONTAINS'
  | 'IN'
  | 'BETWEEN';

export interface RuleCondition {
  field: string;
  operator: RuleConditionOperator;
  value: string | number | boolean | (string | number)[];
}

export interface Rule {
  id: string;
  name: string;
  description?: string;
  naturalLanguageText?: string;
  conditions: RuleCondition[];
  action: RuleAction;
  priority: number; // Lower number = higher priority
  active: boolean;
  confidenceScore?: number; // 0.0 - 1.0 (from LLM parsing)
  parsedAt?: string;
}

export interface ClaimItem {
  itemCode?: string;
  description: string;
  amount: number;
  category?: string;
}

export interface Claim {
  id: string;
  claimNumber: string;
  policyHolderName: string;
  policyNumber: string;
  claimType: 'Health' | 'Auto' | 'Property' | 'Travel' | 'General' | string;
  amount: number;
  submissionDate: string;
  diagnosisOrReason?: string;
  items?: ClaimItem[];
  riskScore?: number; // 0 - 100
  priorAuthorization?: boolean;
  policyAgeDays?: number;
  metadata?: Record<string, any>;
}

export type DecisionStatus = 'APPROVED' | 'REJECTED' | 'FLAGGED' | 'MANUAL_REVIEW';

export interface ConditionEvaluation {
  condition: RuleCondition;
  actualValue: any;
  passed: boolean;
}

export interface RuleEvaluationLog {
  ruleId: string;
  ruleName: string;
  matched: boolean;
  action: RuleAction;
  priority: number;
  reason: string;
  conditionsEvaluated: ConditionEvaluation[];
}

export interface DecisionTrace {
  claimId: string;
  claimNumber: string;
  policyHolderName: string;
  claimType: string;
  status: DecisionStatus;
  totalAmount: number;
  timestamp: string;
  summaryReason: string;
  triggeredRules: RuleEvaluationLog[];
  allEvaluations: RuleEvaluationLog[];
  decisionConfidence: number; // 0.0 - 1.0
  executionTimeMs: number;
  llmNotes?: string;
  claimSnapshot?: Claim;
}

export interface BatchEvaluationSummary {
  totalClaims: number;
  approvedCount: number;
  rejectedCount: number;
  flaggedCount: number;
  manualReviewCount: number;
  totalAmount: number;
  averageExecutionTimeMs: number;
}

export interface RuleParseResult {
  rules: Rule[];
  rawJson: string;
  explanation?: string;
  model?: string;
}

export interface SystemStatus {
  backendConnected: boolean;
  llmStatus: 'ready' | 'offline' | 'degraded';
  activeRulesCount: number;
}
