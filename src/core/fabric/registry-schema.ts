/**
 * Skill Fabric Registry Schema
 * Defines the structure for the curated skill registry.
 */

/** Trust tier for a registry entry */
export type FabricTier = 'official' | 'verified' | 'community';

/** Certification level for a registry entry */
export type CertificationLevel = 'none' | 'rejected' | 'scanned' | 'verified' | 'certified';

/** Trust label identifier */
export type TrustLabelId = string;

/** Certification record for a registry entry */
export interface CertificationRecord {
  /** Certification level */
  level: CertificationLevel;
  /** Certification method */
  method: string;
  /** Version certified */
  version: string;
  /** Content hash at time of certification */
  contentHash: string;
  /** ISO timestamp of certification */
  certifiedAt: string;
  /** Optional numeric score (0-100) */
  score?: number;
}

/** Trust label applied to an entry */
export interface TrustLabel {
  /** Label identifier */
  id: TrustLabelId;
  /** ISO timestamp when applied */
  appliedAt: string;
  /** Who/what applied the label */
  appliedBy: string;
  /** Optional additional metadata */
  metadata?: Record<string, unknown>;
}

/** Severity level for a security finding */
export type FindingSeverity = 'critical' | 'high' | 'medium' | 'low' | 'info';

/** Security scan record stored on an entry */
export interface SecurityScanRecord {
  /** ISO timestamp of scan */
  scannedAt: string;
  /** Scanner version */
  scannerVersion: string;
  /** Number of patterns checked */
  patternsChecked: number;
  /** Whether the scan passed */
  passed: boolean;
  /** Count of findings by severity */
  findingCounts: Record<FindingSeverity, number>;
  /** Version of the skill scanned */
  skillVersion: string;
  /** Content hash of the skill at scan time */
  contentHash: string;
  /** Optional LLM judge verdict */
  judgeVerdict?: string;
  /** Optional LLM judge score */
  judgeScore?: number;
}

/** Contradiction between two skills */
export interface ContradictionRecord {
  /** Type of contradiction */
  type: 'behavioral' | 'configuration' | 'scope';
  /** Severity of the contradiction */
  severity: FindingSeverity;
  /** Name of the conflicting skill */
  conflictingSkill: string;
  /** Human-readable description */
  description: string;
  /** ISO timestamp when detected */
  detectedAt: string;
  /** Whether the contradiction has been acknowledged */
  acknowledged?: boolean;
}

/** A single skill within a plugin */
export interface FabricSkillEntry {
  /** Skill name (e.g., "component-generate") */
  name: string;
  /** Human-readable description */
  description: string;
  /** Tags for search/filtering */
  tags: string[];
  /** Certification info for this skill (optional) */
  certification?: CertificationRecord;
  /** Trust labels for this skill (optional) */
  trustLabels?: TrustLabel[];
  /** Contradictions with other skills (optional) */
  contradictions?: ContradictionRecord[];
  /** Declared permissions this skill requires (optional) */
  declaredPermissions?: string[];
  /** Declared scope of this skill (optional) */
  declaredScope?: string;
}

/** A plugin entry in the Fabric registry */
export interface FabricRegistryEntry {
  /** Plugin name (e.g., "sw-frontend") */
  name: string;
  /** Human-readable display name */
  displayName: string;
  /** Plugin description */
  description: string;
  /** Author name or org */
  author: string;
  /** Trust tier */
  tier: FabricTier;
  /** Current version */
  version: string;
  /** Search tags */
  tags: string[];
  /** Individual skills provided by this plugin */
  skills: FabricSkillEntry[];
  /** Whether compatible with Agent Skills standard */
  agentSkillsCompat: boolean;
  /** Repository URL (optional) */
  repository?: string;
  /** Homepage URL (optional) */
  homepage?: string;
  /** Minimum SpecWeave version required */
  minSpecweaveVersion?: string;
  /** Certification record (optional) */
  certification?: CertificationRecord;
  /** Trust labels applied to this entry (optional) */
  trustLabels?: TrustLabel[];
  /** Security scan history (optional, newest first) */
  scanHistory?: SecurityScanRecord[];
  /** Known contradictions with other plugins (optional) */
  contradictions?: ContradictionRecord[];
  /** Content hash of the plugin at last scan (optional) */
  contentHash?: string;
  /** ISO timestamp of last scan (optional) */
  lastScannedAt?: string;
}

/** The complete Fabric registry */
export interface FabricRegistry {
  /** Registry schema version */
  version: string;
  /** Last updated timestamp */
  updatedAt: string;
  /** All registry entries */
  entries: FabricRegistryEntry[];
}

/** Search filters for registry queries */
export interface FabricSearchFilters {
  /** Filter by trust tier */
  tier?: FabricTier;
  /** Filter by tag */
  tag?: string;
  /** Filter by author */
  author?: string;
  /** Minimum certification level required */
  minCertification?: CertificationLevel;
  /** Only entries with all of these labels */
  hasLabels?: TrustLabelId[];
  /** Exclude entries with any of these labels */
  excludeLabels?: TrustLabelId[];
}

/** Result from security scan */
export interface FabricSecurityScanResult {
  /** Whether the scan passed */
  passed: boolean;
  /** Individual findings */
  findings: FabricSecurityFinding[];
}

/** A single security finding */
export interface FabricSecurityFinding {
  /** Severity level */
  severity: 'critical' | 'high' | 'medium' | 'low' | 'info';
  /** Finding category */
  category: string;
  /** Human-readable description */
  message: string;
  /** Line number in the file (if applicable) */
  line?: number;
}

// ─── Constants ────────────────────────────────────────────────────────────────

/** Numeric order for certification levels (higher = more trusted) */
export const CERTIFICATION_LEVEL_ORDER: Record<CertificationLevel, number> = {
  none: 0,
  rejected: 0,
  scanned: 1,
  verified: 2,
  certified: 3,
};

/** Numeric order for finding severities (higher = more severe) */
export const FINDING_SEVERITY_ORDER: Record<FindingSeverity, number> = {
  info: 0,
  low: 1,
  medium: 2,
  high: 3,
  critical: 4,
};

// ─── Helper Functions ─────────────────────────────────────────────────────────

/** Returns true if the entry meets the minimum certification level */
export function isCertifiedAtLevel(
  entry: FabricRegistryEntry,
  minLevel: CertificationLevel,
): boolean {
  const entryLevel = entry.certification?.level ?? 'none';
  return CERTIFICATION_LEVEL_ORDER[entryLevel] >= CERTIFICATION_LEVEL_ORDER[minLevel];
}

/** Returns true if the entry has the given trust label */
export function hasLabel(entry: FabricRegistryEntry, labelId: TrustLabelId): boolean {
  return entry.trustLabels?.some((l) => l.id === labelId) ?? false;
}

/** Returns the most recent security scan record, or undefined if none */
export function getLatestScan(entry: FabricRegistryEntry): SecurityScanRecord | undefined {
  return entry.scanHistory?.[0];
}

/** Returns true if the entry has any unacknowledged contradictions */
export function hasUnresolvedContradictions(entry: FabricRegistryEntry): boolean {
  if (!entry.contradictions || entry.contradictions.length === 0) return false;
  return entry.contradictions.some((c) => c.acknowledged !== true);
}
