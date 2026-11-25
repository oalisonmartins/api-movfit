import { findGenericGroup } from "../../domain/constants/food-curation.constant"
import type { FoodCategory } from "../../domain/enums/food-category.enum"
import type { FoodSource } from "../../domain/enums/food-source.enum"
import type { FoodTag } from "../../domain/enums/food-tag.enum"
import { hasAnyFoodTerm, normalizeFoodName } from "./normalize-food-name.util"

export interface ClassifyFoodInput {
  source: FoodSource
  externalId: string | null
  /** Nomes já resolvidos por idioma (ex.: `{ pt: "Arroz, tipo 1, cozido" }`). */
  names: Record<string, string>
  caloriesPer100g: number
  proteinsPer100g: number
  carbohydratesPer100g: number
  fatsPer100g: number
  totalSugarsPer100g: number | null
  addedSugarsPer100g: number | null
}

export interface ClassifyFoodOutput {
  category: FoodCategory | null
  tags: FoodTag[]
}

/**
 * Faixas de `externalId` da TACO (4ª edição), que numera os alimentos por grupo. Os grupos "miscelâneas" e
 * "outros industrializados" são refinados pelo nome em `refineTacoCategory`.
 */
const TACO_CATEGORY_RANGES: ReadonlyArray<{ from: number; to: number; category: FoodCategory }> = [
  { from: 1, to: 63, category: "CEREALS_AND_GRAINS" },
  { from: 64, to: 162, category: "VEGETABLES" },
  { from: 163, to: 258, category: "FRUITS" },
  { from: 259, to: 272, category: "FATS_AND_OILS" },
  { from: 273, to: 322, category: "FISH_AND_SEAFOOD" },
  { from: 323, to: 445, category: "MEATS" },
  { from: 446, to: 469, category: "DAIRY" },
  { from: 470, to: 483, category: "BEVERAGES" },
  { from: 484, to: 490, category: "EGGS" },
  { from: 491, to: 510, category: "SWEETS" },
  { from: 511, to: 524, category: "CONDIMENTS_AND_OTHERS" },
  { from: 525, to: 556, category: "PREPARED_DISHES" },
  { from: 557, to: 586, category: "LEGUMES" },
  { from: 587, to: 597, category: "NUTS_AND_SEEDS" },
]

const PROCESSED_MEAT_TERMS = [
  "apresuntado",
  "presunto",
  "salsicha",
  "linguica",
  "mortadela",
  "salame",
  "bacon",
  "toucinho",
  "hamburguer",
  "nugget",
  "blanquet",
  "peito de peru defumado",
  "sausage",
  "ham",
  "salami",
  "pepperoni",
  "hot dog",
]

