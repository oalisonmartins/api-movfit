import { Profile } from "../../domain/entities/profile.entity"
import { CreateProfileRequest } from "./create-profile.type"

export interface UpdateProfileRequest extends Partial<CreateProfileRequest> {}

export interface UpdateProfileResponse {
  profile: Profile
}
