/**
 * Skill Fabric Registry Schema
 * Defines the structure for the curated skill registry.
 */

/** Trust tier for a registry entry */
export type FabricTier = 'official' | 'verified' | 'community';

/** Certification level for a skill or plugin */
export type CertificationLevel = 'none' | 'rejected' | 'scanned' | 'verified' | 'certified';

/** Trust label identifier */
export type TrustLabel = 'verified' | 'safe' | 'deprecated' | 'flagged' | string;

/** Certification record for a skill or plugin */
export interface CertificationRecord {
  /** Certification level */
  level: CertificationLevel;
  /** Method used for certification */
  method: string;
  /** Version at certification */
  version: string;
  /** Content hash at certification */
  contentHash: string;
  /** Timestamp of certification */
  certifiedAt: string;
  /** Optional score (0-100) */
  score?: number;
}

/** A trust label applied to an entry */
export interface TrustLabelRecord {
  /** Label identifier */
  id: TrustLabel;
  /** Timestamp when applied */
  appliedAt: string;
  /** Who/what applied the label */
  appliedBy: string;
  /** Optional metadata */
  metadata?: Record<string, unknown>;
}

/** A security scan record */
export interface SecurityScanRecord {
  /** Timestamp of scan */
  scannedAt: string;
  /** Scanner version */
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
  /** Version scanned */
  skillVersion: string;
  /** Content hash scanned */
  contentHash: string;
  /** LLM judge verdict (optional) */
  judgeVerdict?: string;
  /** LLM judge score (optional) */
  judgeScore?: number;
}

/** A contradiction record between skills */
export interface ContradictionRecord {
  /** Type of contradiction */
  type: 'behavioral' | 'configuration' | 'scope' | string;
  /** Severity */
  severity: 'critical' | 'high' | 'medium' | 'low' | 'info';
  /** The conflicting skill */
  conflictingSkill: string;
  /** Human-readable description */
  description: string;
  /** When detected */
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
  /** Trust labels applied (optional) */
  trustLabels?: TrustLabelRecord[];
  /** Contradiction records (optional) */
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
  /** Trust labels applied (optional) */
  trustLabels?: TrustLabelRecord[];
  /** Security scan history (optional, most recent first) */
  scanHistory?: SecurityScanRecord[];
  /** Contradiction records (optional) */
  contradictions?: ContradictionRecord[];
  /** Content hash (optional) */
  contentHash?: string;
  /** Timestamp of last security scan (optional) */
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
  /** Only include entries with all of these labels */
  hasLabels?: TrustLabel[];
  /** Exclude entries with any of these labels */
  excludeLabels?: TrustLabel[];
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

/** Ordered map from CertificationLevel to numeric rank (higher = better) */
export const CERTIFICATION_LEVEL_ORDER: Record<CertificationLevel, number> = {
  none: 0,
  rejected: 0,
  scanned: 1,
  verified: 2,
  certified: 3,
};

/** Ordered map from finding severity to numeric rank (higher = more severe) */
export const FINDING_SEVERITY_ORDER: Record<string, number> = {
  info: 0,
  low: 1,
  medium: 2,
  high: 3,
  critical: 4,
};

/**
 * Returns true if the entry's certification level is >= the minimum required level.
 */
export function isCertifiedAtLevel(
  entry: FabricRegistryEntry | FabricSkillEntry,
  minLevel: CertificationLevel,
): boolean {
  const level = entry.certification?.level ?? 'none';
  return CERTIFICATION_LEVEL_ORDER[level] >= CERTIFICATION_LEVEL_ORDER[minLevel];
}

/**
 * Returns true if the entry has the specified trust label.
 */
export function hasLabel(
  entry: FabricRegistryEntry | FabricSkillEntry,
  label: TrustLabel,
): boolean {
  return entry.trustLabels?.some((l) => l.id === label) ?? false;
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
export function hasUnresolvedContradictions(
  entry: FabricRegistryEntry | FabricSkillEntry,
): boolean {
  return entry.contradictions?.some((c) => c.acknowledged !== true) ?? false;
}
