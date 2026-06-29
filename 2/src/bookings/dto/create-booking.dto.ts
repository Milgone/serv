import { Type } from 'class-transformer';
import { IsInt, Min } from 'class-validator';

export class CreateBookingDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  workshop: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  seats: number;
}
