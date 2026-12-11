import "reflect-metadata"
import { plainToInstance } from "class-transformer"
import { validateSync } from "class-validator"
import { BODY_MEASUREMENT_SITES } from "src/modules/body-measurement/domain/enums/body-measurement-site.enum"
import { CompleteOnboardingRequestDto } from "./complete-onboarding.dto"

function getInvalidProperties(body: Record<string, unknown>): string[] {
  const dto = plainToInstance(CompleteOnboardingRequestDto, body)
  return validateSync(dto).map(error => error.property)
}

const profile = {
  goal: "LOSE_FAT",
  activityLevel: "MODERATELY_ACTIVE",
  biologicalSex: "MALE",
  birthDate: "1995-05-10",
  currentWeight: 78.4,
  height: 178,
  timezone: "America/Sao_Paulo",
  language: "pt",
  locale: "pt-BR",
  unitSystem: "METRIC",
}

const makeBody = (overrides: Record<string, unknown> = {}): Record<string, unknown> => ({
  profile,
  dietPreference: { dietType: "STANDARD", mealsPerDay: 4 },
  workoutPreference: {
    experienceLevel: "INTERMEDIATE",
    sessionsDuration: "MEDIUM",
    availableWeekDays: ["MONDAY", "WEDNESDAY"],
    availableTimePerDayInSeconds: 4200,
  },
  bodyMeasurement: { measurements: [{ site: "CHEST", value: 104.5 }] },
  ...overrides,
})

describe("CompleteOnboardingRequestDto", () => {
  it("should accept a valid body", () => {
    expect(getInvalidProperties(makeBody())).toEqual([])
  })

  describe("required steps", () => {
    it.each(["profile", "dietPreference", "workoutPreference"])("should reject the absence of %s", field => {
      expect(getInvalidProperties(makeBody({ [field]: undefined }))).toEqual([field])
    })

    it("should validate the nested profile", () => {
      expect(getInvalidProperties(makeBody({ profile: { ...profile, locale: "pt_br" } }))).toEqual(["profile"])
    })

    it("should validate the nested diet preference", () => {
      expect(getInvalidProperties(makeBody({ dietPreference: { dietType: "STANDARD", mealsPerDay: 0 } }))).toEqual([
        "dietPreference",
      ])
    })

    it("should validate the nested workout preference", () => {
      expect(
        getInvalidProperties(
          makeBody({
            workoutPreference: {
              experienceLevel: "INTERMEDIATE",
              sessionsDuration: "MEDIUM",
              availableTimePerDayInSeconds: 86401,
            },
          }),
        ),
      ).toEqual(["workoutPreference"])
    })
  })

  describe("bodyMeasurement", () => {
    it("should accept the absence of measurements", () => {
      expect(getInvalidProperties(makeBody({ bodyMeasurement: undefined }))).toEqual([])
    })

    it("should reject measurements that are not an array", () => {
      expect(
        getInvalidProperties(makeBody({ bodyMeasurement: { measurements: { site: "CHEST", value: 104.5 } } })),
      ).toEqual(["bodyMeasurement"])
    })

    it("should accept one measurement for each body measurement site", () => {
      const measurements = BODY_MEASUREMENT_SITES.map(site => ({ site, value: 30 }))

      expect(getInvalidProperties(makeBody({ bodyMeasurement: { measurements } }))).toEqual([])
    })

    it("should reject more measurements than body measurement sites", () => {
      const measurements = [...BODY_MEASUREMENT_SITES, "CHEST"].map(site => ({ site, value: 30 }))

      expect(getInvalidProperties(makeBody({ bodyMeasurement: { measurements } }))).toEqual(["bodyMeasurement"])
    })

    it.each([
      ["an unknown site", { site: "EARS", value: 30 }],
      ["a non-positive value", { site: "CHEST", value: 0 }],
      ["more than two decimal places", { site: "CHEST", value: 30.123 }],
    ])("should reject a measurement with %s", (_, measurement) => {
      expect(getInvalidProperties(makeBody({ bodyMeasurement: { measurements: [measurement] } }))).toEqual([
        "bodyMeasurement",
      ])
    })
  })
})
