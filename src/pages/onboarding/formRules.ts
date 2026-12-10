import type { DocumentFields } from '../archiving/shared/fields'

const filled = (values: (string | undefined)[]) => values.filter((value) => !!value && value.trim() !== '').length

/** How many of each section's fields are filled in, against the Figma's 0/3, QUESTION and 0/1. */
export function onboardingCounts(fields: DocumentFields) {
  return {
    intro: filled([fields.employer, fields.firstName, fields.lastName]),
    requestedBy: filled([fields.requestedBy]),
    costs: filled([fields.costCoverage]),
  }
}

/** Every field the Figma "user completes fields" screen has filled: the gender and all three sections. */
export function isOnboardingComplete(fields: DocumentFields) {
  const counts = onboardingCounts(fields)
  return !!fields.title.trim() && !!fields.gender && counts.intro === 3 && counts.requestedBy === 1 && counts.costs === 1
}
