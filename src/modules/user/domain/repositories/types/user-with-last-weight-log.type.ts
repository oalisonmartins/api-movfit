import type { Profile } from "src/modules/profile/domain/entities/profile.entity"
import type { WeightLog } from "src/modules/weight-log/domain/entities/weight-log.entity"
import type { User } from "../../entities/user.entity"

export interface UserWithLastWeightLog {
  user: User
  profile: Profile | null
  weightLog: WeightLog | null
}
