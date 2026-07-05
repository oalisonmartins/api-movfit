import { Injectable } from "@nestjs/common";
import { User } from "generated/prisma/client";
import { UserUpdateInput } from "generated/prisma/models";
import { PrismaService } from "src/infra/database/prisma.service";
import { TransactionContextService } from "src/infra/database/providers/transaction-context.service";
import { BaseRepository } from "src/infra/prisma/repositories/base.repository";
import { UserRepository } from "src/modules/users/repositories/user.repository";
import { CreateUserInput } from "src/modules/users/types/create-user.type";

@Injectable()
export class PrismaUsersRepository extends BaseRepository implements UserRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService
  ) {
    super(prisma, transactionContext);
  }

  async create(input: CreateUserInput): Promise<User> {
    return await this.db.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash: input.password,
      },
    });
  }

  async findOneById(userId: string): Promise<User | null> {
    return await this.db.user.findUnique({
      where: { id: userId },
    });
  }

  async findOneByEmail(email: string): Promise<User | null> {
    return await this.db.user.findUnique({
      where: { email },
    });
  }

  async update(userId: string, input: UserUpdateInput): Promise<User> {
    return await this.db.user.update({
      where: { id: userId },
      data: input,
    });
  }
}
