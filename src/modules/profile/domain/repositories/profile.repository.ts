import { CreateProfileInput } from "../../application/types/create-profile.type"
import { UpdateProfileInput } from "../../application/types/update-profile.type"
import { Profile } from "../entities/profile.entity"

export abstract class ProfileRepository {
  abstract findOne(userId: string): Promise<Profile | null>
  abstract create(userId: string, input: CreateProfileInput): Promise<Profile>
  abstract update(userId: string, input: UpdateProfileInput): Promise<Profile>
}
