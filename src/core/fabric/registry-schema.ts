/**
 * Skill Fabric Registry Schema
 * Defines the structure for the curated skill registry.
 */

/** Trust tier for a registry entry */
export type FabricTier = 'official' | 'verified' | 'community';

/** Certification level for a registry entry */
export type CertificationLevel = 'none' | 'rejected' | 'scanned' | 'verified' | 'certified';

/** Trust label applied to an entry */
export interface TrustLabel {
  /** Label identifier */
  id: string;
  /** When this label was applied */
  appliedAt: string;
  /** Who/what applied this label */
  appliedBy: string;
  /** Optional additional metadata */
  metadata?: Record<string, unknown>;
}

/** Record of a certification */
export interface CertificationRecord {
  /** Certification level achieved */
  level: CertificationLevel;
  /** Method used for certification */
  method: string;
  /** Version at time of certification */
  version: string;
  /** Content hash at time of certification */
  contentHash: string;
  /** When certification was performed */
  certifiedAt: string;
  /** Optional confidence score (0-100) */
  score?: number;
}

/** Record of a security scan */
export interface SecurityScanRecord {
  /** When this scan was performed */
  scannedAt: string;
  /** Scanner version used */
  scannerVersion: string;
  /** Number of patterns checked */
  patternsChecked: number;
  /** Whether the scan passed */
  passed: boolean;
  /** Finding counts by severity */
  findingCounts: {
    critical: number;
    high: number;
    medium: number;
    low: number;
    info: number;
  };
  /** Skill version at time of scan */
  skillVersion: string;
  /** Content hash at time of scan */
  contentHash: string;
  /** LLM judge verdict (optional) */
  judgeVerdict?: string;
  /** LLM judge score (optional) */
  judgeScore?: number;
}

/** Record of a detected contradiction with another skill */
export interface ContradictionRecord {
  /** Type of contradiction */
  type: 'behavioral' | 'configuration' | 'semantic' | string;
  /** Severity of the contradiction */
  severity: 'critical' | 'high' | 'medium' | 'low' | 'info';
  /** The conflicting skill name */
  conflictingSkill: string;
  /** Human-readable description */
  description: string;
  /** When this was detected */
  detectedAt: string;
  /** Whether this contradiction has been acknowledged */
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
  /** Certification record (optional) */
  certification?: CertificationRecord;
  /** Trust labels (optional) */
  trustLabels?: TrustLabel[];
  /** Known contradictions with other skills (optional) */
  contradictions?: ContradictionRecord[];
  /** Declared permissions (optional) */
  declaredPermissions?: string[];
  /** Declared scope (optional) */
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
  /** Trust labels (optional) */
  trustLabels?: TrustLabel[];
  /** Security scan history (optional, newest first) */
  scanHistory?: SecurityScanRecord[];
  /** Known contradictions with other entries (optional) */
  contradictions?: ContradictionRecord[];
  /** Content hash for integrity verification (optional) */
  contentHash?: string;
  /** When this entry was last scanned (optional) */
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
  /** Filter by minimum certification level (optional) */
  minCertification?: CertificationLevel;
  /** Filter to entries that have all specified labels (optional) */
  hasLabels?: string[];
  /** Exclude entries that have any of the specified labels (optional) */
  excludeLabels?: string[];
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

/** Numeric order for certification levels (higher = more certified) */
export const CERTIFICATION_LEVEL_ORDER: Record<CertificationLevel, number> = {
  none: 0,
  rejected: 0,
  scanned: 1,
  verified: 2,
  certified: 3,
};

/** Numeric order for finding severities (higher = more severe) */
export const FINDING_SEVERITY_ORDER: Record<'info' | 'low' | 'medium' | 'high' | 'critical', number> = {
  info: 0,
  low: 1,
  medium: 2,
  high: 3,
  critical: 4,
};

// ─── Helper Functions ─────────────────────────────────────────────────────────

/**
 * Returns true if the entry meets the minimum certification level.
 */
export function isCertifiedAtLevel(entry: FabricRegistryEntry, minLevel: CertificationLevel): boolean {
  const level = entry.certification?.level ?? 'none';
  return CERTIFICATION_LEVEL_ORDER[level] >= CERTIFICATION_LEVEL_ORDER[minLevel];
}

/**
 * Returns true if the entry has the specified trust label.
 */
export function hasLabel(entry: FabricRegistryEntry, labelId: string): boolean {
  return (entry.trustLabels ?? []).some((l) => l.id === labelId);
}

/**
 * Returns the most recent security scan record, or undefined if none.
 */
export function getLatestScan(entry: FabricRegistryEntry): SecurityScanRecord | undefined {
  return entry.scanHistory?.[0];
}

/**
 * Returns true if the entry has any contradictions that have not been acknowledged.
 */
export function hasUnresolvedContradictions(entry: FabricRegistryEntry): boolean {
  return (entry.contradictions ?? []).some((c) => !c.acknowledged);
}
