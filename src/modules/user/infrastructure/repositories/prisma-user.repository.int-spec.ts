import { createIntegrationPrisma } from "../../../../../test/support/create-integration-prisma"
import { PrismaUserRepository } from "./prisma-user.repository"

describe("PrismaUserRepository (integration)", () => {
  const { prisma, transactionContext } = createIntegrationPrisma()
  const repository = new PrismaUserRepository(prisma, transactionContext)
  const createdIds: string[] = []

  beforeAll(() => prisma.$connect())

  afterEach(async () => {
    await prisma.user.deleteMany({ where: { id: { in: createdIds } } })
    createdIds.length = 0
  })

  afterAll(() => prisma.$disconnect())

  const createUser = async () => {
    const user = await repository.create({
      name: "User Int",
      email: `user-${crypto.randomUUID()}@test.dev`,
      password: "hash",
    })
    createdIds.push(user.id)

    return user
  }

  it("creates a user and finds it by id and email", async () => {
    const user = await createUser()

    expect((await repository.findOneById(user.id))?.email).toBe(user.email)
    expect((await repository.findOneByEmail(user.email))?.id).toBe(user.id)
    expect(await repository.findOneById(crypto.randomUUID())).toBeNull()
  })

  it("rejects a duplicated email", async () => {
    const user = await createUser()

    await expect(repository.create({ name: "Other", email: user.email, password: "hash" })).rejects.toThrow()
  })

  it("changes the password and stamps passwordChangedAt, then clears it", async () => {
    const user = await createUser()

    await repository.changePassword(user.id, "new-hash")
    const changed = await prisma.user.findUniqueOrThrow({ where: { id: user.id } })

    expect(changed.passwordHash).toBe("new-hash")
    expect(changed.passwordChangedAt).not.toBeNull()

    await repository.clearPassword(user.id)

    expect((await prisma.user.findUniqueOrThrow({ where: { id: user.id } })).passwordHash).toBeNull()
  })

  it("deletes the user together with plans, diets and sessions", async () => {
    const user = await createUser()
    await prisma.workoutPlan.create({
      data: {
        userId: user.id,
        name: "Plan",
        goal: "GAIN_MUSCLE",
        workoutDays: { create: { name: "Day", weekDay: "MONDAY", estimatedDurationInSeconds: 3600 } },
      },
    })

    await repository.delete(user.id)

    expect(await prisma.user.count({ where: { id: user.id } })).toBe(0)
    expect(await prisma.workoutPlan.count({ where: { userId: user.id } })).toBe(0)
  })

  it("exports user data without the password hash and returns null for unknown users", async () => {
    const user = await createUser()

    expect(JSON.stringify(await repository.findDataExport(user.id))).not.toContain("passwordHash")
    expect(await repository.findDataExport(crypto.randomUUID())).toBeNull()
  })
})
