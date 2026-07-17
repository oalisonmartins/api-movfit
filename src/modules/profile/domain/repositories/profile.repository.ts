import type { Profile } from "generated/prisma/client"
import type { UpdateProfileRequest } from "src/modules/profile/application/types/update-profile.type"

import type { SetPersonalInfosRequest } from "../../../onboarding/application/types/set-personal-infos.type"

export abstract class ProfileRepository {
  abstract findOne(userId: string): Promise<Profile | null>
  abstract create(userId: string, data: SetPersonalInfosRequest): Promise<Profile>
  abstract update(userId: string, data: UpdateProfileRequest): Promise<Profile>
}
