import { Profile } from "src/modules/profile/domain/entities/profile.entity"
import { User } from "../../domain/entities/user.entity"

export interface GetMeResponse {
  user: User
  profile: Profile
}
