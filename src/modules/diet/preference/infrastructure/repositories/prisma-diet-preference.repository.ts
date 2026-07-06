import { Injectable } from "@nestjs/common";
import { PrismaService } from "src/infra/database/prisma/prisma.service";
import { BaseRepository } from "src/infra/database/repositories/base.repository";
import { TransactionContextService } from "src/infra/database/services/transaction-context.service";
import { UpdateDietPreferenceInput } from "src/modules/diet/preference/application/types/update-diet-preferences.types";
import { SetDietPreferencesInput } from "src/modules/onboarding/application/types/set-diet-preferences.type";

import { DietPreference } from "../../domain/entities/diet-preference.entity";
import { DietPreferenceRepository } from "../../domain/repositories/diet-preference.repository";

@Injectable()
export class PrismaDietPreferencesRepository extends BaseRepository implements DietPreferenceRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService
  ) {
    super(prisma, transactionContext);
  }

  async findOne(userId: string): Promise<DietPreference | null> {
    return this.db.dietPreference.findUnique({
      where: { userId },
    });
  }

  async create(userId: string, input: SetDietPreferencesInput): Promise<DietPreference> {
    return this.db.dietPreference.create({
      data: {
        userId,
        goal: input.goal,
        generationType: input.generationType,
      },
    });
  }

  async update(userId: string, input: UpdateDietPreferenceInput): Promise<DietPreference> {
    return this.db.dietPreference.update({
      where: { userId },
      data: {
        generationType: input.generationType,
        goal: input.goal,
      },
    });
  }
}
