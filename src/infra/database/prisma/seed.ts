import "dotenv/config"
import { PrismaNeon } from "@prisma/adapter-neon"
import { PrismaClient } from "generated/prisma/client"
import foods from "./foods-seed.json"

const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL })
const prisma = new PrismaClient({ adapter })

async function main() {
  await prisma.food.createMany({ data: foods as any })
  console.log(`${foods.length} alimentos importados.`)
}

main().finally(() => prisma.$disconnect())
