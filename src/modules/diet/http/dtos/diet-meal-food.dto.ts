import { Type } from "class-transformer"
import { IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, IsUUID } from "class-validator"
import { DietMealFoodDraftInput } from "../../application/types/create-diet.type"

export class DietMealFood implements DietMealFoodDraftInput {
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  foodId: string

  /**
   * Quantidade no sistema de unidades do perfil (g ou oz). Opcional: sem ela, a quantidade é calculada pela meta e pelo
   * objetivo da pessoa; com ela, a quantidade é mantida e os outros alimentos da refeição se ajustam em volta.
   */
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @Type(() => Number)
  amount?: number
}
