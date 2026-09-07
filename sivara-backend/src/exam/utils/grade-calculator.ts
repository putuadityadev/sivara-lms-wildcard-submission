/**
 * Utility class for calculating letter grades from numeric scores.
 * 
 * Grade ranges:
 * - A: 90-100
 * - B: 80-89
 * - C: 70-79
 * - D: 60-69
 * - E: 50-59
 * - F: <50
 */
export class GradeCalculator {
  /**
   * Converts a numeric score (0-100) to a letter grade.
   * 
   * @param numericScore - The numeric score to convert (0-100)
   * @returns The letter grade (A, B, C, D, E, or F)
   */
  static calculateLetterGrade(numericScore: number): string {
    if (numericScore >= 90) return 'A';
    if (numericScore >= 80) return 'B';
    if (numericScore >= 70) return 'C';
    if (numericScore >= 60) return 'D';
    if (numericScore >= 50) return 'E';
    return 'F';
  }
}
