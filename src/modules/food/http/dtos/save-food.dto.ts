import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsBoolean, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";
import { FoodSource } from "generated/prisma/enums";
import type { SaveFoodInput, SaveFoodOutput } from "src/modules/food/application/types/save-food.types";

export class SaveFoodRequestDto implements SaveFoodInput {
  @IsString()
  @IsNotEmpty()
  readonly name: string;

  @IsOptional()
  @IsBoolean()
  readonly isRecipe?: boolean;

  @IsOptional()
  @IsString()
  readonly description?: string;

  @IsOptional()
  @IsString()
  readonly coverImageUrl?: string;

  @IsEnum(FoodSource)
  @IsNotEmpty()
  readonly source: FoodSource;

  @IsNumber()
  @Type(() => Number)
  readonly caloriesPer100gInKcal: number;

  @IsNumber()
  @Type(() => Number)
  readonly proteinsPer100gInGrams: number;

  @IsNumber()
  @Type(() => Number)
  readonly carbsPer100gInGrams: number;

  @IsNumber()
  @Type(() => Number)
  readonly fatsPer100gInGrams: number;
}

export class SaveFoodResponseDto implements SaveFoodOutput {
  @ApiProperty({ type: "string", format: "uuid" })
  readonly id: string;

  @ApiProperty({ type: "string" })
  readonly name: string;

  @ApiProperty({ type: "string", nullable: true })
  readonly description: string | null;

  @ApiProperty({ enum: FoodSource })
  readonly source: FoodSource;

  @ApiProperty({ type: "string", format: "uri" })
  readonly coverImageUrl: string | null;

  @ApiProperty({ type: "boolean" })
  readonly isRecipe: boolean;

  @ApiProperty({ type: "number" })
  readonly amountInGrams: number;

  @ApiProperty({ type: "number" })
  readonly caloriePer100gInKcal: number;

  @ApiProperty({ type: "number" })
  readonly proteinPer100gInGrams: number;

  @ApiProperty({ type: "number" })
  readonly carbPer100gInGrams: number;

  @ApiProperty({ type: "number" })
  readonly fatPer100gInGrams: number;
}
