import type { FoodCategory } from "../../domain/enums/food-category.enum"
import type { HouseholdUnit } from "../../domain/enums/household-unit.enum"
import { hasAnyFoodTerm, normalizeFoodName } from "./normalize-food-name.util"

export interface ReferenceFoodPortion {
  unit: HouseholdUnit
  gramsPerUnit: number
  isDefault: boolean
}

interface ResolveReferenceFoodPortionsInput {
  names: Record<string, string>
  category: FoodCategory | null
}

interface PortionRule {
  /** Todos os grupos precisam casar (cada grupo é uma lista de termos alternativos). */
  allOf: ReadonlyArray<readonly string[]>
  noneOf?: readonly string[]
  category?: FoodCategory
  /** A primeira porção é a padrão: a unidade em que o app mostra a quantidade sugerida. */
  portions: ReadonlyArray<{ unit: HouseholdUnit; gramsPerUnit: number }>
}

const COOKED = ["cozid*", "grelhad*", "assad*", "refogad*", "frit*", "cooked", "grilled", "roasted", "baked"]
const RAW = ["cru", "crua", "raw"]

/**
 * Medidas caseiras de referência (gramas por medida) para os alimentos mais comuns. São valores aproximados, no
 * padrão das tabelas brasileiras de medidas caseiras (porções médias), e servem para mostrar a quantidade sugerida de
 * forma que dê para servir sem balança. A primeira regra que casar vence, então as mais específicas vêm antes.
 */
