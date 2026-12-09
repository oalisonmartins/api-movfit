import { ApiProperty } from "@nestjs/swagger"
import { Matches } from "class-validator"
import { FoodDto } from "./food.dto"

export class GetFoodByBarcodeRequestParamsDto {
  @ApiProperty({ example: "7891000100103", description: "EAN-8, UPC-A, EAN-13 ou GTIN-14 (8 a 14 dígitos)" })
  @Matches(/^\d{8,14}$/, { message: "barcode must have between 8 and 14 digits" })
  barcode!: string
}

export class GetFoodByBarcodeResponseDto {
  food!: FoodDto
}
