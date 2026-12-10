export type Stance = "act" | "watch" | "stand_down";
export type SessionState = "open" | "pre" | "after" | "closed" | "weekend";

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

export interface Brief {
  content: string;
  citations: BriefCitation[];
  model: string;
  groundingScore: number;
  status: string;
  createdAt?: string;
}

export interface Signal {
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

export interface Run {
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

export interface Session {
  state: SessionState;
  label: string;
  nowUtc: string;
  nowEt: string;
  marketDate: string;
  nextOpenUtc: string;
  nextOpenLabel: string;
  nextOpenInMinutes: number;
  isWeekend: boolean;
  boundaries: { pre: number; open: number; close: number; afterEnd: number };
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

export interface RadarPayload {
  runId: number;
  rows: RadarRow[];
  session: Session;
  summary: Summary;
  runs: Run[];
  brief: Brief | null;
  lastScanAt: string;
  nextRunAt: string;
  universeCount: number;
  policy: Policy;
  refreshing: boolean;
}

export interface AgentPayload extends RadarPayload {
  signals: Signal[];
}

export interface Quote {
  size: number;
  price: number | null;
  impact: number | null;
  routes: number;
  fetchedAt: string;
}

export interface SnapshotPoint {
  takenAt: string;
  tokenPrice: number | null;
  implied: number | null;
  residual: number | null;
  confidence: number | null;
}

export interface AssetPayload {
  row: RadarRow;
  history: [number, number][];
  quotes: Quote[];
  brief: Brief | null;
  session: Session;
  snapshots: SnapshotPoint[];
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
  session: Session;
  lastScanAt: string | null;
  nextRunAt: string | null;
}
