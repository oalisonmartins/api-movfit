import { Injectable } from "@nestjs/common"
import { PrismaService } from "src/infra/database/prisma/prisma.service"
import { BaseRepository } from "src/infra/database/repositories/base.repository"
import { TransactionContextService } from "src/infra/database/services/transaction-context.service"
import { UploadedImageReferenceRepository } from "../../domain/repositories/uploaded-image-reference.repository"

@Injectable()
export class PrismaUploadedImageReferenceRepository extends BaseRepository implements UploadedImageReferenceRepository {
  constructor(
    readonly prisma: PrismaService,
    readonly transactionContext: TransactionContextService,
  ) {
    super(prisma, transactionContext)
  }

  async findReferencedKeys(keys: string[]): Promise<string[]> {
    if (keys.length === 0) return []

    const rows = await this.db.$queryRaw<{ key: string }[]>`
      SELECT candidate.key
      FROM unnest(${keys}::text[]) AS candidate(key)
      WHERE EXISTS (
        SELECT 1
        FROM "recipes"
        WHERE cover_image_url LIKE '%/' || candidate.key
      ) OR EXISTS (
        SELECT 1
        FROM "workout_days"
        WHERE cover_image_url LIKE '%/' || candidate.key
      )
    `

    return rows.map(row => row.key)
  }
}
