import { Profile } from "src/modules/profile/domain/entities/profile.entity"
import { User } from "../../domain/entities/user.entity"

export interface GetUserDetailsOutput {
  user: User
  profile: Profile
}
