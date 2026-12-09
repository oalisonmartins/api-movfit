import { RequestMethod } from "@nestjs/common"
import { METHOD_METADATA, PATH_METADATA } from "@nestjs/common/constants"
import { WorkoutPlanController } from "./workout-plan.controller"

describe("WorkoutPlanController", () => {
  it("routes activate to PUT workouts/plans/me/:workoutPlanId/activation", () => {
    const route = WorkoutPlanController.prototype.activate

    expect(Reflect.getMetadata(METHOD_METADATA, route)).toBe(RequestMethod.PUT)
    expect(Reflect.getMetadata(PATH_METADATA, route)).toBe("workouts/plans/me/:workoutPlanId/activation")
  })
})
