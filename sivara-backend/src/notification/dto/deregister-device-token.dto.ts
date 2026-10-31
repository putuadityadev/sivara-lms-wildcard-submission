import { IsString, IsNotEmpty } from 'class-validator';

export class DeregisterDeviceTokenDto {
  @IsString()
  @IsNotEmpty()
  fcmToken: string;
}

