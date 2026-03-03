import { IsString, IsNotEmpty } from 'class-validator';

export class GoOfflineDto {
  @IsString()
  @IsNotEmpty()
  driverId: string;
}


