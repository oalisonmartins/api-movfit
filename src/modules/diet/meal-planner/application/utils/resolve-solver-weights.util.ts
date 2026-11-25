import type { PlannerFood } from "../../domain/repositories/types/planner-food.type"
import type { PlannerNutrients } from "../types/planner-nutrients.type"
import { isCarbohydrateSource, isProteinSource } from "./is-nutrient-source.util"

interface ResolveSolverWeightsInput {
  /** Todos os alimentos da refeição, travados ou não. */
  foods: readonly PlannerFood[]
  target: PlannerNutrients
  /** Parte fixa da refeição (receitas). */
  fixedNutrients: PlannerNutrients
  /** Pesos na ordem de `PLANNER_NUTRIENT_KEYS`. */
  weights: readonly number[]
}

const CALORIES_INDEX = 0
const PROTEINS_INDEX = 1
const CARBOHYDRATES_INDEX = 2

/** Abaixo destas metas, a falta de uma fonte não muda a refeição (ex.: lanche quase sem proteína). */
const MIN_PROTEIN_TARGET_IN_GRAMS = 10
const MIN_CARBOHYDRATE_TARGET_IN_GRAMS = 10

/** Receita que já cobre esta fração da meta de um macro conta como fonte dele. */
const FIXED_SHARE_AS_SOURCE = 0.5

interface LacksSourceInput {
  foods: readonly PlannerFood[]
  isSource: (food: PlannerFood) => boolean
  target: number
  fixed: number
  minTarget: number
}

const lacksSource = ({ foods, isSource, target, fixed, minTarget }: LacksSourceInput) =>
  target >= minTarget && fixed < target * FIXED_SHARE_AS_SOURCE && !foods.some(isSource)

/**
 * Pesos que o otimizador usa para calcular as quantidades. Quando falta na refeição uma fonte de proteína ou de
 * carboidrato, os outros alimentos não devem tentar compensar: sem frango, arroz e feijão subiriam para "caçar" a
 * proteína e as calorias, e o carboidrato passaria da meta. Nesse caso, as calorias e o macro sem fonte saem da conta,
 * o macro que tem fonte herda o peso das calorias, os alimentos presentes miram só as próprias metas e o espaço fica
 * reservado para a fonte que a pessoa vai adicionar
 * (é o que a dica `MISSING_*_SOURCE` e as sugestões oferecem). O erro da refeição continua medido com os pesos
 * completos, para comparar planos e sugestões no mesmo critério.
 */
export const resolveSolverWeights = ({
  foods,
  target,
  fixedNutrients,
  weights,
}: ResolveSolverWeightsInput): readonly number[] => {
  const lacksProteinSource = lacksSource({
    foods,
    isSource: isProteinSource,
    target: target.proteinsInGrams,
    fixed: fixedNutrients.proteinsInGrams,
    minTarget: MIN_PROTEIN_TARGET_IN_GRAMS,
  })
  const lacksCarbohydrateSource = lacksSource({
    foods,
    isSource: isCarbohydrateSource,
    target: target.carbohydratesInGrams,
    fixed: fixedNutrients.carbohydratesInGrams,
    minTarget: MIN_CARBOHYDRATE_TARGET_IN_GRAMS,
  })

  if (!lacksProteinSource && !lacksCarbohydrateSource) return weights

  // O peso das calorias passa para o macro que ainda tem fonte, para ele continuar firme na meta (sem isso, a
  // regularização puxaria tudo para a porção habitual e o arroz ficaria abaixo do carboidrato pedido).
  const caloriesWeight = weights[CALORIES_INDEX]

  return weights.map((weight, index) => {
    if (index === CALORIES_INDEX) return 0
    if (index === PROTEINS_INDEX) return lacksProteinSource ? 0 : weight + caloriesWeight
    if (index === CARBOHYDRATES_INDEX) return lacksCarbohydrateSource ? 0 : weight + caloriesWeight

    return weight
  })
}
