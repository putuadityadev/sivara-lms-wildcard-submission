import { Injectable } from '@nestjs/common';
import {
  ScoringType,
  TemplateStructure,
  ScoringRules,
  TemplateIndicator,
} from '../entities/supervision-template.entity';

export interface IndicatorResponse {
  indicatorId: string;
  responseValue: string;
  responseScore: number;
}

export interface SectionScore {
  sectionId: string;
  sectionName: string;
  totalScore: number;
  maxScore: number;
  percentage: number;
  indicatorScores: {
    indicatorId: string;
    indicatorName: string;
    score: number;
    maxScore: number;
  }[];
}

export interface ScoreResult {
  totalScore: number;
  maxScore: number;
  percentage: number;
  category: string;
  categoryColor: string;
  sectionBreakdown: SectionScore[];
}

/**
 * ScoringService - Calculate scores based on template structure
 *
 * This service handles score calculation for supervision responses
 * based on the template's scoring rules and indicator types.
 */
@Injectable()
export class ScoringService {
  /**
   * Calculate total score and category based on responses
   *
   * @param structure - Template structure with sections and indicators
   * @param scoringRules - Scoring rules for determining category
   * @param responses - Array of indicator responses
   * @returns Score result with breakdown
   */
  calculateScore(
    structure: TemplateStructure,
    scoringRules: ScoringRules,
    responses: IndicatorResponse[],
  ): ScoreResult {
    // Calculate section scores
    const sectionBreakdown: SectionScore[] = [];
    let totalScore = 0;
    let maxScore = 0;

    for (const section of structure.sections) {
      const sectionScore = this.calculateSectionScore(section, responses);
      sectionBreakdown.push(sectionScore);
      totalScore += sectionScore.totalScore;
      maxScore += sectionScore.maxScore;
    }

    // Calculate percentage
    const percentage = maxScore > 0 ? (totalScore / maxScore) * 100 : 0;

    // Determine category
    const { category, categoryColor } = this.determineCategory(
      percentage,
      scoringRules,
    );

    return {
      totalScore,
      maxScore,
      percentage: Math.round(percentage * 100) / 100, // Round to 2 decimal places
      category,
      categoryColor,
      sectionBreakdown,
    };
  }

  /**
   * Calculate score for a single section
   *
   * @param section - Template section
   * @param responses - Array of indicator responses
   * @returns Section score with breakdown
   */
  private calculateSectionScore(
    section: any,
    responses: IndicatorResponse[],
  ): SectionScore {
    let sectionTotalScore = 0;
    let sectionMaxScore = 0;
    const indicatorScores: any[] = [];

    for (const indicator of section.indicators) {
      const response = responses.find((r) => r.indicatorId === indicator.id);
      const maxIndicatorScore = this.getMaxScore(indicator.scoringType);
      const indicatorScore = response ? response.responseScore : 0;

      sectionTotalScore += indicatorScore;
      sectionMaxScore += maxIndicatorScore;

      indicatorScores.push({
        indicatorId: indicator.id,
        indicatorName: indicator.name,
        score: indicatorScore,
        maxScore: maxIndicatorScore,
      });
    }

    const sectionPercentage =
      sectionMaxScore > 0 ? (sectionTotalScore / sectionMaxScore) * 100 : 0;

    return {
      sectionId: section.id,
      sectionName: section.name,
      totalScore: sectionTotalScore,
      maxScore: sectionMaxScore,
      percentage: Math.round(sectionPercentage * 100) / 100,
      indicatorScores,
    };
  }

  /**
   * Determine category based on percentage and scoring rules
   *
   * @param percentage - Score percentage (0-100)
   * @param scoringRules - Scoring rules
   * @returns Category name and color
   */
  determineCategory(
    percentage: number,
    scoringRules: ScoringRules,
  ): { category: string; categoryColor: string } {
    // Sort rules by orderIndex
    const sortedRules = [...scoringRules.rules].sort(
      (a, b) => a.orderIndex - b.orderIndex,
    );

    // Find matching rule
    for (const rule of sortedRules) {
      if (
        percentage >= rule.minPercentage &&
        percentage <= rule.maxPercentage
      ) {
        return {
          category: rule.categoryName,
          categoryColor: rule.categoryColor,
        };
      }
    }

    // Default category if no match found
    return {
      category: 'Tidak Terkategori',
      categoryColor: '#6b7280',
    };
  }

