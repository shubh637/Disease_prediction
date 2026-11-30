import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './AuthContext'
import Sidebar from './components/Sidebar'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Home from './pages/Home'
import DiseasePredictor from './pages/DiseasePredictor'
import Diabetes from './pages/Diabetes'
import HeartDisease from './pages/HeartDisease'
import Cardiovascular from './pages/Cardiovascular'
import History from './pages/History'

function ProtectedLayout() {
  const { isLoggedIn } = useAuth()
  if (!isLoggedIn) return <Navigate to="/login" replace />
  return (
    <div className="flex min-h-screen animated-bg">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <Routes>
          <Route path="home" element={<Home />} />
          <Route path="disease" element={<DiseasePredictor />} />
          <Route path="diabetes" element={<Diabetes />} />
          <Route path="heart" element={<HeartDisease />} />
          <Route path="cardio" element={<Cardiovascular />} />
          <Route path="history" element={<History />} />
          <Route index element={<Navigate to="home" replace />} />
        </Routes>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/*" element={<ProtectedLayout />} />
    </Routes>
  )
}
