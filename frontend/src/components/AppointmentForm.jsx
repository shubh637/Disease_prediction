import { useState } from 'react'
import api from '../api'
import { CalendarDays, Clock, User, Phone, Mail } from 'lucide-react'

export default function AppointmentForm({ disease, onClose }) {
  const [form, setForm] = useState({ name: '', contact: '', email: '', date: '', time: '' })
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  const set = k => v => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')
    if (!form.name) return setError('Please enter your name.')
    if (!/^\d{10}$/.test(form.contact)) return setError('Please enter a valid 10-digit contact number.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return setError('Please enter a valid email address.')
    setLoading(true)
    try {
      await api.post('/appointment', { disease, ...form })
      setSubmitted(true)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to book appointment.')
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <div className="glass-card p-6 mt-6 text-center fade-in">
        <div className="text-4xl mb-3">🎉</div>
        <h3 className="text-gray-800 font-bold text-lg">Appointment Requested!</h3>
        <p className="text-gray-500 text-sm mt-2">A confirmation email has been sent to {form.email}.</p>
        <button className="btn-primary mt-4" onClick={onClose}>Close</button>
      </div>
    )
  }

  return (
    <div className="glass-card p-6 mt-6 fade-in">
      <h3 className="text-gray-800 font-bold text-xl mb-4 flex items-center gap-2">
        <CalendarDays size={20} className="text-blue-600" /> Book Appointment
      </h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-1"><User size={12} /> Your Name</label>
            <input className="form-input" value={form.name} onChange={e => set('name')(e.target.value)} placeholder="Full name" required />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-1"><Phone size={12} /> Contact</label>
            <input className="form-input" value={form.contact} onChange={e => set('contact')(e.target.value)} placeholder="10-digit number" required />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-1"><Mail size={12} /> Email</label>
            <input type="email" className="form-input" value={form.email} onChange={e => set('email')(e.target.value)} placeholder="you@example.com" required />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-1"><CalendarDays size={12} /> Preferred Date</label>
            <input type="date" className="form-input" value={form.date} onChange={e => set('date')(e.target.value)} required />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-1"><Clock size={12} /> Preferred Time</label>
            <input type="time" className="form-input" value={form.time} onChange={e => set('time')(e.target.value)} required />
          </div>
        </div>
        {error && <div className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-lg p-3">{error}</div>}
        <div className="flex gap-3 pt-2">
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Booking...' : 'Submit Appointment'}
          </button>
          <button type="button" className="btn-danger" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </div>
  )
}
