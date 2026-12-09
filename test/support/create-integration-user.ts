import type { PrismaService } from "src/infra/database/prisma/prisma.service"

export function createIntegrationUser(prisma: PrismaService, label: string) {
  return prisma.user.create({
    data: {
      name: `${label} Int`,
      email: `${label}-${crypto.randomUUID()}@test.dev`,
      profile: {
        create: {
          goal: "MAINTENANCE",
          activityLevel: "MODERATELY_ACTIVE",
          biologicalSex: "MALE",
          birthDate: new Date("1990-01-01"),
          heightInCm: 180,
          currentWeightInKg: 80,
          timezone: "America/Sao_Paulo",
          locale: "pt-BR",
          language: "pt-BR",
        },
      },
    },
  })
}
