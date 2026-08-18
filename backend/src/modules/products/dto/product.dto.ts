import { IsInt, IsNumberString, IsOptional, IsString, Min } from 'class-validator';

export class CreateProductDto {
  @IsString() name: string;
  @IsString() category: string;
  @IsNumberString() price: string;
  @IsInt() @Min(0) stockQuantity: number;
  @IsString() unit: string;
}

export class UpdateProductDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() category?: string;
  @IsOptional() @IsNumberString() price?: string;
  @IsOptional() @IsInt() @Min(0) stockQuantity?: number;
  @IsOptional() @IsString() unit?: string;
}