/** Regras por palavra-chave para alimentos sem faixa conhecida (Open Food Facts, USDA). A primeira que casar vence. */
const CATEGORY_KEYWORD_RULES: ReadonlyArray<{ category: FoodCategory; terms: string[] }> = [
  { category: "PROCESSED_MEATS", terms: PROCESSED_MEAT_TERMS },
  {
    category: "BEVERAGES",
    terms: [
      "refrigerante",
      "suco",
      "cha",
      "cafe",
      "cerveja",
      "agua de coco",
      "isotonic*",
      "soda",
      "juice",
      "coffee",
      "tea",
      "beer",
    ],
  },
  {
    category: "SWEETS",
    terms: [
      "chocolate",
      "achocolatado",
      "bombom",
      "bala",
      "biscoito recheado",
      "doce",
      "geleia",
      "sorvete",
      "acucar",
      "brigadeiro",
      "candy",
      "cookie",
      "ice cream",
      "sugar",
      "jam",
    ],
  },
  {
    category: "DAIRY",
    terms: ["leite", "queijo", "iogurte", "requeijao", "coalhada", "kefir", "milk", "cheese", "yogurt", "yoghurt"],
  },
  { category: "EGGS", terms: ["ovo", "omelete", "egg"] },
  {
    category: "FISH_AND_SEAFOOD",
    terms: [
      "peixe",
      "atum",
      "sardinha",
      "salmao",
      "tilapia",
      "bacalhau",
      "camarao",
      "merluza",
      "fish",
      "tuna",
      "salmon",
      "sardine",
      "shrimp",
      "cod",
    ],
  },
  {
    category: "MEATS",
    terms: [
      "frango",
      "carne",
      "bovin*",
      "porco",
      "suin*",
      "peru",
      "patinho",
      "alcatra",
      "file mignon",
      "chicken",
      "beef",
      "pork",
      "turkey",
      "lamb",
      "steak",
    ],
  },
  {
    category: "LEGUMES",
    terms: [
      "feijao",
      "lentilha",
      "grao-de-bico",
      "grao de bico",
      "ervilha",
      "soja",
      "tofu",
      "bean",
      "lentil",
      "chickpea",
      "pea",
    ],
  },
  {
    category: "NUTS_AND_SEEDS",
    terms: [
      "amendoim",
      "castanha",
      "amendoa",
      "nozes",
      "noz",
      "chia",
      "linhaca",
      "gergelim",
      "pasta de amendoim",
      "peanut",
      "almond",
      "walnut",
      "cashew",
      "seed",
    ],
  },
  { category: "FATS_AND_OILS", terms: ["azeite", "oleo", "manteiga", "margarina", "oil", "butter"] },
  {
    category: "CEREALS_AND_GRAINS",
    terms: [
      "arroz",
      "aveia",
      "pao",
      "macarrao",
      "massa",
      "granola",
      "cuscuz",
      "tapioca",
      "milho",
      "torrada",
      "biscoito",
      "cereal",
      "rice",
      "oat",
      "bread",
      "pasta",
      "corn",
      "wheat",
    ],
  },
  {
    category: "FRUITS",
    terms: [
      "banana",
      "maca",
      "laranja",
      "mamao",
      "morango",
      "uva",
      "abacaxi",
      "manga",
      "melancia",
      "pera",
      "kiwi",
      "abacate",
      "apple",
      "orange",
      "strawberry",
      "grape",
      "fruit",
    ],
  },
  {
    category: "VEGETABLES",
    terms: [
      "alface",
      "tomate",
      "cenoura",
      "brocolis",
      "couve",
      "abobrinha",
      "batata",
      "mandioca",
      "beterraba",
      "espinafre",
      "lettuce",
      "tomato",
      "carrot",
      "broccoli",
      "potato",
      "spinach",
      "vegetable",
    ],
  },
]

const RED_MEAT_TERMS = [
  "bovin*",
  "carne",
  "boi",
  "vaca atolada",
  "porco",
  "suin*",
  "cordeiro",
  "carneiro",
  "cabrito",
  "vitela",
  "pernil",
  "lombo",
  "costela",
  "cupim",
  "picanha",
  "patinho",
  "alcatra",
  "maminha",
  "fraldinha",
  "musculo",
  "acem",
  "file mignon",
  "contra-file",
  "contra file",
  "bife",
  "charque",
  "carne-seca",
  "feijoada",
  "beef",
  "pork",
  "lamb",
  "veal",
  ...PROCESSED_MEAT_TERMS,
]

const POULTRY_ONLY_TERMS = ["frango", "galinha", "peru", "chicken", "turkey"]

const MILK_TERMS = [
  "leite",
  "queijo",
  "iogurte",
  "manteiga",
  "creme de leite",
  "requeijao",
  "nata",
  "coalhada",
  "chantilly",
  "chocolate ao leite",
  "doce de leite",
  "petit suisse",
  "bebida lactea",
  "whey",
  "milk",
  "cheese",
  "yogurt",
  "butter",
  "cream",
]

const NON_DAIRY_MILK_TERMS = [
  "leite de coco",
  "extrato soluvel",
  "leite de soja",
  "leite de amendoa",
  "coconut milk",
  "soy milk",
  "almond milk",
]

const LACTOSE_FREE_TERMS = ["sem lactose", "zero lactose", "lactose free", "lactose-free"]

const EGG_TERMS = ["ovo", "omelete", "gema", "clara", "maionese", "quindim", "pao de queijo", "egg", "mayonnaise"]

const GLUTEN_TERMS = [
  "trigo",
  "pao",
  "macarrao",
  "massa",
  "biscoito",
  "bolo",
  "torrada",
  "aveia",
  "cevada",
  "centeio",
  "malte",
  "cerveja",
  "pizza",
  "lasanha",
  "empada",
  "coxinha",
  "pastel",
  "esfiha",
  "quibe",
  "kibe",
  "tabule",
  "yakisoba",
  "milanesa",
  "empanado",
  "wheat",
  "bread",
  "pasta",
  "barley",
  "rye",
  "oat",
  "cookie",
  "cake",
]

const GLUTEN_FREE_TERMS = ["pao de queijo", "pasta de amendoim", "sem gluten", "gluten free", "gluten-free"]

const PEANUT_TERMS = ["amendoim", "pacoca", "pe-de-moleque", "peanut"]

