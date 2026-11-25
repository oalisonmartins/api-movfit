import { normalizeFoodName } from "src/modules/food/application/utils/normalize-food-name.util"

/**
 * Alimento-base, sem preparo nem variedade. A TACO e a USDA nomeiam do geral para o específico, separando por vírgula
 * ("Batata, inglesa, frita"; "Potatoes, french fried"), então o primeiro trecho identifica o alimento: batata cozida e
 * batata frita têm a mesma base. Nomes sem vírgula valem inteiros.
 */
export const resolveFoodBaseName = (name: string): string => normalizeFoodName(name.split(",")[0] ?? name)
