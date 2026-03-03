import { IsString, IsNotEmpty } from 'class-validator';

export class AssignTripDto {
  @IsString()
  @IsNotEmpty()
  driverId: string;

  @IsString()
  @IsNotEmpty()
  tripId: string;
}


