import { BODY_MEASUREMENT_SITES } from "src/modules/body-measurement/domain/enums/body-measurement-site.enum"
import { GetSuggestedMeasurementMusclesUseCase } from "../get-suggested-measurement-muscles.use-case"

describe("GetSuggestedMeasurementMusclesUseCase", () => {
  it("suggests the muscles emphasized on the workout preference step", async () => {
    const workoutPreferenceRepository = {
      findOne: jest.fn().mockResolvedValue({ emphasizedMuscles: ["CHEST", "BICEPS"] }),
    }
    const requestContext = { getUserId: jest.fn().mockReturnValue("user-1") }
    const useCase = new GetSuggestedMeasurementMusclesUseCase(workoutPreferenceRepository as any, requestContext as any)

    const result = await useCase.execute()

    expect(result.suggestedMuscles).toEqual(["CHEST", "BICEPS"])
    expect(result.availableSites).toEqual([...BODY_MEASUREMENT_SITES])
  })

  it("suggests no muscle when the user has no workout preference yet", async () => {
    const workoutPreferenceRepository = { findOne: jest.fn().mockResolvedValue(null) }
    const requestContext = { getUserId: jest.fn().mockReturnValue("user-1") }
    const useCase = new GetSuggestedMeasurementMusclesUseCase(workoutPreferenceRepository as any, requestContext as any)

    const result = await useCase.execute()

    expect(result.suggestedMuscles).toEqual([])
  })
})
