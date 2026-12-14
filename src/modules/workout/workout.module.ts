import { Module } from "@nestjs/common"
import { DatabaseModule } from "src/infra/database/database.module"
import { PrismaWorkoutDayRepository } from "src/modules/workout/workout-plan/infra/repositories/prisma-workout-day.repository"
import { PrismaWorkoutPlanRepository } from "src/modules/workout/workout-plan/infra/repositories/prisma-workout-plan.repository"
import { PrismaWorkoutSessionRepository } from "src/modules/workout/workout-plan/infra/repositories/prisma-workout-session.repository"
import { PrismaWorkoutPreferenceRepository } from "src/modules/workout/workout-preference/infra/repositories/prisma-workout-preference.repository"

import { RejectedExerciseRepository } from "./rejected-exercise/domain/repositories/rejected-exercise.repository"
import { PrismaRejectedExerciseRepository } from "./rejected-exercise/infrastructure/repositories/prisma-rejected-exercise.repository"
import { WorkoutDayRepository } from "./workout-plan/domain/repositories/workout-day.repository"
import { WorkoutPlanRepository } from "./workout-plan/domain/repositories/workout-plan.repository"
import { WorkoutSessionRepository } from "./workout-plan/domain/repositories/workout-session.repository"
import { WorkoutPreferenceRepository } from "./workout-preference/domain/repositories/workout-preference.repository"
import { CompletedWorkoutSessionRepository } from "./workout-session/domain/repositories/completed-workout-session.repository"
import { PrismaCompletedWorkoutSessionRepository } from "./workout-session/infra/repositories/prisma-completed-workout-session.repository"
import { WorkoutSetTypeRepository } from "./workout-set-type/domain/repositories/workout-set-type.repository"
import { PrismaWorkoutSetTypeRepository } from "./workout-set-type/infra/repositories/prisma-workout-set-type.repository"

@Module({
  imports: [DatabaseModule],
  providers: [
    { provide: WorkoutPreferenceRepository, useClass: PrismaWorkoutPreferenceRepository },
    { provide: WorkoutPlanRepository, useClass: PrismaWorkoutPlanRepository },
    { provide: WorkoutDayRepository, useClass: PrismaWorkoutDayRepository },
    { provide: WorkoutSessionRepository, useClass: PrismaWorkoutSessionRepository },
    { provide: WorkoutSetTypeRepository, useClass: PrismaWorkoutSetTypeRepository },
    { provide: CompletedWorkoutSessionRepository, useClass: PrismaCompletedWorkoutSessionRepository },
    { provide: RejectedExerciseRepository, useClass: PrismaRejectedExerciseRepository },
  ],
  exports: [
    WorkoutPreferenceRepository,
    WorkoutPlanRepository,
    WorkoutDayRepository,
    WorkoutSessionRepository,
    WorkoutSetTypeRepository,
    CompletedWorkoutSessionRepository,
    RejectedExerciseRepository,
  ],
})
export class WorkoutModule {}
