import { Controller, Get } from "@nestjs/common";
import { GetHydrationProgressUsecase } from "src/modules/hydration/application/usecases/get-hydration-progress.usecase";

@Controller("hydrations")
export class HydrationController {
  constructor(private readonly getHydrationProgressUsecase: GetHydrationProgressUsecase) {}

  @Get("progress")
  getHydrationProgress() {
    return this.getHydrationProgressUsecase.execute();
  }
}
