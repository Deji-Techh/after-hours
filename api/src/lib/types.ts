import type { SessionInfo } from "./session";

export type Stance = "act" | "watch" | "stand_down";

export interface EvidenceEntry {
  source: string;
  endpoint: string;
  params: Record<string, string | number>;
  fetchedAt: string;
  raw: string;
}

export type EvidenceMap = Record<string, EvidenceEntry>;

export interface RadarRow {
  id: string;
  symbol: string;
  name: string;
  tokenId: string;
  mint: string;
  price: number;
  reference: number | null;
  referenceKind: string;
  referenceSource: string;
  implied: number | null;
  trackingError: number | null;
  residual: number | null;
  beta: number;
  execPrice: number | null;
  execImpact: number | null;
  liquidity: number;
  volume24h: number;
  confidence: number;
  stance: Stance;
  assetType: string;
  image: string;
  evidence: EvidenceMap;
  updatedAt: string;
}

export interface BriefCitation {
  id: string;
  label: string;
  value?: string;
}

export interface BriefContent {
  content: string;
  citations: BriefCitation[];
  model: string;
  groundingScore: number;
  status: string;
  createdAt?: string;
}

export interface SignalInsert {
  assetId: string;
  kind: string;
  severity: string;
  stance: Stance;
  headline: string;
  metrics: Record<string, unknown>;
  evidence: EvidenceMap;
}

export interface SignalRow {
  id: number;
  runId: number;
  assetId: string;
  symbol?: string;
  kind: string;
  severity: string;
  stance: Stance;
  headline: string;
  metrics: Record<string, unknown>;
  evidence: EvidenceMap;
  createdAt: string;
}

export interface RunRow {
  id: number;
  startedAt: string;
  finishedAt: string | null;
  status: string;
  mode: string;
  assetsScanned: number;
  signalsFound: number;
  durationMs: number | null;
  error: string | null;
}

export interface Summary {
  scanned: number;
  executable: number;
  signals: number;
}

export interface Policy {
  residualAct: number;
  residualWatch: number;
  minLiquidity: number;
  maxExec: number;
  minConfidence: number;
}

export const POLICY: Policy = {
  residualAct: 2,
  residualWatch: 1,
  minLiquidity: 1_000_000,
  maxExec: 0.3,
  minConfidence: 65,
};

export interface RadarPayload {
  runId: number;
  rows: RadarRow[];
  session: SessionInfo;
  summary: Summary;
  runs: RunRow[];
  brief: BriefContent | null;
  lastScanAt: string;
  nextRunAt: string;
  universeCount: number;
  policy: Policy;
  refreshing: boolean;
}

export interface AgentPayload extends RadarPayload {
  signals: SignalRow[];
}

export interface QuoteInfo {
  size: number;
  price: number | null;
  impact: number | null;
  routes: number;
  fetchedAt: string;
}

export interface SnapshotHistory {
  takenAt: string;
  tokenPrice: number | null;
  implied: number | null;
  residual: number | null;
  confidence: number | null;
}

export interface AssetPayload {
  row: RadarRow;
  history: [number, number][];
  quotes: QuoteInfo[];
  brief: BriefContent | null;
  session: SessionInfo;
  snapshots: SnapshotHistory[];
}

export interface TapeItem {
  symbol: string;
  price: number | null;
  changePct: number | null;
  status: string;
  source: "cnbc" | "nasdaq";
}

export interface TapePayload {
  items: TapeItem[];
  session: SessionInfo;
  lastScanAt: string | null;
  nextRunAt: string | null;
}

export interface RunResult {
  runId: number;
  rows: RadarRow[];
  signals: SignalInsert[];
  brief: BriefContent;
  universeCount: number;
  durationMs: number;
}
