import type { FoodCategory } from "../enums/food-category.enum"

/**
 * Alimentos da TACO pouco usados no dia a dia, ocultos da busca e das sugestões (`externalId`): misturas em pó e
 * ingredientes industriais, temperos e ervas de macros desprezíveis, frutas e peixes muito regionais e óleos raros.
 * Pratos regionais continuam visíveis: são comida do dia a dia de quem mora na região.
 */
export const UNCOMMON_TACO_EXTERNAL_IDS: ReadonlySet<string> = new Set([
  // Misturas e ingredientes industriais
  "14", // Bolo, mistura para
  "23", // Cereais, mingau, milho, infantil
  "24", // Cereais, mistura para vitamina
  "30", // Curau, milho verde, mistura para
  "47", // Pamonha, barra para cozimento
  "60", // Pastel, massa, frita
  "502", // Geléia, mocotó, natural
  "503", // Glicose de milho
  "519", // Tempero a base de sal
  "522", // Chantilly, spray
  "552", // Tucupi, com pimenta-de-cheiro
  // Temperos e ervas
  "81", // Alfavaca
  "82", // Alho
  "108", // Cebolinha
  "114", // Coentro, folhas desidratadas
  "133", // Manjericão
  "153", // Salsa
  // Hortaliças e frutas muito regionais ou raras
  "104", // Caruru
  "105", // Catalonha, crua
  "106", // Catalonha, refogada
  "128", // Jurubeba
  "155", // Serralha
  "156", // Taioba
  "166", // Abiu
  "183", // Cacau, cru
  "184", // Cajá-Manga
  "196", // Fruta-pão
  "205", // Jambo
  "206", // Jamelão
  "223", // Macaúba
  "227", // Mamão verde, doce em calda
  "240", // Nêspera
  "253", // Tucumã
  // Óleos raros
  "267", // Óleo, de babaçu
  "271", // Óleo, de pequi
  // Peixes muito regionais
  "289", // Corimbatá, assado
  "290", // Corimbatá, cozido
  "297", // Lambari, congelado, frito
])

export interface GenericFoodGroup {
  /** `externalId` do alimento médio (fonte `GENERIC`). */
  key: string
  category: FoodCategory
  /**
   * Nome por idioma. Em português, os nomes das variedades entram depois do nome médio: a tela mostra o primeiro, e a
   * busca por "maçã fuji" ou "feijão preto" continua encontrando o alimento.
   */
  names: { pt: string; en: string; es: string }
  /** Variedades da TACO (`externalId`) que viram este alimento e ficam ocultas. */
  tacoExternalIds: readonly string[]
}

/**
 * Variedades com macros quase iguais que a maioria das pessoas não sabe diferenciar (tipos de maçã, banana, laranja,
 * feijão…): viram um alimento só, com a média dos nutrientes. A diferença de calorias entre as variedades de cada grupo
 * fica abaixo de ~20% da média, menor que a variação natural entre frutas do mesmo tipo e que a tolerância de ±20% da
 * ANVISA para rótulos. Grupos com diferença real de macros (cortes de carne, queijos, pães) não são unificados.
 */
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
    // Sem a banana-da-terra, que tem 30% mais calorias e costuma ser comida cozida ou frita.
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
    // Tipos 1 e 2; o integral continua separado (tem mais fibra e as pessoas o escolhem de propósito).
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
    // Soja, milho, girassol e canola: 884 kcal e 100 g de gordura em todos. Azeite e dendê continuam separados.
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
    // A de 80% de lipídeos continua separada (tem 20% mais calorias).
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
