import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import PublicOnlyRoute from './components/PublicOnlyRoute'
import { ROUTES } from './constants/app'
import AuthProvider from './context/AuthProvider'
import LoginPage from './pages/LoginPage'
import ReadingsPage from './pages/ReadingsPage'
import RegisterPage from './pages/RegisterPage'
import ReportsPage from './pages/ReportsPage'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<PublicOnlyRoute />}>
            <Route path={ROUTES.login} element={<LoginPage />} />
            <Route path={ROUTES.register} element={<RegisterPage />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path={ROUTES.readings} element={<ReadingsPage />} />
              <Route path={ROUTES.reports} element={<ReportsPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to={ROUTES.readings} replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
