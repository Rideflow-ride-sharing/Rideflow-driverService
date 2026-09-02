import { IsString, IsNotEmpty, IsIn } from 'class-validator';

export class GoOnlineDto {
  @IsString()
  @IsNotEmpty()
  driverId: string;

  @IsString()
  @IsNotEmpty()
  @IsIn(['CAR', 'BIKE', 'SEDAN'], { message: 'Vehicle type must be one of: CAR, BIKE, SEDAN' })
  vehicleType: string;
}


