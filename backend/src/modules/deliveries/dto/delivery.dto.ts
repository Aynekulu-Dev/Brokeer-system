import { IsString } from 'class-validator';

export class DispatchOrderDto {
  @IsString() vehiclePlateNumber: string;
  @IsString() driverName: string;
  @IsString() driverPhone: string;
}
