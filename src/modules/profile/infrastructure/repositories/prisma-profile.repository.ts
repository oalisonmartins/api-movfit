import { Injectable } from "@nestjs/common"
import { Profile } from "generated/prisma/client"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import { SetPersonalInfosRequest } from "src/modules/onboarding/application/types/set-personal-infos.type"
import { UpdateProfileRequest } from "src/modules/profile/application/types/update-profile.type"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"

@Injectable()
export class PrismaProfileRepository extends BaseRepository implements ProfileRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async findOne(userId: string): Promise<Profile | null> {
    return this.db.profile.findFirst({
      where: { userId },
    })
  }

  async create(userId: string, data: SetPersonalInfosRequest): Promise<Profile> {
    return this.db.profile.create({
      data: {
        userId,
        ...data,
      },
    })
  }

  async update(userId: string, data: UpdateProfileRequest): Promise<Profile> {
    return this.db.profile.update({
      where: { userId },
      data,
    })
  }
}
