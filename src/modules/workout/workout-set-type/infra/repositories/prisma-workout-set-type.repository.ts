import { Injectable } from "@nestjs/common"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import type { WorkoutSetType } from "../../domain/entities/workout-set-type.entity"
import type { WorkoutSetTypeKey } from "../../domain/enums/workout-set-type-key.enum"
import type {
  CreateWorkoutSetTypeRepositoryInput,
  FindAvailableWorkoutSetTypesByIdsInput,
  FindCustomWorkoutSetTypeByIdInput,
  FindCustomWorkoutSetTypeByNameInput,
  ReplaceWorkoutSetTypeInPlannedSetsInput,
  RestoreWorkoutSetTypeRepositoryInput,
} from "../../domain/repositories/types/workout-set-type-repository.type"
import { WorkoutSetTypeRepository } from "../../domain/repositories/workout-set-type.repository"
import { WorkoutSetTypeMapper } from "../mappers/workout-set-type.mapper"

@Injectable()
export class PrismaWorkoutSetTypeRepository extends BaseRepository implements WorkoutSetTypeRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async findAvailable(userId: string): Promise<WorkoutSetType[]> {
    const workoutSetTypes = await this.db.workoutSetType.findMany({
      where: { archivedAt: null, OR: [{ userId: null }, { userId }] },
      orderBy: { createdAt: "asc" },
    })

    return workoutSetTypes.map(WorkoutSetTypeMapper.toDomain)
  }

  async findAvailableByIds({ workoutSetTypeIds, userId }: FindAvailableWorkoutSetTypesByIdsInput) {
    const workoutSetTypes = await this.db.workoutSetType.findMany({
      where: { id: { in: workoutSetTypeIds }, archivedAt: null, OR: [{ userId: null }, { userId }] },
    })

    return workoutSetTypes.map(WorkoutSetTypeMapper.toDomain)
  }

  async findSystemByKey(key: WorkoutSetTypeKey): Promise<WorkoutSetType | null> {
    const workoutSetType = await this.db.workoutSetType.findUnique({ where: { key } })

    return workoutSetType ? WorkoutSetTypeMapper.toDomain(workoutSetType) : null
  }

  async findCustomById({ workoutSetTypeId, userId }: FindCustomWorkoutSetTypeByIdInput) {
    const workoutSetType = await this.db.workoutSetType.findFirst({
      where: { id: workoutSetTypeId, userId, archivedAt: null },
    })

    return workoutSetType ? WorkoutSetTypeMapper.toDomain(workoutSetType) : null
  }

  async findCustomByName({ name, userId }: FindCustomWorkoutSetTypeByNameInput) {
    const workoutSetType = await this.db.workoutSetType.findFirst({
      where: { userId, name: { equals: name, mode: "insensitive" } },
    })

    return workoutSetType ? WorkoutSetTypeMapper.toDomain(workoutSetType) : null
  }

  async create({ userId, name, isWorkingSet }: CreateWorkoutSetTypeRepositoryInput): Promise<WorkoutSetType> {
    const workoutSetType = await this.db.workoutSetType.create({ data: { userId, name, isWorkingSet } })

    return WorkoutSetTypeMapper.toDomain(workoutSetType)
  }

  async restore({ workoutSetTypeId, name, isWorkingSet }: RestoreWorkoutSetTypeRepositoryInput) {
    const workoutSetType = await this.db.workoutSetType.update({
      where: { id: workoutSetTypeId },
      data: { name, isWorkingSet, archivedAt: null },
    })

    return WorkoutSetTypeMapper.toDomain(workoutSetType)
  }

  async hasPerformedSets(workoutSetTypeId: string): Promise<boolean> {
    const performedSet = await this.db.workoutSet.findFirst({
      where: { typeId: workoutSetTypeId },
      select: { id: true },
    })

    return performedSet !== null
  }

  async replaceInPlannedSets({
    fromWorkoutSetTypeId,
    toWorkoutSetTypeId,
  }: ReplaceWorkoutSetTypeInPlannedSetsInput): Promise<void> {
    await this.db.workoutPlannedSet.updateMany({
      where: { typeId: fromWorkoutSetTypeId },
      data: { typeId: toWorkoutSetTypeId },
    })
  }

  async archive(workoutSetTypeId: string): Promise<void> {
    await this.db.workoutSetType.update({ where: { id: workoutSetTypeId }, data: { archivedAt: new Date() } })
  }

  async delete(workoutSetTypeId: string): Promise<void> {
    await this.db.workoutSetType.delete({ where: { id: workoutSetTypeId } })
  }
}
