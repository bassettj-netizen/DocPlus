import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import ComparePlansPage from './ComparePlansPage'
import EditorPage from './EditorPage'
import FloatingGuide from './FloatingGuide'
import HomePage from './HomePage'
import LayoutEditorPage from './LayoutEditorPage'
import { useHelpers } from './paths'
import { PersonalOfficeHome, WorkAidPage } from './PersonalOffice'
import SelectTemplatePage from './SelectTemplatePage'
import TemplateEditorPage from './TemplateEditorPage'

// Onboarding: the Figma "HRD Onboarding" flow. Two ways in from Haufe
// Personal Office —
//  · its homepage → HR Documents Basic → the HR Dokumente home, with the
//    "Set up HR Dokumente" checklist → Create your first document → the
//    template list (tour) → the editor (tour) → fill in → Export → Download
//    → "Your document is ready" → Back to home, now 1 of 3 done;
//  · a work aid → In HR Dokumente bearbeiten → the editor, with a "Welcome
//    to HR Dokumente" dialog, a strip saying where they came from, and after
//    export a way back to Personal Office.
// The layout goal opens the layout editor, with the Figma "Layout tour" over
// it; the company template goal goes through the template list to the
// template editor, with the "Company templates tour". Compare plans (and the
// home page's Upgrade buttons) open the plan comparison. Progress is kept
// until the page reloads. Each version wraps these routes with its own base
// path (Version). Versions with the floating guide (10 and 11) draw it over
// the HR Dokumente screens — not over the start page, nor Personal Office or
// its work aid.
export default function OnboardingRoutes() {
  const { floating } = useHelpers()
  const { pathname } = useLocation()
  const noGuide = ['/home', '/personal-office', '/work-aid'].some((page) => pathname.endsWith(page))
  return (
    <>
    <Routes>
      <Route path="/" element={<Navigate to="personal-office" replace />} />
      <Route path="personal-office" element={<PersonalOfficeHome />} />
      <Route path="work-aid" element={<WorkAidPage />} />
      <Route path="home" element={<HomePage />} />
      <Route path="compare-plans" element={<ComparePlansPage />} />
      <Route path="layout" element={<LayoutEditorPage />} />
      <Route path="new/template" element={<SelectTemplatePage />} />
      <Route path="editor/:templateId" element={<EditorPage />} />
      <Route path="template-editor/:templateId" element={<TemplateEditorPage />} />
    </Routes>
    {floating && !noGuide && <FloatingGuide />}
    </>
  )
}
