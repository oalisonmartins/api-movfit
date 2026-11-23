import "../../config/load-env"
import { PrismaNeon } from "@prisma/adapter-neon"
import { type Prisma, PrismaClient } from "generated/prisma/client"
import type { WorkoutSetTypeKey } from "generated/prisma/enums"
import foods from "./foods-seed.json"
import tacoFoods from "./taco-foods.json"

const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL })
const prisma = new PrismaClient({ adapter })

interface SystemWorkoutSetType {
  key: WorkoutSetTypeKey
  name: string
  isWorkingSet: boolean
}

const SYSTEM_WORKOUT_SET_TYPES: SystemWorkoutSetType[] = [
  { key: "WARM_UP", name: "Aquecimento", isWorkingSet: false },
  { key: "FEEDER", name: "Preparatória", isWorkingSet: false },
  { key: "NORMAL", name: "Válida", isWorkingSet: true },
  { key: "DROP_SET", name: "Drop-set", isWorkingSet: false },
  { key: "FAILURE", name: "Até a falha", isWorkingSet: false },
]

const main = async () => {
  const { count } = await prisma.food.createMany({ data: foods as Prisma.FoodCreateManyInput[], skipDuplicates: true })
  console.log(`${count} alimentos importados.`)

  const { count: tacoCount } = await prisma.food.createMany({
    data: tacoFoods.map(food => ({ ...food, source: "TACO" as const })),
    skipDuplicates: true,
  })
  console.log(`${tacoCount} alimentos da TACO importados.`)

  for (const setType of SYSTEM_WORKOUT_SET_TYPES) {
    await prisma.workoutSetType.upsert({
      where: { key: setType.key },
      create: setType,
      update: { name: setType.name, isWorkingSet: setType.isWorkingSet },
    })
  }
  console.log(`${SYSTEM_WORKOUT_SET_TYPES.length} tipos de série do sistema garantidos.`)
}

main().finally(() => prisma.$disconnect())
