import { useNavigate } from 'react-router-dom'
import { useBasePath } from './paths'
import type { Goal } from './store'

/**
 * What each goal's Start (or the home page's card buttons) does, wherever the
 * checklist is shown: the document and company-template goals go to the
 * template list; the layout goal goes to the layout editor.
 */
export default function useGoalStarter() {
  const navigate = useNavigate()
  const basePath = useBasePath()
  return (goal: Goal) => {
    if (goal === 'document') navigate(`${basePath}/new/template`)
    else if (goal === 'template') navigate(`${basePath}/new/template?goal=template`)
    else navigate(`${basePath}/layout`)
  }
}
