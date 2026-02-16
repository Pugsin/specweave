/**
 * Skill Fabric Registry Schema
 * Defines the structure for the curated skill registry.
 */

/** Trust tier for a registry entry */
export type FabricTier = 'official' | 'verified' | 'community';

/** A single skill within a plugin */
export interface FabricSkillEntry {
  /** Skill name (e.g., "component-generate") */
  name: string;
  /** Human-readable description */
  description: string;
  /** Tags for search/filtering */
  tags: string[];
}

/**
 * Certification level achieved through the three-tier verification system.
 * - 'none':      Not yet submitted for verification
 * - 'scanned':   Passed Tier 1 deterministic scan (37 patterns)
 * - 'verified':  Passed Tier 1 + Tier 2 LLM judge (score >= 80)
 * - 'certified': Passed all 3 tiers + human review with signed attestation
 * - 'rejected':  Failed verification at any tier
 */
export type CertificationLevel = 'none' | 'scanned' | 'verified' | 'certified' | 'rejected';

/**
 * Method by which a certification level was granted.
 */
export type CertificationMethod =
  | 'automated-scan'   // Tier 1 only
  | 'llm-judge'        // Tier 1 + Tier 2
  | 'manual-review'    // Tier 1 + Tier 2 + Tier 3
  | 'vendor-auto';     // Auto-verified vendor org (skips scanning)

/**
 * Complete certification record for a registry entry.
 * Tracks the current certification level and the evidence that supports it.
 */
export interface CertificationRecord {
  /** Current certification level */
  level: CertificationLevel;

  /** How this level was achieved */
  method: CertificationMethod;

  /** Semantic version this certification applies to */
  version: string;

  /** SHA-256 hash of the skill content at certification time */
  contentHash: string;

  /** ISO timestamp when certification was granted */
  certifiedAt: string;

  /** ISO timestamp when certification expires (Tier 3 only, typically 6 months) */
  expiresAt?: string;

  /** Tier 2 judge score (0-100), present when method is 'llm-judge' or 'manual-review' */
  score?: number;

  /** Tier 3 reviewer ID, present when method is 'manual-review' */
  certifiedBy?: string;

  /** Number of non-critical findings at certification time */
  findingsCount?: number;

  /** Scanner version used for Tier 1 */
  scannerVersion?: string;
}

/**
 * Trust label identifiers.
 * Extensible: new labels can be added to this union without schema migration.
 */
export type TrustLabelId =
  | 'scanned'
  | 'verified'
  | 'certified'
  | 'extensible'
  | 'safe'
  | 'portable'
  | 'deprecated'
  | 'warning'
  | 'vendor'
  | 'popular';

/**
 * A trust label applied to a skill or plugin.
 * Labels provide visual and machine-readable quality/safety indicators.
 */
export interface TrustLabel {
  /** Label identifier */
  id: TrustLabelId;

  /** ISO timestamp when the label was applied */
  appliedAt: string;

  /** Entity that applied the label */
  appliedBy: 'scanner' | 'llm-judge' | 'admin' | 'system' | 'author';

  /** Additional context (e.g., vendor org name, agent count, finding count) */
  metadata?: Record<string, string | number>;

  /** Semantic version this label applies to (absent = current version) */
  version?: string;

  /** ISO timestamp when this label expires */
  expiresAt?: string;
}

/**
 * A recorded security scan result.
 * Supports scan history tracking for audit trails and badge verification.
 */
export interface SecurityScanRecord {
  /** ISO timestamp when the scan was performed */
  scannedAt: string;

  /** Version of the scanner used */
  scannerVersion: string;

  /** Number of patterns checked */
  patternsChecked: number;

  /** Whether the scan passed (no critical/high findings) */
  passed: boolean;

  /** Total findings count by severity */
  findingCounts: {
    critical: number;
    high: number;
    medium: number;
    low: number;
    info: number;
  };

  /** The version of the skill that was scanned */
  skillVersion: string;

