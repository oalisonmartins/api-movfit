import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common'
import { FoodSource } from 'generated/prisma/enums'
import { TransactionClient } from 'generated/prisma/internal/prismaNamespace'
import { RequestContextService } from 'src/common/services/request-context.service'
import { TransactionRunner } from 'src/infra/database/domain/contracts/transaction.contract'
import { CreateDietUsecase } from 'src/modules/diet/application/usecases/create-diet.usecase'
import { CreateDietInput } from 'src/modules/diet/http/types/create-diet.types'
import { FoodRepository } from 'src/modules/food/domain/repositories/food.repository'

describe('CreateDietUsecase', () => {
  let sut: CreateDietUsecase

  let foodRepository: Partial<jest.Mocked<FoodRepository>>
  let requestContext: Partial<jest.Mocked<RequestContextService>>
  let transaction: jest.Mocked<TransactionRunner>

  let tx: TransactionClient

  beforeEach(() => {
    tx = {
      diet: {
        findFirst: jest.fn(),
        update: jest.fn(),
        create: jest.fn().mockResolvedValue({
          id: 'dieta-0',
          createdAt: new Date(),
          updatedAt: new Date(),
          userId: 'fake-id-123',
          goal: 'BULKING',
          isActive: true,
          totalCalorieInKcal: 1000,
          totalProteinInGrams: 1000,
          totalCarbInGrams: 1000,
          totalFatInGrams: 1000,
        }),
      },
      meal: {
        create: jest.fn(),
      },
    } as unknown as TransactionClient

    foodRepository = {
      findManyByIds: jest.fn().mockResolvedValue([
        {
          id: 'food-1',
          name: 'Arroz branco',
          description: 'Arroz branco cozido',
          coverImageUrl: null,
          source: FoodSource.TACO,
          isRecipe: false,
          caloriePer100gInKcal: 250,
          proteinPer100gInGrams: 200,
          carbPer100gInGrams: 250,
          fatPer100gInGrams: 125,
          createdAt: new Date('2026-01-01T00:00:00Z'),
          updatedAt: new Date('2026-01-01T00:00:00Z'),
          userId: null,
        },
        {
          id: 'food-2',
          name: 'Peito de frango',
          description: 'Peito de frango grelhado',
          coverImageUrl: null,
          source: FoodSource.TACO,
          isRecipe: false,
          caloriePer100gInKcal: 250,
          proteinPer100gInGrams: 400,
          carbPer100gInGrams: 250,
          fatPer100gInGrams: 125,
          createdAt: new Date('2026-01-01T00:00:00Z'),
          updatedAt: new Date('2026-01-01T00:00:00Z'),
          userId: null,
        },
      ]),
    }

    requestContext = {
      getUserId: jest.fn().mockReturnValue('fake-id-123'),
      getDietPreference: {
        userId: 'fake-id-123',
        id: 'fake-id-345',
        createdAt: new Date(),
        updatedAt: new Date(),
        generationType: 'MANUAL',
        goal: 'BULKING',
      },
    }

    transaction = {
      run: jest.fn().mockImplementation(async (callback) => callback(tx)),
    }

    sut = new CreateDietUsecase(
      foodRepository as unknown as FoodRepository,
      requestContext as unknown as RequestContextService,
      transaction,
    )
  })

  it('Deve inicializar o usecase', () => {
    expect(foodRepository).toBeDefined()
    expect(requestContext).toBeDefined()
    expect(transaction).toBeDefined()
    expect(sut).toBeDefined()
  })

  it('Deve lançar erro caso for geração automática', async () => {
    if (requestContext.getDietPreference) {
      requestContext.getDietPreference.generationType = 'AUTO'
    }

    const creationInput: CreateDietInput = {
      goal: 'BULKING',
      meals: [
        {
          foods: [
            {
              amountInGrams: 100,
              foodId: 'food-1',
            },
          ],
          name: 'Café da manhã',
          scheduledTimeInSeconds: 64000,
        },
      ],
    }

    await expect(sut.execute(creationInput)).rejects.toThrow(
      new BadRequestException({
        message:
          'Você está no modo de geração automática de dieta. Altere para o modo manual ou utilize nossa geração automática de dieta',
        code: 'INVALID_GENERATION_TYPE',
      }),
    )
  })

  it('Deve lançar erro caso exista duas refeições no mesmo horário', async () => {
    const creationInput: CreateDietInput = {
      goal: 'BULKING',
      meals: [
        {
          foods: [
            {
              amountInGrams: 100,
              foodId: 'food-1',
            },
          ],
          name: 'Café da manhã',
          scheduledTimeInSeconds: 64000,
        },
        {
          foods: [
            {
              amountInGrams: 100,
              foodId: 'food-1',
            },
            {
              amountInGrams: 140,
              foodId: 'food-2',
            },
            {
              amountInGrams: 260,
              foodId: 'food-1',
            },
          ],
          name: 'Almoço',
          scheduledTimeInSeconds: 64000,
        },
      ],
    }

    await expect(sut.execute(creationInput)).rejects.toThrow(
      new ConflictException({
        message: 'Já existe uma refeição nesse horário',
        code: 'MEAL_TIME_CONFLICT',
      }),
    )
  })

  it('Deve lançar erro caso um alimento não existente seja passado', async () => {
    const creationInput: CreateDietInput = {
      goal: 'BULKING',
      meals: [
        {
          foods: [
            {
              amountInGrams: 100,
              foodId: 'food-1',
            },
          ],
          name: 'Café da manhã',
          scheduledTimeInSeconds: 64000,
        },
        {
          foods: [
            {
              amountInGrams: 100,
              foodId: 'food-1',
            },
            {
              amountInGrams: 140,
              foodId: 'food-4',
            },
            {
              amountInGrams: 260,
              foodId: 'food-1',
            },
          ],
          name: 'Almoço',
          scheduledTimeInSeconds: 87000,
        },
      ],
    }

    await expect(sut.execute(creationInput)).rejects.toThrow(
      new NotFoundException({
        message: `O alimento com ID: food-4 não foi encontrado`,
        code: `FOOD_NOT_FOUND`,
      }),
    )
  })

  it('Deve validar e criar uma dieta corretamente', async () => {
    const creationInput: CreateDietInput = {
      goal: 'BULKING',
      meals: [
        {
          foods: [
            {
              amountInGrams: 100,
              foodId: 'food-1',
            },
          ],
          name: 'Café da manhã',
          scheduledTimeInSeconds: 64000,
        },
        {
          foods: [
            {
              amountInGrams: 100,
              foodId: 'food-1',
            },
            {
              amountInGrams: 100,
              foodId: 'food-2',
            },
            {
              amountInGrams: 100,
              foodId: 'food-1',
            },
          ],
          name: 'Almoço',
          scheduledTimeInSeconds: 87000,
        },
      ],
    }

    const diet = await sut.execute(creationInput)

    expect(foodRepository.findManyByIds).toHaveBeenCalledWith(['food-1', 'food-2'])
    expect(transaction.run).toHaveBeenCalledTimes(1)
    expect(tx.diet.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          userId: requestContext.getUserId(),
          isActive: true,
        }),
      }),
    )

    expect(tx.diet.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          userId: requestContext.getUserId(),
          goal: creationInput.goal,
          totalCalorieInKcal: 1000,
          totalCarbInGrams: 1000,
          totalFatInGrams: 500,
          totalProteinInGrams: 1000,
          isActive: true,
        }),
      }),
    )

    for (const meal of creationInput.meals) {
      expect(tx.meal.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            userId: requestContext.getUserId(),
            dietId: 'dieta-0',
            name: meal.name,
            scheduledTimeInSeconds: meal.scheduledTimeInSeconds,
            foods: expect.objectContaining({
              createMany: expect.objectContaining({
                data: meal.foods.map((food) =>
                  expect.objectContaining({
                    amountInGrams: food.amountInGrams,
                    foodId: food.foodId,
                  }),
                ),
              }),
            }),
          }),
        }),
      )
    }

    expect(diet).toEqual({
      id: 'dieta-0',
      goal: 'BULKING',
      totalCalorieInKcal: 1000,
      totalProteinInGrams: 1000,
      totalCarbInGrams: 1000,
      totalFatInGrams: 1000,
    })
  })

  it('Deve validar, desativar a dieta ativa atualmente e criar uma nova dieta', async () => {
    const creationInput: CreateDietInput = {
      goal: 'BULKING',
      meals: [
        {
          foods: [
            {
              amountInGrams: 100,
              foodId: 'food-1',
            },
          ],
          name: 'Café da manhã',
          scheduledTimeInSeconds: 64000,
        },
        {
          foods: [
            {
              amountInGrams: 100,
              foodId: 'food-1',
            },
            {
              amountInGrams: 100,
              foodId: 'food-2',
            },
            {
              amountInGrams: 100,
              foodId: 'food-1',
            },
          ],
          name: 'Almoço',
          scheduledTimeInSeconds: 87000,
        },
      ],
    }

    jest.spyOn(tx.diet, 'findFirst').mockResolvedValue({
      id: 'dieta-ativa-1',
      goal: 'CUTTING',
      isActive: true,
      totalCalorieInKcal: 1000,
      totalCarbInGrams: 1000,
      totalFatInGrams: 1000,
      totalProteinInGrams: 1000,
      userId: requestContext.getUserId() as string,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    const diet = await sut.execute(creationInput)

    expect(foodRepository.findManyByIds).toHaveBeenCalledWith(['food-1', 'food-2'])

    expect(transaction.run).toHaveBeenCalledTimes(1)

    expect(tx.diet.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          userId: requestContext.getUserId() as string,
          isActive: true,
        }),
      }),
    )

    expect(tx.diet.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          id: 'dieta-ativa-1',
          userId: requestContext.getUserId(),
        }),
        data: expect.objectContaining({
          isActive: false,
        }),
      }),
    )

    expect(tx.diet.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          userId: requestContext.getUserId() as string,
          goal: creationInput.goal,
          totalCalorieInKcal: 1000,
          totalCarbInGrams: 1000,
          totalFatInGrams: 500,
          totalProteinInGrams: 1000,
          isActive: true,
        }),
      }),
    )

    for (const meal of creationInput.meals) {
      expect(tx.meal.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            userId: requestContext.getUserId() as string,
            dietId: 'dieta-0',
            name: meal.name,
            scheduledTimeInSeconds: meal.scheduledTimeInSeconds,
            foods: expect.objectContaining({
              createMany: expect.objectContaining({
                data: meal.foods.map((food) =>
                  expect.objectContaining({
                    amountInGrams: food.amountInGrams,
                    foodId: food.foodId,
                  }),
                ),
              }),
            }),
          }),
        }),
      )
    }

    expect(diet).toEqual({
      id: 'dieta-0',
      goal: 'BULKING',
      totalCalorieInKcal: 1000,
      totalProteinInGrams: 1000,
      totalCarbInGrams: 1000,
      totalFatInGrams: 1000,
    })
  })
})
