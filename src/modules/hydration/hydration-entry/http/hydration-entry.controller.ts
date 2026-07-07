import { Body, Controller, Post } from "@nestjs/common";
import { IntakeWaterUseCase } from "src/modules/hydration/hydration-entry/application/usecases/intake-water.usecase";
import { IntakeWaterDto } from "src/modules/hydration/hydration-entry/http/dtos/intake-water.dto";

@Controller("hydrations/entries")
export class HydrationEntryController {
  constructor(private readonly intakeWaterUseCase: IntakeWaterUseCase) {}

  @Post()
  intakeWater(@Body() body: IntakeWaterDto) {
    return this.intakeWaterUseCase.execute(body.amountInMl);
  }
}