  /** SHA-256 hash of the content that was scanned */
  contentHash: string;

  /** Tier 2 judge verdict, if applicable */
  judgeVerdict?: 'PASS' | 'CONCERNS' | 'FAIL';

  /** Tier 2 judge score (0-100), if applicable */
  judgeScore?: number;
}

/**
 * Types of contradictions that can occur between skills.
 * From T-004 research: 4 categories with real-world examples.
 */
export type ContradictionType =
  | 'behavioral'      // Different instructions for same action (e.g., "always memoize" vs "don't memoize simple expressions")
  | 'configuration'   // Conflicting tool/config preferences (e.g., npm vs bun)
  | 'dependency'      // Incompatible version assumptions (e.g., React 18 vs React 19)
  | 'precedence';     // Ambiguous priority between global/project/vendor skills

/**
 * Severity of a detected contradiction.
 */
export type ContradictionSeverity = 'high' | 'medium' | 'low';

/**
 * A detected contradiction between two skills.
 * Used to warn users about conflicting instructions at install time.
 */
export interface ContradictionRecord {
  /** Type of contradiction */
  type: ContradictionType;

  /** Severity of the contradiction */
  severity: ContradictionSeverity;

  /** The other skill that this contradicts */
  conflictingSkill: string;

  /** Human-readable description of the contradiction */
  description: string;

  /** The specific instruction in THIS skill that conflicts */
  thisInstruction?: string;

  /** The specific instruction in the OTHER skill that conflicts */
  otherInstruction?: string;

  /** Suggested resolution strategy */
  resolution?: 'use-this' | 'use-other' | 'merge' | 'user-choice';

  /** ISO timestamp when the contradiction was detected */
  detectedAt: string;

  /** Whether this contradiction has been acknowledged by the user */
  acknowledged?: boolean;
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

  /** Three-tier certification record */
  certification?: CertificationRecord;

  /** Trust labels applied to this entry */
  trustLabels?: TrustLabel[];

  /** Security scan history (most recent first, max 10 entries) */
  scanHistory?: SecurityScanRecord[];

  /** Known contradictions with other skills */
  contradictions?: ContradictionRecord[];

  /** SHA-256 hash of current version's content */
  contentHash?: string;

  /** ISO timestamp of the last security scan */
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

/**
 * Certification level ordering for comparison operations.
 * Higher number = higher trust.
 */
export const CERTIFICATION_LEVEL_ORDER: Record<CertificationLevel, number> = {
  'none': 0,
  'rejected': 0,
  'scanned': 1,
  'verified': 2,
  'certified': 3,
};

/**
 * Finding severity ordering for sorting.
 * Higher number = more severe.
 */
export const FINDING_SEVERITY_ORDER: Record<FabricSecurityFinding['severity'], number> = {
  'info': 0,
  'low': 1,
  'medium': 2,
  'high': 3,
  'critical': 4,
};

/**
 * Check if an entry has been certified at a minimum level.
 */
export function isCertifiedAtLevel(
  entry: FabricRegistryEntry,
  minLevel: CertificationLevel
): boolean {
  if (!entry.certification) return minLevel === 'none';
  return CERTIFICATION_LEVEL_ORDER[entry.certification.level] >=
         CERTIFICATION_LEVEL_ORDER[minLevel];
}

/**
 * Check if an entry has a specific trust label.
 */
export function hasLabel(
  entry: FabricRegistryEntry,
  labelId: TrustLabelId
): boolean {
  return entry.trustLabels?.some(l => l.id === labelId) ?? false;
}

/**
 * Get the most recent scan record for an entry.
 */
export function getLatestScan(
  entry: FabricRegistryEntry
): SecurityScanRecord | undefined {
  return entry.scanHistory?.[0];
}

/**
 * Check if an entry has unresolved contradictions.
 */
export function hasUnresolvedContradictions(
  entry: FabricRegistryEntry
): boolean {
  return entry.contradictions?.some(c => !c.acknowledged) ?? false;
}
