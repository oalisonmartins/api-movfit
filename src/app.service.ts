import { Injectable } from "@nestjs/common"
import { InjectRedis } from "@nestjs-modules/ioredis"
import Redis from "ioredis"
import { PrismaService } from "src/infra/database/prisma/prisma.service"

const CHECK_TIMEOUT_MS = 3_000

type DependencyStatus = "up" | "down"

@Injectable()
export class AppService {
  constructor(
    private readonly prisma: PrismaService,
    @InjectRedis() private readonly redis: Redis,
  ) {}

  async check() {
    const [database, redis] = await Promise.all([
      this.probe(() => this.prisma.$queryRaw`SELECT 1`),
      this.probe(() => this.redis.ping()),
    ])

    return { health: database === "up" && redis === "up", database, redis }
  }

  // Status only: the error (which can carry connection strings) is never returned.
  private async probe(run: () => Promise<unknown>): Promise<DependencyStatus> {
    let timer: NodeJS.Timeout | undefined

    try {
      await Promise.race([
        run(),
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error("timeout")), CHECK_TIMEOUT_MS)
        }),
      ])

      return "up"
    } catch {
      return "down"
    } finally {
      clearTimeout(timer)
    }
  }
}
