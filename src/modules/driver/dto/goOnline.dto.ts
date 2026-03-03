import { IsString, IsNotEmpty } from 'class-validator';

export class GoOnlineDto {
  @IsString()
  @IsNotEmpty()
  driverId: string;

  @IsString()
  @IsNotEmpty()
  vehicleType: string;
}