const TREE_NUT_TERMS = [
  "castanha",
  "amendoa",
  "noz",
  "nozes",
  "avela",
  "pistache",
  "macadamia",
  "almond",
  "walnut",
  "cashew",
  "hazelnut",
  "pecan",
  "pistachio",
]

const SOY_TERMS = ["soja", "tofu", "shoyu", "soy"]

const OTHER_ANIMAL_ORIGIN_TERMS = [
  "mel",
  "gelatina",
  "mocoto",
  "caldo de carne",
  "caldo de galinha",
  "honey",
  "gelatin",
]

const HIGH_SODIUM_TERMS = [
  ...PROCESSED_MEAT_TERMS,
  "caldo de",
  "tablete",
  "salgad*",
  "sal grosso",
  "sal dietetico",
  "sal refinado",
  "tempero",
  "defumad*",
  "enlatad*",
  "conserva",
  "charque",
  "carne-seca",
  "shoyu",
  "azeitona",
  "picles",
  "parmesao",
  "salt",
  "salted",
  "cured",
  "canned",
  "pickled",
]

const ULTRA_PROCESSED_TERMS = [
  ...PROCESSED_MEAT_TERMS,
  "refrigerante",
  "biscoito recheado",
  "salgadinho",
  "achocolatado",
  "margarina",
  "macarrao instantaneo",
  "bebida lactea",
  "bebida isotonica",
  "nectar",
  "gelatina",
  "chantilly",
  "tempero a base",
  "caldo de",
  "soda",
  "instant noodles",
]

const NOT_HIGH_SUGAR_TERMS = [
  "batata doce",
  "milho doce",
  "agua doce",
  "erva-doce",
  "sem acucar",
  "zero acucar",
  "diet*",
  "sugar free",
]

const HIGH_SUGAR_TERMS = [
  "acucar",
  "curau",
  "mingau",
  "refrigerante",
  "achocolatado",
  "doce",
  "geleia",
  "chocolate",
  "bala",
  "mel",
  "melado",
  "xarope",
  "rapadura",
  "sugar",
  "candy",
  "syrup",
  "soda",
]

/** Alimentos normalmente consumidos crus apesar de terem "cru" no nome da TACO. */
const EDIBLE_RAW_TERMS = ["aveia", "granola", "flocos", "tapioca"]

/** Tubérculos e legumes que quase sempre se comem cozidos. */
const COOKED_VEGETABLE_TERMS = [
  "batata",
  "mandioca",
  "aipim",
  "inhame",
  "cara",
  "abobora",
  "chuchu",
  "berinjela",
  "maxixe",
  "jilo",
  "potato",
  "cassava",
]

const INGREDIENT_ONLY_TERMS = [
  "farinha",
  "polvilho",
  "fermento",
  "fecula",
  "amido",
  "po",
  "tablete",
  "extrato",
  "tomate pure",
  "molho",
  "flour",
  "powder",
  "starch",
]

/** "Fresca/fresco" é como a TACO marca peixes e carnes crus (ex.: "Dourada de água doce, fresca"). */
const RAW_TERMS = ["cru", "crua", "crus", "cruas", "fresca", "fresco", "raw"]

/** Nomes com preparo nunca são ingrediente cru, mesmo com "fresca" no nome ("Lasanha, massa fresca, cozida"). */
const COOKED_TERMS = [
  "cozid*",
  "grelhad*",
  "assad*",
  "frit*",
  "refogad*",
  "ensopad*",
  "cooked",
  "grilled",
  "roasted",
  "baked",
  "fried",
]

/** Grupos de origem vegetal: nomes como "couve manteiga" ou "queijo de soja" não indicam ingrediente animal. */
const PLANT_CATEGORIES: ReadonlySet<FoodCategory> = new Set(["VEGETABLES", "FRUITS", "LEGUMES", "NUTS_AND_SEEDS"])

/** Grupos em que o açúcar no nome não é açúcar adicionado ("água doce", "erva-doce"). */
const NO_SUGAR_KEYWORD_CATEGORIES: ReadonlySet<FoodCategory> = new Set([
  "FISH_AND_SEAFOOD",
  "MEATS",
  "VEGETABLES",
  "LEGUMES",
  "EGGS",
])

/** Grupos em que "cru" indica um ingrediente a ser preparado, não uma comida pronta. */
const COOK_BEFORE_EATING_CATEGORIES: ReadonlySet<FoodCategory> = new Set([
  "CEREALS_AND_GRAINS",
  "MEATS",
  "PROCESSED_MEATS",
  "FISH_AND_SEAFOOD",
  "LEGUMES",
  "EGGS",
])