const PORTION_RULES: readonly PortionRule[] = [
  // Cereais e derivados
  {
    category: "CEREALS_AND_GRAINS",
    allOf: [["arroz", "rice"], COOKED],
    portions: [
      { unit: "TABLESPOON", gramsPerUnit: 25 },
      { unit: "SERVING_SPOON", gramsPerUnit: 45 },
    ],
  },
  {
    category: "CEREALS_AND_GRAINS",
    allOf: [["macarrao", "massa", "pasta", "spaghetti"], COOKED],
    noneOf: ["pastel", "lasanha"],
    portions: [
      { unit: "TABLESPOON", gramsPerUnit: 25 },
      { unit: "SERVING_SPOON", gramsPerUnit: 45 },
    ],
  },
  {
    category: "CEREALS_AND_GRAINS",
    allOf: [["aveia", "oats", "oatmeal"]],
    noneOf: ["pao", "bread"],
    portions: [{ unit: "TABLESPOON", gramsPerUnit: 15 }],
  },
  { category: "CEREALS_AND_GRAINS", allOf: [["granola"]], portions: [{ unit: "TABLESPOON", gramsPerUnit: 10 }] },
  { allOf: [["pao de queijo"]], noneOf: RAW, portions: [{ unit: "UNIT", gramsPerUnit: 30 }] },
  { category: "CEREALS_AND_GRAINS", allOf: [["torrada"]], portions: [{ unit: "UNIT", gramsPerUnit: 10 }] },
  {
    category: "CEREALS_AND_GRAINS",
    allOf: [["pao frances", "pao trigo frances"]],
    portions: [{ unit: "UNIT", gramsPerUnit: 50 }],
  },
  {
    category: "CEREALS_AND_GRAINS",
    allOf: [
      ["pao", "bread"],
      ["forma", "integral", "slice", "sliced"],
    ],
    portions: [{ unit: "SLICE", gramsPerUnit: 25 }],
  },
  {
    category: "CEREALS_AND_GRAINS",
    allOf: [["cream cracker", "agua e sal"]],
    portions: [{ unit: "UNIT", gramsPerUnit: 6 }],
  },
  { category: "CEREALS_AND_GRAINS", allOf: [["cuscuz"], COOKED], portions: [{ unit: "TABLESPOON", gramsPerUnit: 30 }] },
  { allOf: [["batata doce", "sweet potato"], COOKED], portions: [{ unit: "TABLESPOON", gramsPerUnit: 40 }] },
  {
    allOf: [["batata", "potato"], COOKED],
    noneOf: ["frita", "fried", "chips"],
    portions: [{ unit: "TABLESPOON", gramsPerUnit: 30 }],
  },
  { allOf: [["mandioca", "aipim", "cassava"], COOKED], portions: [{ unit: "TABLESPOON", gramsPerUnit: 40 }] },

  // Leguminosas
  {
    allOf: [["feijao", "beans"], COOKED],
    portions: [
      { unit: "LADLE", gramsPerUnit: 86 },
      { unit: "TABLESPOON", gramsPerUnit: 17 },
    ],
  },
  {
    allOf: [["lentilha", "grao-de-bico", "grao de bico", "ervilha", "lentil", "chickpea"], COOKED],
    portions: [
      { unit: "TABLESPOON", gramsPerUnit: 20 },
      { unit: "LADLE", gramsPerUnit: 85 },
    ],
  },

  // Ovos
  { allOf: [["clara", "egg white"]], noneOf: RAW, portions: [{ unit: "UNIT", gramsPerUnit: 30 }] },
  {
    allOf: [["ovo de galinha", "ovo galinha", "whole egg", "egg whole"]],
    noneOf: ["gema", "yolk", "po", "powder"],
    portions: [{ unit: "UNIT", gramsPerUnit: 50 }],
  },
  { allOf: [["ovo de codorna", "ovo codorna"]], portions: [{ unit: "UNIT", gramsPerUnit: 10 }] },

  // Carnes e pescados
  { allOf: [["moid*", "ground"]], category: "MEATS", portions: [{ unit: "TABLESPOON", gramsPerUnit: 25 }] },
  {
    allOf: [["frango", "chicken"], ["peito", "file", "breast"], COOKED],
    portions: [{ unit: "FILLET", gramsPerUnit: 100 }],
  },
  {
    allOf: [["coxa", "sobrecoxa", "drumstick", "thigh"], COOKED],
    category: "MEATS",
    portions: [{ unit: "UNIT", gramsPerUnit: 90 }],
  },
  {
    allOf: [COOKED],
    category: "MEATS",
    noneOf: [
      "bucho",
      "figado",
      "lingua",
      "rabada",
      "costela",
      "mocoto",
      "coxinha",
      "quibe",
      "kibe",
      "empanad*",
      "nugget*",
      "almondeg*",
      "hamburguer",
    ],
    portions: [{ unit: "FILLET", gramsPerUnit: 100 }],
  },
  { allOf: [["atum", "tuna"]], portions: [{ unit: "TABLESPOON", gramsPerUnit: 20 }] },
  {
    allOf: [
      ["sardinha", "sardine"],
      ["conserva", "canned"],
    ],
    portions: [{ unit: "UNIT", gramsPerUnit: 30 }],
  },
  {
    allOf: [COOKED],
    category: "FISH_AND_SEAFOOD",
    noneOf: ["camarao", "shrimp"],
    portions: [{ unit: "FILLET", gramsPerUnit: 100 }],
  },
  {
    allOf: [["presunto", "peito de peru", "blanquet", "ham", "turkey breast"]],
    portions: [{ unit: "SLICE", gramsPerUnit: 15 }],
  },

  // Leite e derivados
  { category: "DAIRY", allOf: [["requeijao", "cream cheese"]], portions: [{ unit: "TABLESPOON", gramsPerUnit: 30 }] },
  { category: "DAIRY", allOf: [["parmesao", "parmesan"]], portions: [{ unit: "TABLESPOON", gramsPerUnit: 10 }] },
  {
    category: "DAIRY",
    allOf: [["ricota", "cottage", "ricotta"]],
    portions: [{ unit: "TABLESPOON", gramsPerUnit: 25 }],
  },
  { category: "DAIRY", allOf: [["petit suisse"]], portions: [{ unit: "UNIT", gramsPerUnit: 45 }] },
  {
    category: "DAIRY",
    allOf: [["queijo minas", "minas frescal", "queijo branco"]],
    portions: [{ unit: "SLICE", gramsPerUnit: 30 }],
  },
  {
    category: "DAIRY",
    allOf: [["queijo", "cheese"]],
    noneOf: ["pao de queijo", "pastel", "omelete"],
    portions: [{ unit: "SLICE", gramsPerUnit: 20 }],
  },
  {
    category: "DAIRY",
    allOf: [["iogurte", "yogurt", "yoghurt", "coalhada"]],
    portions: [
      { unit: "UNIT", gramsPerUnit: 170 },
      { unit: "TABLESPOON", gramsPerUnit: 20 },
    ],
  },
  {
    category: "DAIRY",
    allOf: [["leite", "milk", "bebida lactea", "kefir"]],
    noneOf: ["po", "powder", "condensado", "coco", "creme de leite"],
    portions: [{ unit: "GLASS", gramsPerUnit: 200 }],
  },

  // Frutas
  { category: "FRUITS", allOf: [["banana"], ["nanica", "dagua"]], portions: [{ unit: "UNIT", gramsPerUnit: 90 }] },
  {
    category: "FRUITS",
    allOf: [["banana"]],
    noneOf: ["doce", "passa", "chips"],
    portions: [{ unit: "UNIT", gramsPerUnit: 70 }],
  },
  { allOf: [["maca", "apple"]], noneOf: ["suco", "juice"], portions: [{ unit: "UNIT", gramsPerUnit: 130 }] },
  { allOf: [["suco", "juice"]], portions: [{ unit: "GLASS", gramsPerUnit: 200 }] },
  {
    category: "FRUITS",
    allOf: [["laranja", "orange", "tangerina", "mexerica", "bergamota"]],
    portions: [{ unit: "UNIT", gramsPerUnit: 140 }],
  },
  { category: "FRUITS", allOf: [["mamao", "papaya"]], portions: [{ unit: "SLICE", gramsPerUnit: 150 }] },
  { category: "FRUITS", allOf: [["morango", "strawberr*"]], portions: [{ unit: "UNIT", gramsPerUnit: 12 }] },
  { category: "FRUITS", allOf: [["abacaxi", "pineapple"]], portions: [{ unit: "SLICE", gramsPerUnit: 75 }] },
  { category: "FRUITS", allOf: [["melancia", "watermelon"]], portions: [{ unit: "SLICE", gramsPerUnit: 200 }] },
  { category: "FRUITS", allOf: [["melao", "melon"]], portions: [{ unit: "SLICE", gramsPerUnit: 100 }] },
  { category: "FRUITS", allOf: [["pera", "pear"]], portions: [{ unit: "UNIT", gramsPerUnit: 130 }] },
  { category: "FRUITS", allOf: [["kiwi"]], portions: [{ unit: "UNIT", gramsPerUnit: 75 }] },
  { category: "FRUITS", allOf: [["abacate", "avocado"]], portions: [{ unit: "TABLESPOON", gramsPerUnit: 45 }] },

  // Gorduras, oleaginosas e açúcares
  {
    allOf: [["azeite", "olive oil"]],
    portions: [
      { unit: "TABLESPOON", gramsPerUnit: 13 },
      { unit: "TEASPOON", gramsPerUnit: 4 },
    ],
  },
  {
    category: "FATS_AND_OILS",
    allOf: [["manteiga", "margarina", "butter", "margarine"]],
    noneOf: ["couve", "alface"],
    portions: [
      { unit: "TEASPOON", gramsPerUnit: 5 },
      { unit: "TABLESPOON", gramsPerUnit: 15 },
    ],
  },
  {
    allOf: [["oleo", "oil"]],
    category: "FATS_AND_OILS",
    portions: [
      { unit: "TABLESPOON", gramsPerUnit: 12 },
      { unit: "TEASPOON", gramsPerUnit: 4 },
    ],
  },
  { allOf: [["pasta de amendoim", "peanut butter"]], portions: [{ unit: "TABLESPOON", gramsPerUnit: 15 }] },
  {
    allOf: [["amendoim", "peanut*"]],
    noneOf: ["pacoca", "pe-de-moleque", "chocolate"],
    portions: [{ unit: "TABLESPOON", gramsPerUnit: 17 }],
  },
  {
    category: "NUTS_AND_SEEDS",
    allOf: [["castanha-do-brasil", "castanha do para", "brazil nut"]],
    portions: [{ unit: "UNIT", gramsPerUnit: 4 }],
  },
  {
    category: "NUTS_AND_SEEDS",
    allOf: [["castanha-de-caju", "castanha de caju", "cashew"]],
    portions: [{ unit: "UNIT", gramsPerUnit: 2.5 }],
  },
  { category: "NUTS_AND_SEEDS", allOf: [["noz", "nozes", "walnut"]], portions: [{ unit: "UNIT", gramsPerUnit: 5 }] },
  {
    category: "NUTS_AND_SEEDS",
    allOf: [["amendoa", "almond", "linhaca", "gergelim", "chia", "flaxseed", "sesame"]],
    portions: [{ unit: "TABLESPOON", gramsPerUnit: 10 }],
  },
  {
    allOf: [["mel", "honey"]],
    portions: [
      { unit: "TEASPOON", gramsPerUnit: 7 },
      { unit: "TABLESPOON", gramsPerUnit: 20 },
    ],
  },
  {
    allOf: [["acucar", "sugar"]],
    portions: [
      { unit: "TEASPOON", gramsPerUnit: 5 },
      { unit: "TABLESPOON", gramsPerUnit: 15 },
    ],
  },

  // Hortaliças
  {
    allOf: [["tomate", "tomato"]],
    noneOf: ["molho", "extrato", "pure", "sauce"],
    portions: [
      { unit: "SLICE", gramsPerUnit: 15 },
      { unit: "UNIT", gramsPerUnit: 100 },
    ],
  },
  { allOf: [["cenoura", "carrot"], RAW], portions: [{ unit: "TABLESPOON", gramsPerUnit: 12 }] },
  { allOf: [COOKED], category: "VEGETABLES", portions: [{ unit: "TABLESPOON", gramsPerUnit: 25 }] },

  // Bebidas
  { allOf: [["refrigerante", "agua de coco", "soda"]], portions: [{ unit: "GLASS", gramsPerUnit: 200 }] },
]

/** Devolve as medidas caseiras de referência do alimento, com a primeira marcada como padrão, ou `[]`. */
export const resolveReferenceFoodPortions = ({
  names,
  category,
}: ResolveReferenceFoodPortionsInput): ReferenceFoodPortion[] => {
  const name = normalizeFoodName(Object.values(names).join(" | "))

  const rule = PORTION_RULES.find(
    candidate =>
      (candidate.category === undefined || candidate.category === category) &&
      candidate.allOf.every(terms => hasAnyFoodTerm(name, terms)) &&
      !hasAnyFoodTerm(name, candidate.noneOf ?? []),
  )

  return (rule?.portions ?? []).map((portion, index) => ({ ...portion, isDefault: index === 0 }))
}
