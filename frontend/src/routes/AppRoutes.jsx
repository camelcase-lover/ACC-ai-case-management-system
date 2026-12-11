import { BrowserRouter, Routes, Route } from 'react-router-dom'
import PublicLayout from '@/pages/PublicLayout/PublicLayout'
import OfficerLayout from '@/pages/acc-officer/OfficerLayout'
import SubmitComplaint from '@/pages/SubmitComplaint'
import TrackComplaint from '@/pages/submission/TrackComplaint'
import Dashboard from '@/pages/acc-officer/Dashboard'
import Complaints from '@/pages/acc-officer/Complaints'
import Cases from '@/pages/acc-officer/Cases'
import CaseWorkspace from '@/pages/acc-officer/CaseWorkspace'
import Notfound from '@/pages/notfound/Notfound'
import AuthSso from '@/pages/auth/auth-sso'
import RequireAuth from '@/routes/RequireAuth'
import SubmissionResult from '@/pages/submission/SubmissionResult'
import Tasks from '@/pages/acc-officer/Tasks'
import ModelQuery from '@/pages/acc-officer/ModelQuery'

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PublicLayout />}>
          <Route path="auth" element={<AuthSso />} />
        </Route>

        <Route element={<RequireAuth />}>
          <Route path="/" element={<PublicLayout />}>
            <Route index element={<SubmitComplaint />} />
            <Route path="submit" element={<SubmitComplaint />} />
            <Route path="track" element={<TrackComplaint />} />
            <Route path="submission-result" element={<SubmissionResult />} />
            <Route path="rights" element={<Notfound />} />
          </Route>

          <Route path="/officer" element={<OfficerLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="complaints" element={<Complaints />} />
            <Route path="cases" element={<Cases />} />
            <Route path="cases/:caseId" element={<CaseWorkspace />} />
            <Route path="tasks" element={<Tasks />} />
            <Route path="tasks/model-query" element={<ModelQuery />} />
          </Route>

          <Route path="*" element={<Notfound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
