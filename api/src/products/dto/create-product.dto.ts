import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  title?: string;

  @IsString()
  @IsNotEmpty()
  description?: string;

  @IsInt()
  @Min(1)
  unitPriceCents?: number;

  @IsString()
  location?: string;

  @IsString()
  harvestDay?: string;

  @IsString()
  dayPeriod?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  estimatedQuantity?: number;

  @IsOptional()
  @IsString()
  productType?: string;

  @IsUUID()
  sellerId?: string;
}