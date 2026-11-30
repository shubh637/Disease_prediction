import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import {
  Home, Activity, Droplets, Heart, TrendingUp,
  History, LogOut, Menu, X, Stethoscope
} from 'lucide-react'
import { useState } from 'react'

const links = [
  { to: '/home', label: 'Home', icon: Home },
  { to: '/disease', label: 'Disease Predictor', icon: Stethoscope },
  { to: '/diabetes', label: 'Diabetes', icon: Droplets },
  { to: '/heart', label: 'Heart Disease', icon: Heart },
  { to: '/cardio', label: 'Cardiovascular', icon: TrendingUp },
  { to: '/history', label: 'Test History', icon: History },
]

export default function Sidebar() {
  const { logout, user } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <>
      {/* Mobile toggle */}
      <button
        className="fixed top-4 left-4 z-50 md:hidden p-2 rounded-lg bg-white border border-gray-200 shadow text-gray-600"
        onClick={() => setOpen(o => !o)}
      >
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Sidebar */}
      <aside className={`sidebar fixed md:static top-0 left-0 z-40 flex flex-col transition-transform duration-300 ${open ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        {/* Logo */}
        <div className="flex items-center gap-3 p-6 border-b border-gray-100">
          <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center">
            <Activity size={20} className="text-blue-600" />
          </div>
          <div>
            <div className="font-bold text-gray-800 text-sm leading-tight">Health AI</div>
            <div className="text-xs text-gray-400">Disease Prediction</div>
          </div>
        </div>

        {/* User pill */}
        <div className="px-4 py-3 mx-3 mt-4 rounded-xl bg-blue-50 border border-blue-100">
          <div className="text-xs text-blue-400 mb-0.5">Logged in as</div>
          <div className="text-blue-700 font-semibold text-sm truncate">{user}</div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 mt-4 space-y-0.5">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 nav-link ${isActive ? 'active' : ''}`
              }
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-gray-100">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm font-medium text-red-500 hover:text-red-600 hover:bg-red-50 transition-all"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </aside>

      {/* Overlay */}
      {open && (
        <div className="fixed inset-0 bg-black/30 z-30 md:hidden" onClick={() => setOpen(false)} />
      )}
    </>
  )
}
