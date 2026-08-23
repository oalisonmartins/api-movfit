import { ProfileHttpOutput } from "../../http/presenters/profile.presenter"
import { CreateProfileInput } from "./create-profile.type"

export interface UpdateProfileInput extends Partial<CreateProfileInput> {}

export interface UpdateProfileOutput {
  profile: ProfileHttpOutput
}
