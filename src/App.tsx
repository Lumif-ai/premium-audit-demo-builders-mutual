import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import AppLayout from './components/AppLayout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import AuditQueue from './pages/AuditQueue'
import AuditOverview from './pages/AuditOverview'
import Workbench from './pages/Workbench'
import CallSummary from './pages/CallSummary'
import QuoteView from './pages/QuoteView'
import Analytics from './pages/Analytics'
import NotFound from './pages/NotFound'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<AppLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="audit-queue" element={<AuditQueue />} />
          <Route path="audit/:id" element={<AuditOverview />} />
          <Route path="audit/:id/workbench" element={<Workbench />} />
          <Route path="audit/:id/call" element={<CallSummary />} />
          <Route path="underwriting/quote/:id" element={<QuoteView />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
