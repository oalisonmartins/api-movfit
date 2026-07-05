import { Injectable } from "@nestjs/common";
import { DietPreference } from "generated/prisma/client";
import { PrismaService } from "src/infra/database/prisma.service";
import { TransactionContextService } from "src/infra/database/providers/transaction-context.service";
import { BaseRepository } from "src/infra/prisma/repositories/base.repository";
import { UpdateDietPreferencesInput } from "src/modules/diet/preferences/application/types/update-diet-preferences.types";
import { DietPreferenceRepository } from "src/modules/diet/preferences/domain/repositories/diet-preferences.repository";
import { SetDietPreferencesInput } from "src/modules/onboarding/application/types/set-diet-preferences.type";

@Injectable()
export class PrismaDietPreferencesRepository extends BaseRepository implements DietPreferenceRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService
  ) {
    super(prisma, transactionContext);
  }

  async create(userId: string, input: SetDietPreferencesInput): Promise<DietPreference> {
    return await this.db.dietPreference.create({
      data: {
        userId,
        goal: input.goal,
        generationType: input.generationType,
      },
    });
  }

  async findOne(userId: string): Promise<DietPreference | null> {
    return await this.db.dietPreference.findUnique({
      where: { userId },
    });
  }

  async update(userId: string, input: UpdateDietPreferencesInput): Promise<DietPreference> {
    return await this.db.dietPreference.update({
      where: { userId },
      data: {
        generationType: input.generationType,
        goal: input.goal,
      },
    });
  }
}
