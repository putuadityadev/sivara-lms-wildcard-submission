import { GradeCalculator } from './grade-calculator';

describe('GradeCalculator', () => {
  describe('calculateLetterGrade', () => {
    it('should return A for scores 90-100', () => {
      expect(GradeCalculator.calculateLetterGrade(90)).toBe('A');
      expect(GradeCalculator.calculateLetterGrade(95)).toBe('A');
      expect(GradeCalculator.calculateLetterGrade(100)).toBe('A');
    });

    it('should return B for scores 80-89', () => {
      expect(GradeCalculator.calculateLetterGrade(80)).toBe('B');
      expect(GradeCalculator.calculateLetterGrade(85)).toBe('B');
      expect(GradeCalculator.calculateLetterGrade(89)).toBe('B');
    });

    it('should return C for scores 70-79', () => {
      expect(GradeCalculator.calculateLetterGrade(70)).toBe('C');
      expect(GradeCalculator.calculateLetterGrade(75)).toBe('C');
      expect(GradeCalculator.calculateLetterGrade(79)).toBe('C');
    });

    it('should return D for scores 60-69', () => {
      expect(GradeCalculator.calculateLetterGrade(60)).toBe('D');
      expect(GradeCalculator.calculateLetterGrade(65)).toBe('D');
      expect(GradeCalculator.calculateLetterGrade(69)).toBe('D');
    });

    it('should return E for scores 50-59', () => {
      expect(GradeCalculator.calculateLetterGrade(50)).toBe('E');
      expect(GradeCalculator.calculateLetterGrade(55)).toBe('E');
      expect(GradeCalculator.calculateLetterGrade(59)).toBe('E');
    });

    it('should return F for scores below 50', () => {
      expect(GradeCalculator.calculateLetterGrade(49)).toBe('F');
      expect(GradeCalculator.calculateLetterGrade(25)).toBe('F');
      expect(GradeCalculator.calculateLetterGrade(0)).toBe('F');
    });

    it('should handle boundary values correctly', () => {
      expect(GradeCalculator.calculateLetterGrade(89.9)).toBe('B');
      expect(GradeCalculator.calculateLetterGrade(79.9)).toBe('C');
      expect(GradeCalculator.calculateLetterGrade(69.9)).toBe('D');
      expect(GradeCalculator.calculateLetterGrade(59.9)).toBe('E');
      expect(GradeCalculator.calculateLetterGrade(49.9)).toBe('F');
    });
  });
});
