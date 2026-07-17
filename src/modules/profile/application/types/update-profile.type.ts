import { SetPersonalInfosRequest } from "src/modules/onboarding/application/types/set-personal-infos.type"
import { Profile } from "../../domain/entities/profile.entity"

export interface UpdateProfileRequest extends Partial<SetPersonalInfosRequest> {}

export interface UpdateProfileResponse {
  profile: Profile
}
