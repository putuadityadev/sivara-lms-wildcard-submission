import { PartialType, OmitType } from '@nestjs/swagger';
import { CreateMaterialDto } from './create-material.dto';

export class UpdateMaterialDto extends PartialType(
  OmitType(CreateMaterialDto, ['subject_id'] as const),
) {}
