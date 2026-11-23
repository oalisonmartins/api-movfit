import type { HealthProfile } from "../entities/health-profile.entity"
import type { UpsertHealthProfileInput } from "./types/upsert-health-profile.type"

export abstract class HealthProfileRepository {
  abstract findOne(userId: string): Promise<HealthProfile | null>
  abstract upsert(input: UpsertHealthProfileInput): Promise<HealthProfile>
  abstract delete(userId: string): Promise<void>
}
