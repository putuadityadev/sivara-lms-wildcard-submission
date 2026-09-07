import { PartialType } from '@nestjs/swagger';
import { CreateMaterialDetailDto } from './create-material-detail.dto';
import { IsOptional, IsUUID } from 'class-validator';

export class UpdateMaterialDetailDto extends PartialType(
  CreateMaterialDetailDto,
) {
  @IsOptional()
  @IsUUID()
  material_id?: string;
}
