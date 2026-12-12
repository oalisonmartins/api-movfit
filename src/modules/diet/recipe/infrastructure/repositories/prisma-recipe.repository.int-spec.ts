import { createIntegrationPrisma } from "../../../../../../test/support/create-integration-prisma"
import { createIntegrationUser } from "../../../../../../test/support/create-integration-user"
import { PrismaRecipeRepository } from "./prisma-recipe.repository"

describe("PrismaRecipeRepository (integration)", () => {
  const { prisma, transactionContext } = createIntegrationPrisma()
  const repository = new PrismaRecipeRepository(prisma, transactionContext)
  let userId: string
  let foodId: string

  beforeAll(() => prisma.$connect())

  beforeEach(async () => {
    userId = (await createIntegrationUser(prisma, "recipe")).id
    foodId = (
      await prisma.food.create({
        data: {
          name: { "pt-BR": ["Arroz"] },
          source: "GENERIC",
          caloriesPer100g: 130,
          proteinsPer100g: 2.5,
          carbohydratesPer100g: 28,
          fatsPer100g: 0.3,
        },
      })
    ).id
  })

  afterEach(async () => {
    await prisma.user.deleteMany({ where: { id: userId } })
    await prisma.food.deleteMany({ where: { id: foodId } })
  })

  afterAll(() => prisma.$disconnect())

  const input = (name: string) => ({
    name,
    ingredientFoods: [
      {
        foodId,
        amountInGrams: 100,
        calories: 130,
        proteinsInGrams: 2,
        carbohydratesInGrams: 28,
        fatsInGrams: 0,
        fibersInGrams: null,
        addedSugarsInGrams: null,
        totalSugarsInGrams: null,
      },
    ],
  })

  it("creates a recipe with its ingredients and finds it only for the owner", async () => {
    const recipe = await repository.create("pt-BR", userId, input("Bowl"))

    expect(recipe.name).toBe("Bowl")
    expect(await prisma.recipeFood.count({ where: { recipeId: recipe.id } })).toBe(1)
    expect((await repository.findOne("pt-BR", userId, recipe.id))?.id).toBe(recipe.id)
    expect(await repository.findOne("pt-BR", crypto.randomUUID(), recipe.id)).toBeNull()
  })

  it("archives and unarchives a recipe", async () => {
    const recipe = await repository.create("pt-BR", userId, input("Bowl"))

    await repository.archive(userId, recipe.id)
    expect((await prisma.recipe.findUniqueOrThrow({ where: { id: recipe.id } })).archivedAt).not.toBeNull()

    await repository.unarchive(userId, recipe.id)
    expect((await prisma.recipe.findUniqueOrThrow({ where: { id: recipe.id } })).archivedAt).toBeNull()
  })

  it("does not delete or archive a recipe of another user", async () => {
    const recipe = await repository.create("pt-BR", userId, input("Bowl"))
    const otherUserId = crypto.randomUUID()

    await expect(repository.delete(otherUserId, recipe.id)).rejects.toThrow()
    await repository.archive(otherUserId, recipe.id)

    expect((await prisma.recipe.findUniqueOrThrow({ where: { id: recipe.id } })).archivedAt).toBeNull()
  })

  it("deletes a recipe together with its ingredients", async () => {
    const recipe = await repository.create("pt-BR", userId, input("Bowl"))

    await repository.delete(userId, recipe.id)

    expect(await prisma.recipe.count({ where: { id: recipe.id } })).toBe(0)
    expect(await prisma.recipeFood.count({ where: { recipeId: recipe.id } })).toBe(0)
    expect(await repository.isUsedInMeals(userId, recipe.id)).toBe(false)
  })
})
