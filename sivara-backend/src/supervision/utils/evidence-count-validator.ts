/**
 * Evidence count validation utilities for teaching evidence
 * Validates evidence count constraints (min 1, max 10) and evidenceRequired enforcement
 */

/**
 * Minimum number of evidence items required when evidenceRequired is true
 */
export const MIN_EVIDENCE_COUNT = 1;

/**
 * Maximum number of evidence items allowed per supervision
 */
export const MAX_EVIDENCE_COUNT = 10;

/**
 * Validates if the evidence count is within the allowed range (1-10)
 * @param count - The current evidence count
 * @returns true if the count is within the valid range, false otherwise
 */
export function isValidEvidenceCount(count: number): boolean {
  if (typeof count !== 'number' || count < 0) {
    return false;
  }
  return count >= MIN_EVIDENCE_COUNT && count <= MAX_EVIDENCE_COUNT;
}

/**
 * Validates if adding a new evidence item would exceed the maximum limit
 * @param currentCount - The current number of evidence items
 * @returns true if adding is allowed, false if limit would be exceeded
 */
export function canAddEvidence(currentCount: number): boolean {
  if (typeof currentCount !== 'number' || currentCount < 0) {
    return false;
  }
  return currentCount < MAX_EVIDENCE_COUNT;
}

/**
 * Validates if deleting an evidence item is allowed based on evidenceRequired flag
 * @param currentCount - The current number of evidence items
 * @param evidenceRequired - Whether evidence submission is mandatory
 * @returns true if deletion is allowed, false if it would violate minimum requirement
 */
export function canDeleteEvidence(
  currentCount: number,
  evidenceRequired: boolean,
): boolean {
  if (typeof currentCount !== 'number' || currentCount < 0) {
    return false;
  }

  // If evidence is required, must maintain at least 1 item
  if (evidenceRequired) {
    return currentCount > MIN_EVIDENCE_COUNT;
  }

  // If evidence is optional, can delete down to 0
  return currentCount > 0;
}

/**
 * Validates if the minimum evidence requirement is met
 * @param count - The current evidence count
 * @param evidenceRequired - Whether evidence submission is mandatory
 * @returns true if requirement is met, false otherwise
 */
export function meetsMinimumRequirement(
  count: number,
  evidenceRequired: boolean,
): boolean {
  if (typeof count !== 'number' || count < 0) {
    return false;
  }

  // If evidence is required, must have at least 1 item
  if (evidenceRequired) {
    return count >= MIN_EVIDENCE_COUNT;
  }

  // If evidence is optional, any count (including 0) is valid
  return true;
}

/**
 * Validates evidence count for adding a new item
 * @param currentCount - The current number of evidence items
 * @returns An object with isValid boolean and optional error message
 */
export function validateAddEvidence(currentCount: number): {
  isValid: boolean;
  error?: string;
} {
  if (typeof currentCount !== 'number' || currentCount < 0) {
    return { isValid: false, error: 'Invalid evidence count' };
  }

  if (!canAddEvidence(currentCount)) {
    return {
      isValid: false,
      error: `Maximum ${MAX_EVIDENCE_COUNT} evidence items allowed`,
    };
  }

  return { isValid: true };
}

/**
 * Validates evidence count for deleting an item
 * @param currentCount - The current number of evidence items
 * @param evidenceRequired - Whether evidence submission is mandatory
 * @returns An object with isValid boolean and optional error message
 */
export function validateDeleteEvidence(
  currentCount: number,
  evidenceRequired: boolean,
): { isValid: boolean; error?: string } {
  if (typeof currentCount !== 'number' || currentCount < 0) {
    return { isValid: false, error: 'Invalid evidence count' };
  }

  if (!canDeleteEvidence(currentCount, evidenceRequired)) {
    return {
      isValid: false,
      error: 'At least 1 evidence item is required',
    };
  }

  return { isValid: true };
}

/**
 * Validates if supervision can be completed based on evidence requirements
 * @param count - The current evidence count
 * @param evidenceRequired - Whether evidence submission is mandatory
 * @returns An object with isValid boolean and optional error message
 */
export function validateSupervisionCompletion(
  count: number,
  evidenceRequired: boolean,
): { isValid: boolean; error?: string } {
  if (typeof count !== 'number' || count < 0) {
    return { isValid: false, error: 'Invalid evidence count' };
  }

  if (!meetsMinimumRequirement(count, evidenceRequired)) {
    return {
      isValid: false,
      error:
        'At least 1 evidence item is required before completing supervision',
    };
  }

  return { isValid: true };
}
