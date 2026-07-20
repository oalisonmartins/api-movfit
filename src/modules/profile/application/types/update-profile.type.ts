import { ProfileHttpResponse } from "../../http/presenters/profile.presenter"
import { CreateProfileRequest } from "./create-profile.type"

export interface UpdateProfileRequest extends Partial<CreateProfileRequest> {}

export interface UpdateProfileResponse {
  profile: ProfileHttpResponse
}
