import "dotenv/config"
import { PrismaNeon } from "@prisma/adapter-neon"
import { type Prisma, PrismaClient } from "generated/prisma/client"
import foods from "./foods-seed.json"

const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL })
const prisma = new PrismaClient({ adapter })

const SYSTEM_WORKOUT_SET_TYPES = [
  { name: "Aquecimento", isWorkingSet: false },
  { name: "Preparatória", isWorkingSet: false },
  { name: "Válida", isWorkingSet: true },
]

const main = async () => {
  await prisma.food.createMany({ data: foods as Prisma.FoodCreateManyInput[] })
  console.log(`${foods.length} alimentos importados.`)

  // Tipos do sistema têm userId nulo, então o upsert pelo unique composto não se aplica.
  for (const setType of SYSTEM_WORKOUT_SET_TYPES) {
    const existentSetType = await prisma.workoutSetType.findFirst({
      where: { userId: null, name: setType.name },
    })

    if (!existentSetType) {
      await prisma.workoutSetType.create({ data: setType })
    }
  }
  console.log(`${SYSTEM_WORKOUT_SET_TYPES.length} tipos de série do sistema garantidos.`)
}

main().finally(() => prisma.$disconnect())
