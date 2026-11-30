import { useState, useEffect } from 'react'
import api from '../api'
import { History as HistoryIcon, Trash2, ChevronDown, ChevronUp, Download, X } from 'lucide-react'

function downloadCSV(history) {
  const rows = []
  rows.push(['Disease', 'Date', 'Result', 'Parameter', 'Value'])

  history.forEach(item => {
    let params = []
    try { params = JSON.parse(item.symptoms) } catch {}

    if (params.length === 0) {
      rows.push([item.disease, item.timestamp, item.result, '', ''])
    } else {
      params.forEach((row, i) => {
        Object.entries(row).forEach(([k, v], j) => {
          rows.push([
            i === 0 && j === 0 ? item.disease : '',
            i === 0 && j === 0 ? item.timestamp : '',
            i === 0 && j === 0 ? item.result : '',
            k,
            String(v)
          ])
        })
      })
    }
    rows.push(['', '', '', '', ''])
  })

  const csv = rows.map(r => r.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `health_test_history_${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

function HistoryItem({ item, onDelete }) {
  const [expanded, setExpanded] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const symptoms = (() => {
    try { return JSON.parse(item.symptoms) } catch { return [] }
  })()
  const isPositive = item.result === 'Positive'

  const handleDelete = async e => {
    e.stopPropagation()
    if (!confirm(`Delete this ${item.disease} test record?`)) return
    setDeleting(true)
    try {
      await api.delete(`/history/${item.id}`)
      onDelete(item.id)
    } catch {
      setDeleting(false)
    }
  }

  return (
    <div className={`glass-card overflow-hidden transition-opacity ${deleting ? 'opacity-40 pointer-events-none' : ''}`}>
      <button
        className="w-full p-4 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
        onClick={() => setExpanded(e => !e)}
      >
        <div className="flex items-center gap-4">
          <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${isPositive ? 'bg-red-400' : 'bg-green-400'}`} />
          <div>
            <div className="text-gray-800 font-semibold text-sm">{item.disease}</div>
            <div className="text-gray-400 text-xs mt-0.5">{item.timestamp}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-xs font-medium px-2.5 py-1 rounded-lg border ${
            isPositive
              ? 'bg-red-50 text-red-600 border-red-200'
              : 'bg-green-50 text-green-600 border-green-200'
          }`}>
            {item.result}
          </span>
          {/* Per-item delete */}
          <button
            onClick={handleDelete}
            className="p-1.5 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 transition-all"
            title="Delete this record"
          >
            <X size={14} />
          </button>
          {expanded
            ? <ChevronUp size={15} className="text-gray-400" />
            : <ChevronDown size={15} className="text-gray-400" />}
        </div>
      </button>

      {expanded && symptoms.length > 0 && (
        <div className="px-4 pb-4 border-t border-gray-100 pt-3 bg-gray-50">
          <div className="text-gray-400 text-xs uppercase tracking-wide mb-2">Input Parameters</div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <tbody>
                {symptoms.map((row, i) =>
                  Object.entries(row).map(([k, v]) => (
                    <tr key={`${i}-${k}`} className="border-b border-gray-100">
                      <td className="py-1.5 pr-4 text-gray-400 text-xs">{k}</td>
                      <td className="py-1.5 text-gray-700 text-xs font-medium">{String(v)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

export default function History() {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchHistory = async () => {
    try {
      const { data } = await api.get('/history')
      setHistory(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const clearAll = async () => {
    if (!confirm('Clear all test history? This cannot be undone.')) return
    await api.delete('/history')
    setHistory([])
  }

  const deleteItem = (id) => {
    setHistory(h => h.filter(item => item.id !== id))
  }

  useEffect(() => { fetchHistory() }, [])

  return (
    <div className="p-6 md:p-10 max-w-3xl mx-auto fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center">
            <HistoryIcon size={22} className="text-indigo-600" />
          </div>
          <div>
            <h1 className="text-gray-800 font-bold text-2xl">Test History</h1>
            <p className="text-gray-400 text-sm">{history.length} test{history.length !== 1 ? 's' : ''} recorded</p>
          </div>
        </div>

        {history.length > 0 && (
          <div className="flex items-center gap-2">
            {/* Download CSV */}
            <button
              onClick={() => downloadCSV([...history].reverse())}
              className="flex items-center gap-2 text-blue-600 hover:text-blue-700 text-sm border border-blue-200 hover:border-blue-300 hover:bg-blue-50 px-3 py-2 rounded-lg transition-all"
            >
              <Download size={14} />
              Download CSV
            </button>
            {/* Clear all */}
            <button
              onClick={clearAll}
              className="flex items-center gap-2 text-red-500 hover:text-red-600 text-sm border border-red-200 hover:border-red-300 hover:bg-red-50 px-3 py-2 rounded-lg transition-all"
            >
              <Trash2 size={14} />
              Clear All
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="text-center text-gray-400 py-12">Loading history...</div>
      ) : history.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <div className="text-4xl mb-3">📋</div>
          <div className="text-gray-700 font-semibold">No test history yet</div>
          <div className="text-gray-400 text-sm mt-1">Run a prediction to see your results here</div>
        </div>
      ) : (
        <div className="space-y-3">
          {[...history].reverse().map(item => (
            <HistoryItem key={item.id} item={item} onDelete={deleteItem} />
          ))}
        </div>
      )}
    </div>
  )
}
