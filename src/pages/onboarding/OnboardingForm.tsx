import type { ReactNode } from 'react'
import { Chip, chipStyles, Collapsible, Icon, iconType, Input, RadioGroup, radioGroupDirection, Select, Typography } from '@goat-ui/goat-ui-core'
import type { DocumentFields } from '../archiving/shared/fields'
import { onboardingCounts } from './formRules'

function SectionHeader({ label, chip }: { label: string; chip: ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: 12 }}>
      <Typography>{label}</Typography>
      {chip}
    </div>
  )
}

/** Neutral until complete, then green with a tick — as on the Figma "save, share or export" screen. */
function CountChip({ label, complete }: { label: string; complete: boolean }) {
  return complete ? (
    <Chip label={label} chipStyle={chipStyles.SEMANTIC_SUCCESS} leftIcon={iconType.CheckCircleFilled} />
  ) : (
    <Chip label={label} chipStyle={chipStyles.ACCENT_NEUTRAL} />
  )
}

interface OnboardingFormProps {
  fields: DocumentFields
  onChange: (fields: DocumentFields) => void
  /** The layouts the user can pick: none until they import their company's. */
  layouts: { label: string; value: string }[]
  /** Sections open by default; the tour opens Intro when it ends. */
  openSections: string[]
}

// The Figma onboarding editor's "Document editor" column. Archiving's form,
// trimmed to what the onboarding design shows: no cover letter question, a
// Document layout choice, and Lehrgangskosten down to one field.
export default function OnboardingForm({ fields, onChange, layouts, openSections }: OnboardingFormProps) {
  const counts = onboardingCounts(fields)
  const set = <K extends keyof DocumentFields>(key: K, value: DocumentFields[K]) => onChange({ ...fields, [key]: value })

  const input = (key: keyof DocumentFields, label: string, placeholder = 'Enter text') => (
    <Input name={key} label={label} placeholder={placeholder} value={fields[key] ?? ''} onChange={(event) => set(key, event.target.value)} />
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: 24 }}>
      <div>
        <Typography size="base-lg" weight="semibold">
          Document editor
        </Typography>
        <Typography color="neutral-darken2">Select the structure that best suits the requirements of your document and fill in the variable fields.</Typography>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <Input name="title" label="Document name" isRequired value={fields.title} onChange={(event) => set('title', event.target.value)} />

        {/* Disabled until the account has a layout: none exist until the user imports their company's. */}
        <Select
          name="document-layout"
          label="Document layout"
          placeholder={layouts.length ? 'Select an option' : 'No layouts yet'}
          options={layouts}
          value={fields.headerFooter}
          onChange={(value) => set('headerFooter', value as string)}
          disabled={!layouts.length}
          helper={
            layouts.length
              ? 'The layout, including any input fields it contains, is only visible in the PDF preview and the exported document.'
              : 'You haven’t imported a layout yet. Import your company layout from Home to add your logo, fonts, header and footer.'
          }
          helperMaxLines={3}
        />

        <RadioGroup
          name="employee-gender"
          label="Employee gender"
          isRequired
          direction={radioGroupDirection.ROW}
          options={[
            { label: 'Female', value: 'female' },
            { label: 'Male', value: 'male' },
            { label: 'Diverse', value: 'diverse' },
          ]}
          value={fields.gender ?? ''}
          onChange={(event) => set('gender', event.target.value)}
        />

        <div data-tour="editor-fields" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Typography weight="semibold">Input fields</Typography>
          {/* The tour's "Document structure" step: the sections alone, without the heading above them. */}
          <div data-tour="editor-sections">
            <Collapsible
              // Remounted with new open sections when the tour ends (see the editor).
              key={openSections.join(',')}
              defaultActiveKey={openSections}
              items={[
                {
                  key: 'intro',
                  header: (
                    // The tour's "Adding values" step finds the Intro section by this marker.
                    <span data-tour="editor-first-section" style={{ display: 'contents' }}>
                      <SectionHeader label="Intro" chip={<CountChip label={`${counts.intro}/3`} complete={counts.intro === 3} />} />
                    </span>
                  ),
                  children: (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 16 }}>
                      {input('employer', 'Arbeitgeber')}
                      {input('firstName', 'Vorname Arbeitnehmerin')}
                      {input('lastName', 'Nachname Arbeitnehmerin')}
                    </div>
                  ),
                },
                {
                  key: 'requested-by',
                  header: (
                    <SectionHeader label="Auf wessen Wunsch erfolgt die Teilnahme an der Fortbildung?" chip={<CountChip label="QUESTION" complete={counts.requestedBy === 1} />} />
                  ),
                  children: (
                    <div style={{ padding: 16 }}>
                      <RadioGroup
                        name="requested-by"
                        label="Teilnahme auf Wunsch"
                        options={[
                          { label: 'des Arbeitgebers', value: 'employer' },
                          { label: 'der Arbeitnehmerin / des Arbeitnehmers', value: 'employee' },
                        ]}
                        value={fields.requestedBy ?? ''}
                        onChange={(event) => set('requestedBy', event.target.value)}
                      />
                    </div>
                  ),
                },
                {
                  key: 'costs',
                  header: <SectionHeader label="Lehrgangskosten" chip={<CountChip label={`${counts.costs}/1`} complete={counts.costs === 1} />} />,
                  children: <div style={{ padding: 16 }}>{input('costCoverage', 'Kostenübernahme Betrag', 'Enter number')}</div>,
                },
              ]}
              expandIcon={({ isActive }) => <Icon type={isActive ? iconType.ChevronDownOutlined : iconType.ChevronRightOutlined} />}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
