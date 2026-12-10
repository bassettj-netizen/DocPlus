import { TEMPLATES, type Template } from '../archiving/shared/data'
import { WORK_AID_TEMPLATE_ID } from './paths'

/**
 * The templates in this account: Haufe's, plus any company templates the user
 * has saved. Archiving's list also has company templates made by colleagues;
 * they're left out here, since this account has none yet.
 */
export function availableTemplates(companyTemplates: Template[]) {
  return [...companyTemplates, ...TEMPLATES.filter((t) => t.source === 'haufe')]
}

/** A template by id, falling back to the Fortbildungsvertrag the editor's preview shows. */
export function findTemplate(id: string | undefined, companyTemplates: Template[]) {
  const templates = availableTemplates(companyTemplates)
  return templates.find((t) => t.id === id) ?? templates.find((t) => t.id === WORK_AID_TEMPLATE_ID)!
}
