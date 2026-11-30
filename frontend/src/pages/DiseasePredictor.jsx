import { useState } from 'react'
import api from '../api'
import { useAuth } from '../AuthContext'
import AppointmentForm from '../components/AppointmentForm'
import AiRecommendations from '../components/AiRecommendations'
import { Stethoscope, Search } from 'lucide-react'

const SYMPTOMS = [
  'back_pain','constipation','abdominal_pain','diarrhoea','mild_fever','yellow_urine',
  'yellowing_of_eyes','acute_liver_failure','fluid_overload','swelling_of_stomach',
  'swelled_lymph_nodes','malaise','blurred_and_distorted_vision','phlegm','throat_irritation',
  'redness_of_eyes','sinus_pressure','runny_nose','congestion','chest_pain','weakness_in_limbs',
  'fast_heart_rate','pain_during_bowel_movements','pain_in_anal_region','bloody_stool',
  'irritation_in_anus','neck_pain','dizziness','cramps','bruising','obesity','swollen_legs',
  'swollen_blood_vessels','puffy_face_and_eyes','enlarged_thyroid','brittle_nails',
  'swollen_extremeties','excessive_hunger','extra_marital_contacts','drying_and_tingling_lips',
  'slurred_speech','knee_pain','hip_joint_pain','muscle_weakness','stiff_neck','swelling_joints',
  'movement_stiffness','spinning_movements','loss_of_balance','unsteadiness',
  'weakness_of_one_body_side','loss_of_smell','bladder_discomfort','foul_smell_of urine',
  'continuous_feel_of_urine','passage_of_gases','internal_itching','toxic_look_(typhos)',
  'depression','irritability','muscle_pain','altered_sensorium','red_spots_over_body','belly_pain',
  'abnormal_menstruation','dischromic _patches','watering_from_eyes','increased_appetite','polyuria',
  'family_history','mucoid_sputum','rusty_sputum','lack_of_concentration','visual_disturbances',
  'receiving_blood_transfusion','receiving_unsterile_injections','coma','stomach_bleeding',
  'distention_of_abdomen','history_of_alcohol_consumption','blood_in_sputum',
  'prominent_veins_on_calf','palpitations','painful_walking','pus_filled_pimples','blackheads',
  'scurring','skin_peeling','silver_like_dusting','small_dents_in_nails','inflammatory_nails',
  'blister','red_sore_around_nose','yellow_crust_ooze'
]

function SymptomBadge({ symptom, selected, onClick }) {
  return (
    <button
      type="button"
      onClick={() => onClick(symptom)}
      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
        selected
          ? 'bg-blue-600 text-white border border-blue-500'
          : 'bg-gray-100 text-gray-600 border border-gray-200 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200'
      }`}
    >
      {symptom.replace(/_/g, ' ')}
    </button>
  )
}

export default function DiseasePredictor() {
  const [selected, setSelected] = useState(new Set())
  const [search, setSearch] = useState('')
  const [result, setResult] = useState(null)
  const [wikiSummary, setWikiSummary] = useState(null)
  const [wikiUrl, setWikiUrl] = useState(null)
  const [loading, setLoading] = useState(false)
  const [showAppt, setShowAppt] = useState(false)
  const { user } = useAuth()

  const toggle = sym => {
    setSelected(s => {
      const n = new Set(s)
      n.has(sym) ? n.delete(sym) : n.add(sym)
      return n
    })
  }

  const predict = async () => {
    if (selected.size === 0) return
    setLoading(true)
    setResult(null)
    setWikiSummary(null)
    setShowAppt(false)
    try {
      const { data } = await api.post('/predict/disease', { symptoms: Array.from(selected) })
      setResult(data.disease)
      setWikiSummary(data.wiki_summary)
      setWikiUrl(data.wiki_url)
    } catch (err) {
      setResult('Error: ' + (err.response?.data?.detail || 'Prediction failed'))
    } finally {
      setLoading(false)
    }
  }

  const filtered = search
    ? SYMPTOMS.filter(s => s.includes(search.toLowerCase().replace(/ /g, '_')))
    : SYMPTOMS

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto fade-in">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-11 h-11 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center">
          <Stethoscope size={22} className="text-purple-600" />
        </div>
        <div>
          <h1 className="text-gray-800 font-bold text-2xl">Disease Predictor</h1>
          <p className="text-gray-400 text-sm">Select your symptoms to predict a disease</p>
        </div>
      </div>

      {/* Selected chips */}
      {selected.size > 0 && (
        <div className="glass-card p-4 mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-400 text-sm">{selected.size} symptom{selected.size > 1 ? 's' : ''} selected</span>
            <button onClick={() => setSelected(new Set())} className="text-xs text-red-500 hover:text-red-600">Clear all</button>
          </div>
          <div className="flex flex-wrap gap-2">
            {Array.from(selected).map(s => (
              <span key={s} className="px-2.5 py-1 bg-blue-100 text-blue-700 text-xs rounded-lg border border-blue-200 cursor-pointer hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-all" onClick={() => toggle(s)}>
                {s.replace(/_/g, ' ')} ✕
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Search */}
      <div className="relative mb-4">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          className="form-input pl-9"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search symptoms..."
        />
      </div>

      {/* Symptoms grid */}
      <div className="glass-card p-5 mb-6 max-h-72 overflow-y-auto">
        <div className="flex flex-wrap gap-2">
          {filtered.map(s => (
            <SymptomBadge key={s} symptom={s} selected={selected.has(s)} onClick={toggle} />
          ))}
        </div>
      </div>

      <button
        className="btn-primary"
        onClick={predict}
        disabled={loading || selected.size === 0}
      >
        {loading ? 'Predicting...' : 'Predict Disease'}
      </button>

      {result && (
        <div className="mt-6 fade-in">
          <div className="glass-card p-6">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-3xl">🩺</span>
              <div>
                <div className="text-gray-400 text-sm">Predicted Disease</div>
                <div className="text-gray-800 font-bold text-xl">{result}</div>
              </div>
            </div>
            {wikiSummary && (
              <div>
                <div className="divider" style={{ margin: '12px 0' }} />
                <p className="text-gray-500 text-sm leading-relaxed mb-3">{wikiSummary}</p>
                {wikiUrl && (
                  <a href={wikiUrl} target="_blank" rel="noreferrer" className="text-blue-600 text-sm hover:text-blue-700">
                    Read more on Wikipedia →
                  </a>
                )}
              </div>
            )}
            <button className="btn-primary mt-4" onClick={() => setShowAppt(a => !a)}>
              {showAppt ? 'Hide' : 'Book'} Appointment
            </button>
          </div>
          {showAppt && <AppointmentForm disease={result} onClose={() => setShowAppt(false)} />}
          <AiRecommendations disease={result} positive={true} />
        </div>
      )}
    </div>
  )
}
