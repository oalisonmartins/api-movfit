import { Injectable } from "@nestjs/common";
import { Profile } from "generated/prisma/client";
import { PrismaService } from "src/infra/database/prisma/prisma.service";
import { BaseRepository } from "src/infra/database/repositories/base.repository";
import { TransactionContextService } from "src/infra/database/services/transaction-context.service";
import { SetPersonalInfosInput } from "src/modules/onboarding/application/types/set-personal-infos.type";
import { UpdateProfileInput } from "src/modules/profile/application/types/update-profile.type";
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository";

@Injectable()
export class PrismaProfileRepository extends BaseRepository implements ProfileRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService
  ) {
    super(prisma, transactionContext);
  }

  async findOne(userId: string): Promise<Profile | null> {
    return await this.db.profile.findFirst({
      where: { userId },
    });
  }

  async create(userId: string, input: SetPersonalInfosInput): Promise<Profile> {
    return await this.db.profile.create({
      data: {
        userId,
        ...input,
      },
    });
  }

  async update(userId: string, data: UpdateProfileInput): Promise<Profile> {
    return await this.db.profile.update({
      where: { userId },
      data,
    });
  }
}
