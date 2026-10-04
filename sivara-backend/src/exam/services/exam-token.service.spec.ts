import { ExamTokenService } from './exam-token.service';
import { Exam } from '../entities/exam.entity';
import { ExamGroup } from '../entities/exam-group.entity';

describe('ExamTokenService', () => {
  let service: ExamTokenService;
  let mockExamRepo: any;
  let mockGroupRepo: any;

  beforeEach(() => {
    mockExamRepo = {
      findOne: jest.fn().mockResolvedValue(null),
    };
    mockGroupRepo = {
      findOne: jest.fn().mockResolvedValue(null),
    };
    service = new ExamTokenService(mockExamRepo, mockGroupRepo);
  });

  describe('generateUniqueToken', () => {
    it('should generate a 6-digit numeric token', async () => {
      const token = await service.generateUniqueToken();
      expect(token).toMatch(/^\d{6}$/);
    });

    it('should retry if token already exists in exam or group', async () => {
      // First attempt collides with existing exam, second attempt succeeds
      mockExamRepo.findOne
        .mockResolvedValueOnce({ id: 'existing-exam-id' })
        .mockResolvedValueOnce(null);

      const token = await service.generateUniqueToken();
      expect(token).toMatch(/^\d{6}$/);
      expect(mockExamRepo.findOne).toHaveBeenCalledTimes(2);
    });
  });

  describe('resolveExamToken', () => {
    it('should prioritize group token when exam belongs to an ExamGroup', () => {
      const exam = {
        token: '111111',
        group: { token: '999999' } as ExamGroup,
      } as Exam;

      expect(service.resolveExamToken(exam)).toBe('999999');
    });

    it('should fall back to exam.token when exam is not in a group', () => {
      const exam = {
        token: '123456',
        group: null,
      } as unknown as Exam;

      expect(service.resolveExamToken(exam)).toBe('123456');
    });

    it('should return null if exam has no group and no token', () => {
      const exam = {
        token: null,
        group: null,
      } as unknown as Exam;

      expect(service.resolveExamToken(exam)).toBeNull();
    });
  });
});