const SUGAR_GRAMS_THRESHOLD = 15
const FAT_ENERGY_SHARE_FOR_OILS = 0.9
const MIN_CALORIES_FOR_OILS = 600

const findTacoCategory = (externalId: string | null): FoodCategory | null => {
  const numericId = Number(externalId)

  if (!Number.isInteger(numericId)) return null

  return TACO_CATEGORY_RANGES.find(range => numericId >= range.from && numericId <= range.to)?.category ?? null
}

const refineTacoCategory = (category: FoodCategory, name: string): FoodCategory => {
  if (category === "MEATS" && hasAnyFoodTerm(name, PROCESSED_MEAT_TERMS)) return "PROCESSED_MEATS"
  if (category === "MEATS" && hasAnyFoodTerm(name, ["caldo de"])) return "CONDIMENTS_AND_OTHERS"
  // A TACO lista os derivados de mandioca entre as hortaliças, mas pão de queijo leva queijo, leite e ovo.
  if (category === "VEGETABLES" && hasAnyFoodTerm(name, ["pao de queijo"])) return "CEREALS_AND_GRAINS"
  if (category === "LEGUMES" && hasAnyFoodTerm(name, ["pacoca", "pe-de-moleque"])) return "SWEETS"
  if (category === "CONDIMENTS_AND_OTHERS" && hasAnyFoodTerm(name, ["leite de coco"])) return "FATS_AND_OILS"

  return category
}

const inferCategoryFromMacros = ({ caloriesPer100g, fatsPer100g }: ClassifyFoodInput): FoodCategory | null => {
  const fatEnergyShare = caloriesPer100g > 0 ? (fatsPer100g * 9) / caloriesPer100g : 0

  if (caloriesPer100g >= MIN_CALORIES_FOR_OILS && fatEnergyShare >= FAT_ENERGY_SHARE_FOR_OILS) return "FATS_AND_OILS"

  return null
}

const resolveCategory = (input: ClassifyFoodInput, name: string): FoodCategory | null => {
  // Alimento médio de variedades (ex.: maçã): o grupo já diz a categoria das variedades da TACO.
  if (input.source === "GENERIC" && input.externalId) {
    const genericGroup = findGenericGroup(input.externalId)

    if (genericGroup) return genericGroup.category
  }

  if (input.source === "TACO") {
    const tacoCategory = findTacoCategory(input.externalId)

    if (tacoCategory) return refineTacoCategory(tacoCategory, name)
  }

  const keywordCategory = CATEGORY_KEYWORD_RULES.find(rule => hasAnyFoodTerm(name, rule.terms))?.category

  return keywordCategory ?? inferCategoryFromMacros(input)
}

const isRawIngredient = (category: FoodCategory | null, name: string): boolean => {
  if (hasAnyFoodTerm(name, INGREDIENT_ONLY_TERMS)) return true
  if (!hasAnyFoodTerm(name, RAW_TERMS) || hasAnyFoodTerm(name, [...EDIBLE_RAW_TERMS, ...COOKED_TERMS])) return false
  if (category === "VEGETABLES") return hasAnyFoodTerm(name, COOKED_VEGETABLE_TERMS)

  return category !== null && COOK_BEFORE_EATING_CATEGORIES.has(category)
}

/** Laticínios adoçados: iogurtes com sabor, petit suisse, bebidas lácteas, leite condensado. */
const SWEETENED_DAIRY_TERMS = ["sabor", "petit suisse", "bebida lactea", "achocolatado", "condensado"]

/** Miúdos: nutritivos, mas pouco aceitos; só aparecem como sugestão para quem já os come. */
const OFFAL_TERMS = [
  "figado",
  "coracao",
  "moela",
  "bucho",
  "lingua",
  "rim",
  "rins",
  "tripa",
  "dobradinha",
  "mocoto",
  "miudo*",
  "sarapatel",
  "liver",
  "heart",
  "gizzard",
  "tripe",
]

const FRIED_TERMS = ["frit*", "milanesa", "empanad*", "fried", "breaded"]

