import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import AppLayout from './components/AppLayout'
import { FilePickerProvider } from './components/FilePickerProvider'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import AuditQueue from './pages/AuditQueue'
import AuditOverview from './pages/AuditOverview'
import Workbench from './pages/Workbench'
import CallSummary from './pages/CallSummary'
import QuoteView from './pages/QuoteView'
import Analytics from './pages/Analytics'
import AuditReport from './pages/AuditReport'
import NotFound from './pages/NotFound'

function App() {
  return (
    <BrowserRouter>
      <FilePickerProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        {/* Audit report is full-screen / printable — rendered outside AppLayout
            so the nav chrome doesn't appear in the preview or the printout. */}
        <Route path="/audit/:id/report" element={<AuditReport />} />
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
      </FilePickerProvider>
    </BrowserRouter>
  )
}

export default App
