import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import { Route, Routes } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import SuperAdminLogin from './pages/SuperAdminLogin'
import InstitutionAdminLogin from './pages/InstitutionAdminLogin'
import StudentLogin from './pages/StudentLogin'
import VerifierLogin from './pages/VerifierLogin'
import InstitutionAdminRegister from './pages/InstitutionAdminRegister'
import StudentRegister from './pages/StudentRegister'
import VerifierRegister from './pages/VerifierRegister'
import SuperAdminDashboard from './pages/SuperAdminDashboard'
import VerifierDashboard from './pages/VerifierDashboard'
import InstitutionDashboard from './pages/InstitutionDashboard'
import StudentDashboard from './pages/StudentDashboard'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/super-admin/login" element={<SuperAdminLogin />} /> 
        <Route path="/institution-admin/login" element={<InstitutionAdminLogin />} />
        <Route path="/student/login" element={<StudentLogin />} />
        <Route path="/verifier/login" element={<VerifierLogin />} />
        <Route path="/institution-admin/register" element={<InstitutionAdminRegister />} />
        <Route path="/student/register" element={<StudentRegister />} />
        <Route path="/verifier/register" element={<VerifierRegister />} />
        <Route path="/super-admin/dashboard" element={<SuperAdminDashboard />} />
        <Route path="/verifier/dashboard" element={<VerifierDashboard />} />
        <Route path="/institution/dashboard" element={<InstitutionDashboard />} />
        <Route path="/student/dashboard" element={<StudentDashboard />} />
      </Routes>
    </>
  )
}

export default App
