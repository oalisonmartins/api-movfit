import type { PlannerFood } from "../../domain/repositories/types/planner-food.type"

const KCAL_PER_GRAM = { protein: 4, carbohydrate: 4, fat: 9 } as const

/** Fração das calorias do alimento que vem de cada macro; um alimento é "fonte" a partir destes limites. */
const PROTEIN_SOURCE_SHARE = 0.25
const CARBOHYDRATE_SOURCE_SHARE = 0.45
const FAT_SOURCE_SHARE = 0.45

/** Densidade mínima (g por 100 g) para ser fonte: alface tem proteína proporcionalmente alta, mas quase nenhuma. */
const MIN_PROTEIN_PER_100G = 6
const MIN_CARBOHYDRATES_PER_100G = 10
const MIN_FATS_PER_100G = 5

const calculateCalorieShare = (food: PlannerFood, gramsPer100g: number, kcalPerGram: number) =>
  food.caloriesPer100g > 0 ? (gramsPer100g * kcalPerGram) / food.caloriesPer100g : 0

export const isProteinSource = (food: PlannerFood): boolean =>
  food.proteinsPer100g >= MIN_PROTEIN_PER_100G &&
  calculateCalorieShare(food, food.proteinsPer100g, KCAL_PER_GRAM.protein) >= PROTEIN_SOURCE_SHARE

export const isCarbohydrateSource = (food: PlannerFood): boolean =>
  food.carbohydratesPer100g >= MIN_CARBOHYDRATES_PER_100G &&
  calculateCalorieShare(food, food.carbohydratesPer100g, KCAL_PER_GRAM.carbohydrate) >= CARBOHYDRATE_SOURCE_SHARE

export const isFatSource = (food: PlannerFood): boolean =>
  food.fatsPer100g >= MIN_FATS_PER_100G &&
  calculateCalorieShare(food, food.fatsPer100g, KCAL_PER_GRAM.fat) >= FAT_SOURCE_SHARE