  /**
   * Get breakdown of scores per section
   *
   * @param structure - Template structure
   * @param responses - Array of indicator responses
   * @returns Array of section scores
   */
  getBreakdown(
    structure: TemplateStructure,
    responses: IndicatorResponse[],
  ): SectionScore[] {
    const sectionBreakdown: SectionScore[] = [];

    for (const section of structure.sections) {
      const sectionScore = this.calculateSectionScore(section, responses);
      sectionBreakdown.push(sectionScore);
    }

    return sectionBreakdown;
  }

  /**
   * Get maximum score for a scoring type
   *
   * @param scoringType - Type of scoring
   * @returns Maximum score
   */
  getMaxScore(scoringType: ScoringType): number {
    switch (scoringType) {
      case ScoringType.SCALE_0_2:
        return 2;
      case ScoringType.YES_NO:
        return 1;
      case ScoringType.EXISTS:
        return 1;
      case ScoringType.CUSTOM_TEXT:
        return 0; // Custom text is not scored
      default:
        return 0;
    }
  }

  /**
   * Validate response value for a scoring type
   *
   * @param scoringType - Type of scoring
   * @param responseValue - Response value to validate
   * @returns True if valid, false otherwise
   */
  validateResponseValue(
    scoringType: ScoringType,
    responseValue: string,
  ): boolean {
    switch (scoringType) {
      case ScoringType.SCALE_0_2:
        return ['0', '1', '2'].includes(responseValue);
      case ScoringType.YES_NO:
        return ['0', '1'].includes(responseValue);
      case ScoringType.EXISTS:
        return ['0', '1'].includes(responseValue);
      case ScoringType.CUSTOM_TEXT:
        return true; // Any text is valid
      default:
        return false;
    }
  }

  /**
   * Convert response value to score
   *
   * @param scoringType - Type of scoring
   * @param responseValue - Response value
   * @returns Numeric score
   */
  convertResponseToScore(
    scoringType: ScoringType,
    responseValue: string,
  ): number {
    if (!this.validateResponseValue(scoringType, responseValue)) {
      return 0;
    }

    switch (scoringType) {
      case ScoringType.SCALE_0_2:
        return parseInt(responseValue, 10);
      case ScoringType.YES_NO:
        return parseInt(responseValue, 10);
      case ScoringType.EXISTS:
        return parseInt(responseValue, 10);
      case ScoringType.CUSTOM_TEXT:
        return 0; // Custom text is not scored
      default:
        return 0;
    }
  }

  /**
   * Check if all required indicators are filled
   *
   * @param structure - Template structure
   * @param responses - Array of indicator responses
   * @returns True if all required indicators are filled
   */
  areAllRequiredIndicatorsFilled(
    structure: TemplateStructure,
    responses: IndicatorResponse[],
  ): boolean {
    const requiredIndicators: string[] = [];

    // Collect all required indicator IDs
    for (const section of structure.sections) {
      for (const indicator of section.indicators) {
        if (indicator.isRequired) {
          requiredIndicators.push(indicator.id);
        }
      }
    }

    // Check if all required indicators have responses
    for (const indicatorId of requiredIndicators) {
      const response = responses.find((r) => r.indicatorId === indicatorId);
      if (
        !response ||
        response.responseValue === null ||
        response.responseValue === ''
      ) {
        return false;
      }
    }

    return true;
  }

  /**
   * Get list of missing required indicators
   *
   * @param structure - Template structure
   * @param responses - Array of indicator responses
   * @returns Array of missing indicator IDs and names
   */
  getMissingRequiredIndicators(
    structure: TemplateStructure,
    responses: IndicatorResponse[],
  ): { id: string; name: string }[] {
    const missingIndicators: { id: string; name: string }[] = [];

    for (const section of structure.sections) {
      for (const indicator of section.indicators) {
        if (indicator.isRequired) {
          const response = responses.find(
            (r) => r.indicatorId === indicator.id,
          );
          if (
            !response ||
            response.responseValue === null ||
            response.responseValue === ''
          ) {
            missingIndicators.push({
              id: indicator.id,
              name: indicator.name,
            });
          }
        }
      }
    }

    return missingIndicators;
  }
}
