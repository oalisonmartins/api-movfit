import { Profile } from "../../domain/entities/profile.entity"
import { CreateProfileInput } from "./create-profile.type"

export interface UpdateProfileInput extends Partial<CreateProfileInput> {}

export interface UpdateProfileOutput {
  profile: Profile
}
