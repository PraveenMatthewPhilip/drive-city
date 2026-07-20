import type { LicenseType, LicenseTypeOption, RegistrationType } from "@/types/people"
import type { LessonClassType } from "@/types/classes"

export type RequirementType = "special" | "manual_training"

export interface ClassRequirement {
  classType: LessonClassType
  minimumHours: number
  description: string
}

export interface LicenseRequirements {
  licenseType: LicenseType
  registrationType: RegistrationType
  requirements: ClassRequirement[]
  totalMinimumHours: number
}

export const LICENSE_REQUIREMENTS: LicenseRequirements[] = [
  {
    licenseType: "class-b",
    registrationType: "new",
    requirements: [
      {
        classType: "uberlandfahrt",
        minimumHours: 5,
        description: "Cross-country driving",
      },
      {
        classType: "autobahnfahrt",
        minimumHours: 4,
        description: "Autobahn/motorway driving",
      },
      {
        classType: "nachfahrt",
        minimumHours: 3,
        description: "Night/dusk driving",
      },
    ],
    totalMinimumHours: 12,
  },
  {
    licenseType: "class-b",
    registrationType: "conversion",
    requirements: [
      {
        classType: "uberlandfahrt",
        minimumHours: 5,
        description: "Cross-country driving",
      },
      {
        classType: "autobahnfahrt",
        minimumHours: 4,
        description: "Autobahn/motorway driving",
      },
      {
        classType: "nachfahrt",
        minimumHours: 3,
        description: "Night/dusk driving",
      },
    ],
    totalMinimumHours: 12,
  },
  {
    licenseType: "class-b197",
    registrationType: "new",
    requirements: [
      {
        classType: "uberlandfahrt",
        minimumHours: 5,
        description: "Cross-country driving",
      },
      {
        classType: "autobahnfahrt",
        minimumHours: 4,
        description: "Autobahn/motorway driving",
      },
      {
        classType: "nachfahrt",
        minimumHours: 3,
        description: "Night/dusk driving",
      },
      {
        classType: "manual",
        minimumHours: 10,
        description: "Manual transmission training (B197)",
      },
    ],
    totalMinimumHours: 22,
  },
  {
    licenseType: "class-b197",
    registrationType: "conversion",
    requirements: [
      {
        classType: "manual",
        minimumHours: 10,
        description: "Manual transmission training (B197 conversion)",
      },
    ],
    totalMinimumHours: 10,
  },
  {
    licenseType: "class-b78",
    registrationType: "new",
    requirements: [
      {
        classType: "uberlandfahrt",
        minimumHours: 5,
        description: "Cross-country driving",
      },
      {
        classType: "autobahnfahrt",
        minimumHours: 4,
        description: "Autobahn/motorway driving",
      },
      {
        classType: "nachfahrt",
        minimumHours: 3,
        description: "Night/dusk driving",
      },
    ],
    totalMinimumHours: 12,
  },
  {
    licenseType: "class-b78",
    registrationType: "conversion",
    requirements: [],
    totalMinimumHours: 0,
  },
]

export function getLicenseRequirements(
  licenseType: LicenseType,
  registrationType: RegistrationType,
  licenseTypes: LicenseTypeOption[] = []
): LicenseRequirements | undefined {
  const configured = licenseTypes.find((lt) => lt.id === licenseType)
  const configuredReqs = configured?.requirements?.[registrationType]

  if (configuredReqs !== undefined) {
    return {
      licenseType,
      registrationType,
      requirements: configuredReqs.map((req) => ({
        classType: req.classType as LessonClassType,
        minimumHours: req.minimumHours,
        description: req.description,
      })),
      totalMinimumHours: configuredReqs.reduce(
        (total, req) => total + req.minimumHours,
        0
      ),
    }
  }

  return LICENSE_REQUIREMENTS.find(
    (req) => req.licenseType === licenseType && req.registrationType === registrationType
  )
}

export interface RequirementProgress {
  classType: LessonClassType
  description: string
  minimumHours: number
  completedHours: number
  isComplete: boolean
  progressPercentage: number
}

export interface OverallProgress {
  totalMinimumHours: number
  totalCompletedHours: number
  overallProgressPercentage: number
  isComplete: boolean
  requirements: RequirementProgress[]
}

export function calculateProgress(
  licenseType: LicenseType,
  registrationType: RegistrationType,
  completedClasses: Array<{ classType: LessonClassType; durationMinutes: number }>,
  licenseTypes: LicenseTypeOption[] = []
): OverallProgress {
  const requirements = getLicenseRequirements(licenseType, registrationType, licenseTypes)

  if (!requirements) {
    return {
      totalMinimumHours: 0,
      totalCompletedHours: 0,
      overallProgressPercentage: 0,
      isComplete: true,
      requirements: [],
    }
  }

  const requirementProgress: RequirementProgress[] = requirements.requirements.map((req) => {
    const completedHours = completedClasses
      .filter((cls) => cls.classType === req.classType)
      .reduce((total, cls) => total + cls.durationMinutes / 60, 0)

    const progressPercentage = Math.min((completedHours / req.minimumHours) * 100, 100)
    const isComplete = completedHours >= req.minimumHours

    return {
      classType: req.classType,
      description: req.description,
      minimumHours: req.minimumHours,
      completedHours,
      isComplete,
      progressPercentage,
    }
  })

  const totalCompletedHours = requirementProgress.reduce(
    (total, req) => total + req.completedHours,
    0
  )
  const overallProgressPercentage = Math.min(
    (totalCompletedHours / requirements.totalMinimumHours) * 100,
    100
  )
  const isComplete = overallProgressPercentage >= 100

  return {
    totalMinimumHours: requirements.totalMinimumHours,
    totalCompletedHours,
    overallProgressPercentage,
    isComplete,
    requirements: requirementProgress,
  }
}
