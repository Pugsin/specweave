/**
 * Skill Fabric Registry Schema
 * Defines the structure for the curated skill registry.
 */

/** Trust tier for a registry entry */
export type FabricTier = 'official' | 'verified' | 'community';

/** Certification level for a registry entry */
export type CertificationLevel = 'none' | 'rejected' | 'scanned' | 'verified' | 'certified';

/** Certification record attached to a registry entry */
export interface CertificationRecord {
  /** Certification level */
  level: CertificationLevel;
  /** Method used to certify */
  method: string;
  /** Version of the certifier */
  version: string;
  /** Content hash of certified artifact */
  contentHash: string;
  /** ISO timestamp when certified */
  certifiedAt: string;
  /** Optional numeric quality score */
  score?: number;
}

/** A trust label applied to an entry */
export interface TrustLabel {
  /** Label identifier */
  id: string;
  /** ISO timestamp when applied */
  appliedAt: string;
  /** Who applied the label */
  appliedBy: string;
  /** Optional metadata */
  metadata?: Record<string, unknown>;
}

/** A record of a single security scan */
export interface SecurityScanRecord {
  /** ISO timestamp of the scan */
  scannedAt: string;
  /** Version of the scanner */
  scannerVersion: string;
  /** Number of patterns checked */
  patternsChecked: number;
  /** Whether the scan passed */
  passed: boolean;
  /** Counts of findings by severity */
  findingCounts: {
    critical: number;
    high: number;
    medium: number;
    low: number;
    info: number;
  };
  /** Version of the skill at scan time */
  skillVersion: string;
  /** Content hash at scan time */
  contentHash: string;
  /** LLM judge verdict (optional) */
  judgeVerdict?: string;
  /** LLM judge score (optional) */
  judgeScore?: number;
}

/** A contradiction record between skills */
export interface ContradictionRecord {
  /** Type of contradiction */
  type: string;
  /** Severity of the contradiction */
  severity: string;
  /** The conflicting skill */
  conflictingSkill: string;
  /** Description of the contradiction */
  description: string;
  /** ISO timestamp when detected */
  detectedAt: string;
  /** Whether acknowledged by a human */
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
  /** Certification record for this skill */
  certification?: CertificationRecord;
  /** Trust labels applied to this skill */
  trustLabels?: TrustLabel[];
  /** Contradiction records for this skill */
  contradictions?: ContradictionRecord[];
  /** Declared permissions this skill requires */
  declaredPermissions?: string[];
  /** Declared scope of this skill */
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
  /** Certification record for this entry */
  certification?: CertificationRecord;
  /** Trust labels applied to this entry */
  trustLabels?: TrustLabel[];
  /** Security scan history */
  scanHistory?: SecurityScanRecord[];
  /** Contradiction records for this entry */
  contradictions?: ContradictionRecord[];
  /** Content hash of the entry artifact */
  contentHash?: string;
  /** ISO timestamp of last scan */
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
  /** Filter by required trust labels */
  hasLabels?: string[];
  /** Exclude entries with these labels */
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

/** Ordered numeric map of certification levels (higher = more trusted) */
export const CERTIFICATION_LEVEL_ORDER: Record<CertificationLevel, number> = {
  none: 0,
  rejected: 0,
  scanned: 1,
  verified: 2,
  certified: 3,
};

/** Ordered numeric map of finding severities (higher = more severe) */
export const FINDING_SEVERITY_ORDER: Record<FabricSecurityFinding['severity'], number> = {
  info: 0,
  low: 1,
  medium: 2,
  high: 3,
  critical: 4,
};

/**
 * Returns true if the entry's certification level meets the minimum required level.
 */
export function isCertifiedAtLevel(
  entry: FabricRegistryEntry,
  minLevel: CertificationLevel,
): boolean {
  const actualLevel = entry.certification?.level ?? 'none';
  return CERTIFICATION_LEVEL_ORDER[actualLevel] >= CERTIFICATION_LEVEL_ORDER[minLevel];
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
 * Returns true if the entry has any unacknowledged contradiction records.
 */
export function hasUnresolvedContradictions(entry: FabricRegistryEntry): boolean {
  return (entry.contradictions ?? []).some((c) => c.acknowledged !== true);
}
