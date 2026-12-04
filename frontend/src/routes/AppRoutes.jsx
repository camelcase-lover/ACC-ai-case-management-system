import { BrowserRouter, Routes, Route } from 'react-router-dom'
import PublicLayout from '@/pages/PublicLayout/PublicLayout'
import OfficerLayout from '@/pages/acc-officer/OfficerLayout'
import SubmitComplaint from '@/pages/submission/SubmitComplaint'
import TrackComplaint from '@/pages/submission/TrackComplaint'
import Dashboard from '@/pages/acc-officer/Dashboard'
import Complaints from '@/pages/acc-officer/Complaints'
import Cases from '@/pages/acc-officer/Cases'
import CaseWorkspace from '@/pages/acc-officer/CaseWorkspace'
import Notfound from '@/pages/notfound/Notfound'

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PublicLayout />}>
          <Route index element={<SubmitComplaint />} />
          <Route path="submit" element={<SubmitComplaint />} />
          <Route path="track" element={<TrackComplaint />} />
          <Route path="rights" element={<Notfound />} />
        </Route>

        <Route path="/officer" element={<OfficerLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="complaints" element={<Complaints />} />
          <Route path="cases" element={<Cases />} />
          <Route path="cases/:caseId" element={<CaseWorkspace />} />
        </Route>

        <Route path="*" element={<Notfound />} />
      </Routes>
    </BrowserRouter>
  )
}
