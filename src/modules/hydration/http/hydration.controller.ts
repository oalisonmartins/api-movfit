import { Controller, Get } from "@nestjs/common"
import { GetHydrationProgressUsecase } from "src/modules/hydration/application/usecases/get-hydration-progress.usecase"

@Controller()
export class HydrationController {
  constructor(private readonly getHydrationProgressUsecase: GetHydrationProgressUsecase) {}

  @Get("me/hydration/progress")
  getHydrationProgress() {
    return this.getHydrationProgressUsecase.execute()
  }
}
