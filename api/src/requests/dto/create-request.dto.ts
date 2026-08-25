import {
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateRequestDto {
  @IsUUID()
  productId?: string;

  @IsInt()
  @Min(1)
  quantity!: number;

  @IsDateString()
  requestedDate?: string;

  @IsString()
  requestedTime?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  message?: string;
}