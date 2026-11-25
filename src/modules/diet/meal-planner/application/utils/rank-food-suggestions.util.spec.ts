import type { PlanMealPortionsInput } from "../types/meal-portion-plan.type"
import { planMealPortions } from "./plan-meal-portions.util"
import { ZERO_NUTRIENTS } from "./planner-nutrient-vector.util"
import {
  BEANS,
  CHICKEN_BREAST,
  EGG,
  LETTUCE,
  LUNCH_TARGET,
  makePlannerFood,
  OLIVE_OIL,
  RICE,
} from "./planner-test-foods.fixture-spec"
import { rankFoodSuggestions } from "./rank-food-suggestions.util"
import { resolveNutrientWeights } from "./resolve-nutrient-weights.util"

const TILAPIA = makePlannerFood({
  id: "tilapia",
  category: "FISH_AND_SEAFOOD",
  per100g: [128, 26, 0, 2.7, 0],
  portions: [{ unit: "FILLET", gramsPerUnit: 100 }],
  overrides: { tags: ["ANIMAL_ORIGIN", "CONTAINS_FISH_OR_SEAFOOD"] },
})

const SAUSAGE = makePlannerFood({
  id: "sausage",
  category: "PROCESSED_MEATS",
  per100g: [296, 16, 2, 25, 0],
  overrides: { tags: ["ANIMAL_ORIGIN", "CONTAINS_MEAT", "ULTRA_PROCESSED"] },
})

const TOFU = makePlannerFood({
  id: "tofu",
  category: "LEGUMES",
  per100g: [64, 6.6, 2.1, 4, 0.8],
  overrides: { tags: ["CONTAINS_SOY"] },
})

const makeMeal = (foods = [RICE, LETTUCE]): PlanMealPortionsInput => ({
  target: LUNCH_TARGET,
  foods: foods.map(food => ({ food, lockedGrams: null })),
  fixedNutrients: ZERO_NUTRIENTS,
  weights: resolveNutrientWeights("GAIN_MUSCLE", "STANDARD"),
})

const rank = (meal: PlanMealPortionsInput, overrides: Partial<Parameters<typeof rankFoodSuggestions>[0]> = {}) =>
  rankFoodSuggestions({
    meal,
    currentPlan: planMealPortions(meal),
    mealKind: "LUNCH",
    goal: "GAIN_MUSCLE",
    excludedTags: [],
    candidates: [CHICKEN_BREAST, TILAPIA, BEANS, OLIVE_OIL, EGG, SAUSAGE, TOFU].map(food => ({ food, timesUsed: 0 })),
    limit: 3,
    ...overrides,
  })

describe("rankFoodSuggestions", () => {
  it("suggests a protein source first when the meal lacks protein", () => {
    const [first] = rank(makeMeal())

    // Arroz com alface não tem proteína nem gordura: ovo, frango ou peixe resolvem a maior parte do que falta.
    expect(["chicken-breast", "tilapia", "egg"]).toContain(first.food.id)
    expect(first.reason).toBe("CLOSES_PROTEIN_GAP")
    expect(first.householdMeasure).not.toBeNull()
  })

  it("offers options from different food groups", () => {
    const categories = rank(makeMeal()).map(suggestion => suggestion.food.category)

    expect(new Set(categories).size).toBe(categories.length)
  })

  it("never suggests ultra-processed foods or foods the person must avoid", () => {
    const suggestions = rank(makeMeal(), { excludedTags: ["CONTAINS_FISH_OR_SEAFOOD", "CONTAINS_MEAT"] })
    const ids = suggestions.map(suggestion => suggestion.food.id)

    expect(ids).not.toContain("sausage")
    expect(ids).not.toContain("tilapia")
    expect(ids).not.toContain("chicken-breast")
  })

  it("favors what the person already eats", () => {
    const [first] = rank(makeMeal(), {
      candidates: [
        { food: CHICKEN_BREAST, timesUsed: 0 },
        { food: TILAPIA, timesUsed: 12 },
      ],
    })

    expect(first).toEqual(expect.objectContaining({ food: TILAPIA, isFromHistory: true }))
  })

  it("does not suggest anything when the meal is already on target", () => {
    expect(rank(makeMeal([RICE, BEANS, CHICKEN_BREAST, OLIVE_OIL, LETTUCE]))).toEqual([])
  })

  it("only suggests sources of the macro the meal is missing", () => {
    // Arroz com feijão: faltam proteína e gordura; a tela diz "Falta uma fonte de proteína", então o azeite não entra.
    const suggestions = rank(makeMeal([RICE, BEANS]), {
      candidates: [EGG, OLIVE_OIL, CHICKEN_BREAST].map(food => ({ food, timesUsed: 5 })),
    })

    expect(suggestions.length).toBeGreaterThan(0)
    expect(suggestions.map(suggestion => suggestion.food.id)).not.toContain("olive-oil")
    expect(suggestions.every(suggestion => suggestion.reason === "CLOSES_PROTEIN_GAP")).toBe(true)
  })

  it("does not suggest another preparation of a food that is already in the meal", () => {
    const boiledEgg = { ...EGG, id: "boiled-egg", name: "Ovo, de galinha, inteiro, cozido" }
    const friedEgg = makePlannerFood({
      id: "fried-egg",
      category: "EGGS",
      per100g: [240, 15.6, 1.2, 18.6, 0],
      portions: [{ unit: "UNIT", gramsPerUnit: 50 }],
      overrides: { name: "Ovo, de galinha, inteiro, frito", tags: ["ANIMAL_ORIGIN"] },
    })
    const meal: PlanMealPortionsInput = {
      ...makeMeal([RICE]),
      foods: [
        { food: RICE, lockedGrams: null },
        { food: boiledEgg, lockedGrams: 50 },
      ],
    }
    const ids = rank(meal, {
      candidates: [friedEgg, CHICKEN_BREAST].map(food => ({ food, timesUsed: 5 })),
    }).map(suggestion => suggestion.food.id)

    expect(ids).toContain("chicken-breast")
    expect(ids).not.toContain("fried-egg")
  })

  it("builds options for an empty meal", () => {
    const suggestions = rank(makeMeal([]))

    expect(suggestions.length).toBeGreaterThan(0)
    expect(suggestions[0].grams).toBeGreaterThan(0)
  })
})
