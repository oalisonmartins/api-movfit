import { Type } from "class-transformer"
import { IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, IsUUID } from "class-validator"
import { DietMealFoodDraftInput } from "../../application/types/create-diet.type"

export class DietMealFood implements DietMealFoodDraftInput {
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  foodId!: string

  /**
   * Quantidade no sistema de unidades do perfil (g ou oz). Opcional: sem ela, a quantidade é calculada pela meta e pelo
   * objetivo da pessoa; com ela, a quantidade é mantida e os outros alimentos da refeição se ajustam em volta.
   */
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @Type(() => Number)
  amount?: number

  /**
   * Só para alimentos sem `amount`: a quantidade calculada que o app está mostrando (g ou oz). O planejador evita
   * mudá-la muito quando a refeição muda (ex.: ao adicionar um ovo, o feijão não despenca). Ignorada com `amount`.
   */
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @Type(() => Number)
  currentAmount?: number
}
