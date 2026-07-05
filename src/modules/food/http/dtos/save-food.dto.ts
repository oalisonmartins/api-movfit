import { ApiProperty } from "@nestjs/swagger/dist";
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
} from "class-validator";
import { FoodSource } from "generated/prisma/enums";
import type {
  SaveFoodInput,
  SaveFoodOutput,
} from "src/modules/food/application/types/save-food.types";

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

  @IsInt()
  @Min(0)
  readonly caloriePer100gInKcal: number;

  @IsInt()
  @Min(0)
  readonly proteinPer100gInGrams: number;

  @IsInt()
  @Min(0)
  readonly carbPer100gInGrams: number;

  @IsInt()
  @Min(0)
  readonly fatPer100gInGrams: number;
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
