import { Expose } from 'class-transformer';

export class SyncResponseDto {
  @Expose()
  totalUsersFound: number;

  @Expose()
  studentsCreated: number;

  @Expose()
  studentsAlreadyExist: number;

  @Expose()
  message: string;

  @Expose()
  createdStudentIds: string[];
}