const isHighSugar = (input: ClassifyFoodInput, category: FoodCategory | null, name: string): boolean => {
  if (category === "SWEETS") return true
  if (category === "DAIRY" && hasAnyFoodTerm(name, SWEETENED_DAIRY_TERMS)) return true
  const canUseSugarKeywords = category === null || !NO_SUGAR_KEYWORD_CATEGORIES.has(category)

  if (canUseSugarKeywords && hasAnyFoodTerm(name, HIGH_SUGAR_TERMS) && !hasAnyFoodTerm(name, NOT_HIGH_SUGAR_TERMS)) {
    return true
  }

  // Açúcar natural de frutas e laticínios não conta: só o adicionado ou, sem esse dado, o total de produtos industrializados.
  const sugarsPer100g =
    input.addedSugarsPer100g ?? (category === "FRUITS" || category === "DAIRY" ? null : input.totalSugarsPer100g)

  return sugarsPer100g !== null && sugarsPer100g >= SUGAR_GRAMS_THRESHOLD
}

/**
 * Classifica um alimento em categoria e marcadores (alérgenos, origem animal, preparo) a partir do nome, da origem
 * e dos macros. Função pura: é usada tanto pelo enriquecimento persistido quanto em memória pelo planejador.
 */
export const classifyFood = (input: ClassifyFoodInput): ClassifyFoodOutput => {
  const name = normalizeFoodName(Object.values(input.names).join(" | "))
  const category = resolveCategory(input, name)
  const tags = new Set<FoodTag>()
  const isPlantFood = category !== null && PLANT_CATEGORIES.has(category)
  const hasAnimalTerm = (terms: readonly string[]) => !isPlantFood && hasAnyFoodTerm(name, terms)

  const isMeat =
    category === "MEATS" ||
    category === "PROCESSED_MEATS" ||
    (category !== "FATS_AND_OILS" && hasAnimalTerm([...RED_MEAT_TERMS, ...POULTRY_ONLY_TERMS]))

  if (isMeat) {
    tags.add("CONTAINS_MEAT")

    if (hasAnyFoodTerm(name, RED_MEAT_TERMS)) tags.add("CONTAINS_RED_MEAT")
  }

  if (
    category === "FISH_AND_SEAFOOD" ||
    hasAnimalTerm([
      "peixe",
      "camarao",
      "bacalhau",
      "atum",
      "sardinha",
      "fish",
      "shrimp",
      "tuna",
      "tacaca",
      "vatapa",
      "acaraje",
    ])
  ) {
    tags.add("CONTAINS_FISH_OR_SEAFOOD")
  }

  const isDairy = (category === "DAIRY" || hasAnimalTerm(MILK_TERMS)) && !hasAnyFoodTerm(name, NON_DAIRY_MILK_TERMS)

  if (isDairy) {
    tags.add("CONTAINS_MILK")

    if (!hasAnyFoodTerm(name, LACTOSE_FREE_TERMS)) tags.add("CONTAINS_LACTOSE")
  }

  if (category === "EGGS" || hasAnimalTerm(EGG_TERMS)) tags.add("CONTAINS_EGG")
  if (hasAnyFoodTerm(name, GLUTEN_TERMS) && !hasAnyFoodTerm(name, GLUTEN_FREE_TERMS)) tags.add("CONTAINS_GLUTEN")
  if (hasAnyFoodTerm(name, PEANUT_TERMS)) tags.add("CONTAINS_PEANUT")
  if (hasAnyFoodTerm(name, TREE_NUT_TERMS)) tags.add("CONTAINS_TREE_NUTS")
  // Óleo de soja refinado não carrega a proteína alergênica (e é isento de declaração de alergênico).
  if (hasAnyFoodTerm(name.replaceAll("oleo de soja", ""), SOY_TERMS)) tags.add("CONTAINS_SOY")

  const hasAnimalIngredient =
    tags.has("CONTAINS_MEAT") ||
    tags.has("CONTAINS_FISH_OR_SEAFOOD") ||
    tags.has("CONTAINS_MILK") ||
    tags.has("CONTAINS_EGG") ||
    hasAnimalTerm(OTHER_ANIMAL_ORIGIN_TERMS)

  if (hasAnimalIngredient) tags.add("ANIMAL_ORIGIN")
  if (isHighSugar(input, category, name)) tags.add("HIGH_SUGAR")
  if (category === "PROCESSED_MEATS" || hasAnyFoodTerm(name, HIGH_SODIUM_TERMS)) tags.add("HIGH_SODIUM")
  if (isRawIngredient(category, name)) tags.add("RAW_INGREDIENT")
  if (category === "PROCESSED_MEATS" || hasAnyFoodTerm(name, ULTRA_PROCESSED_TERMS)) tags.add("ULTRA_PROCESSED")
  if (hasAnimalTerm(OFFAL_TERMS)) tags.add("OFFAL")
  if (hasAnyFoodTerm(name, FRIED_TERMS)) tags.add("FRIED")

  return { category, tags: [...tags].sort() }
}
