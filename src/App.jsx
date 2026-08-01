import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import { LoadingScreen } from './components/Common'
import { useApp } from './context/AppContext'
import Activities from './pages/Activities'
import Attendance from './pages/Attendance'
import Dashboard from './pages/Dashboard'
import Reports from './pages/Reports'

export default function App() {
  const { ready } = useApp()
  if (!ready) return <LoadingScreen />
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="attendance" element={<Attendance />} />
        <Route path="activities" element={<Activities />} />
        <Route path="reports" element={<Reports />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
