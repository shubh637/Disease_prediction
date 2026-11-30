import { useEffect, useState } from 'react'
import api from '../api'
import { Sparkles } from 'lucide-react'

export default function AiRecommendations({ disease, positive }) {
  const [tips, setTips] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!disease) return
    setLoading(true)
    setTips([])
    setError(null)
    api.post('/ai/recommendations', { disease, positive })
      .then(r => setTips(r.data.tips || []))
      .catch(e => setError(e.response?.data?.detail || 'Could not reach AI service — is the backend running?'))
      .finally(() => setLoading(false))
  }, [disease, positive])

  if (!disease) return null

  return (
    <div className="glass-card p-6 mt-6 fade-in">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-7 h-7 rounded-lg bg-purple-50 border border-purple-100 flex items-center justify-center">
          <Sparkles size={14} className="text-purple-600" />
        </div>
        <h2 className="text-gray-800 font-semibold text-base">AI Recommendations</h2>
        <span className="stat-badge ml-auto text-xs">{positive ? 'Risk Detected' : 'Stay Healthy'}</span>
      </div>

      {loading && (
        <div className="text-gray-400 text-sm flex items-center gap-2">
          <span className="animate-spin inline-block w-3 h-3 border border-gray-300 border-t-purple-500 rounded-full" />
          Generating recommendations…
        </div>
      )}

      {error && (
        <p className="text-red-400 text-sm">{error}</p>
      )}

      {!loading && tips.length > 0 && (
        <ul className="space-y-3">
          {tips.map((tip, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="mt-0.5 w-5 h-5 rounded-full bg-purple-50 border border-purple-200 text-purple-600 text-xs flex items-center justify-center flex-shrink-0 font-semibold">
                {i + 1}
              </span>
              <span className="text-gray-600 text-sm leading-relaxed">{tip}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
