import type { FoodCategory } from "../enums/food-category.enum"

export const UNCOMMON_TACO_EXTERNAL_IDS: ReadonlySet<string> = new Set([
  "14",
  "23",
  "24",
  "30",
  "47",
  "60",
  "502",
  "503",
  "519",
  "522",
  "552",
  "81",
  "82",
  "108",
  "114",
  "133",
  "153",
  "104",
  "105",
  "106",
  "128",
  "155",
  "156",
  "166",
  "183",
  "184",
  "196",
  "205",
  "206",
  "223",
  "227",
  "240",
  "253",
  "267",
  "271",
  "289",
  "290",
  "297",
])

export interface GenericFoodGroup {
  key: string
  category: FoodCategory
  names: { pt: string; en: string; es: string }
  tacoExternalIds: readonly string[]
}

export const GENERIC_FOOD_GROUPS: readonly GenericFoodGroup[] = [
  {
    key: "maca-crua",
    category: "FRUITS",
    names: { pt: "Maçã, com casca, crua", en: "Apple, with skin, raw", es: "Manzana, con cáscara, cruda" },
    tacoExternalIds: ["221", "222"],
  },
  {
    key: "banana-crua",
    category: "FRUITS",
    names: { pt: "Banana, crua", en: "Banana, raw", es: "Banana, cruda" },
    tacoExternalIds: ["177", "178", "179", "180", "181", "182"],
  },
  {
    key: "laranja-crua",
    category: "FRUITS",
    names: { pt: "Laranja, crua", en: "Orange, raw", es: "Naranja, cruda" },
    tacoExternalIds: ["208", "210", "212", "214", "216"],
  },
  {
    key: "laranja-suco",
    category: "FRUITS",
    names: { pt: "Laranja, suco", en: "Orange juice", es: "Naranja, jugo" },
    tacoExternalIds: ["209", "211", "213", "215", "217"],
  },
  {
    key: "mamao-cru",
    category: "FRUITS",
    names: { pt: "Mamão, cru", en: "Papaya, raw", es: "Papaya, cruda" },
    tacoExternalIds: ["225", "226"],
  },
  {
    key: "manga-crua",
    category: "FRUITS",
    names: { pt: "Manga, crua", en: "Mango, raw", es: "Mango, crudo" },
    tacoExternalIds: ["228", "229", "231"],
  },
  {
    key: "pera-crua",
    category: "FRUITS",
    names: { pt: "Pera, crua", en: "Pear, raw", es: "Pera, cruda" },
    tacoExternalIds: ["242", "243"],
  },
  {
    key: "uva-crua",
    category: "FRUITS",
    names: { pt: "Uva, crua", en: "Grapes, raw", es: "Uva, cruda" },
    tacoExternalIds: ["256", "257"],
  },
  {
    key: "goiaba-crua",
    category: "FRUITS",
    names: { pt: "Goiaba, com casca, crua", en: "Guava, with skin, raw", es: "Guayaba, con cáscara, cruda" },
    tacoExternalIds: ["197", "200"],
  },
  {
    key: "mexerica-crua",
    category: "FRUITS",
    names: { pt: "Mexerica, crua", en: "Tangerine, raw", es: "Mandarina, cruda" },
    tacoExternalIds: ["237", "238", "251"],
  },
  {
    key: "limao-suco",
    category: "FRUITS",
    names: { pt: "Limão, suco", en: "Lime juice", es: "Limón, jugo" },
    tacoExternalIds: ["218", "219"],
  },
  {
    key: "alface-crua",
    category: "VEGETABLES",
    names: { pt: "Alface, crua", en: "Lettuce, raw", es: "Lechuga, cruda" },
    tacoExternalIds: ["77", "78", "79", "80"],
  },
  {
    key: "pimentao-cru",
    category: "VEGETABLES",
    names: { pt: "Pimentão, cru", en: "Bell pepper, raw", es: "Pimiento, crudo" },
    tacoExternalIds: ["143", "144", "145"],
  },
  {
    key: "repolho-cru",
    category: "VEGETABLES",
    names: { pt: "Repolho, cru", en: "Cabbage, raw", es: "Repollo, crudo" },
    tacoExternalIds: ["149", "150"],
  },
  {
    key: "abobrinha-crua",
    category: "VEGETABLES",
    names: { pt: "Abobrinha, crua", en: "Zucchini, raw", es: "Calabacín, crudo" },
    tacoExternalIds: ["71", "73"],
  },
  {
    key: "palmito-conserva",
    category: "VEGETABLES",
    names: { pt: "Palmito, em conserva", en: "Hearts of palm, canned", es: "Palmito, en conserva" },
    tacoExternalIds: ["138", "139"],
  },
  {
    key: "arroz-branco-cozido",
    category: "CEREALS_AND_GRAINS",
    names: { pt: "Arroz, branco, cozido", en: "Rice, white, cooked", es: "Arroz, blanco, cocido" },
    tacoExternalIds: ["3", "5"],
  },
  {
    key: "cereais-milho-flocos",
    category: "CEREALS_AND_GRAINS",
    names: { pt: "Cereais, milho, flocos", en: "Corn flakes", es: "Copos de maíz" },
    tacoExternalIds: ["21", "22"],
  },
  {
    key: "feijao-cozido",
    category: "LEGUMES",
    names: { pt: "Feijão, cozido", en: "Beans, cooked", es: "Frijoles, cocidos" },
    tacoExternalIds: ["561", "563", "565", "567", "569", "571", "573"],
  },
  {
    key: "oleo-vegetal",
    category: "FATS_AND_OILS",
    names: { pt: "Óleo, vegetal", en: "Vegetable oil", es: "Aceite, vegetal" },
    tacoExternalIds: ["268", "269", "270", "272"],
  },
  {
    key: "manteiga",
    category: "FATS_AND_OILS",
    names: { pt: "Manteiga", en: "Butter", es: "Mantequilla" },
    tacoExternalIds: ["261", "262"],
  },
  {
    key: "margarina",
    category: "FATS_AND_OILS",
    names: { pt: "Margarina, 65% de lipídeos", en: "Margarine, 65% fat", es: "Margarina, 65% de grasa" },
    tacoExternalIds: ["263", "265", "266"],
  },
  {
    key: "acucar-branco",
    category: "SWEETS",
    names: { pt: "Açúcar, branco", en: "Sugar, white", es: "Azúcar, blanco" },
    tacoExternalIds: ["492", "494"],
  },
  {
    key: "salmao-grelhado",
    category: "FISH_AND_SEAFOOD",
    names: { pt: "Salmão, grelhado", en: "Salmon, grilled", es: "Salmón, a la parrilla" },
    tacoExternalIds: ["315", "317"],
  },
]

const GENERIC_GROUP_BY_TACO_EXTERNAL_ID = new Map(
  GENERIC_FOOD_GROUPS.flatMap(group => group.tacoExternalIds.map(externalId => [externalId, group] as const)),
)

const GENERIC_GROUP_BY_KEY = new Map(GENERIC_FOOD_GROUPS.map(group => [group.key, group]))

export const findGenericGroupOfTacoFood = (externalId: string): GenericFoodGroup | null =>
  GENERIC_GROUP_BY_TACO_EXTERNAL_ID.get(externalId) ?? null

export const findGenericGroup = (key: string): GenericFoodGroup | null => GENERIC_GROUP_BY_KEY.get(key) ?? null
