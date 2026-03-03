import { IsString, IsNotEmpty } from 'class-validator';

export class GetStatusDto {
  @IsString()
  @IsNotEmpty()
  driverId: string;
}


