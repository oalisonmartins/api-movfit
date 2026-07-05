import { Injectable } from "@nestjs/common";
import { Profile } from "generated/prisma/client";
import { PrismaService } from "src/infra/database/prisma.service";
import { TransactionContextService } from "src/infra/database/providers/transaction-context.service";
import { BaseRepository } from "src/infra/prisma/repositories/base.repository";
import { SetPersonalInfosInput } from "src/modules/onboarding/application/types/set-personal-infos.type";
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository";
import { UpdateProfileInput } from "src/modules/profile/application/types/update-profile.type";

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
