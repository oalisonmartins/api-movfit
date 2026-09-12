import type { GetLatestBodyMeasurementLogOutput } from "../../application/types/get-latest-body-measurement-log.type"
import { BodyMeasurementLogDto } from "./body-measurement-log.dto"

export class GetLatestBodyMeasurementLogResponseDto implements GetLatestBodyMeasurementLogOutput {
  bodyMeasurementLog: BodyMeasurementLogDto
}
