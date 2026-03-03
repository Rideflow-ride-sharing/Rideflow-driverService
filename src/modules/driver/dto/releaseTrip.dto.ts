import { IsString, IsNotEmpty } from 'class-validator';

export class ReleaseTripDto {
  @IsString()
  @IsNotEmpty()
  driverId: string;

  @IsString()
  @IsNotEmpty()
  tripId: string;
}


