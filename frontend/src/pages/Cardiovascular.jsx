import { useState } from 'react'
import api from '../api'
import FormInput from '../components/FormInput'
import ResultCard from '../components/ResultCard'
import AppointmentForm from '../components/AppointmentForm'
import AiRecommendations from '../components/AiRecommendations'
import { TrendingUp } from 'lucide-react'

const INFO_CARDS = [
  { title: 'More Information', text: 'The Framingham Heart Study identified key risk factors for cardiovascular disease: high blood pressure, high cholesterol, smoking, obesity, diabetes, and physical inactivity.', link: 'https://www.framinghamheartstudy.org/', linkText: 'Framingham Heart Study' },
  { title: 'Risk Factors', text: 'Managing cardiovascular risk factors is crucial for prevention. Regular screening and lifestyle changes make a significant difference in long-term outcomes.', link: 'https://www.cdc.gov/heartdisease/risk_factors.htm', linkText: 'CDC: Risk Factors' },
  { title: 'Management', text: 'Managing cardiovascular disease involves lifestyle modifications, medications, regular monitoring, and addressing underlying health conditions.', link: 'https://www.heart.org/en/health-topics/cardiovascular-conditions', linkText: 'AHA: Management' },
]

export default function Cardiovascular() {
  const [form, setForm] = useState({
    gender: 'Male', age: 45, education: 'High School Diploma or Equivalent',
    currentSmoker: 'No', cigsPerDay: 0, BPMeds: 'No',
    prevalentStroke: 'No', prevalentHyp: 'No', diabetes: 'No',
    totChol: 200, sysBP: 120, diaBP: 80, BMI: 25.0, heartRate: 75, Glucose: 80
  })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [showAppt, setShowAppt] = useState(false)

  const set = k => v => setForm(f => ({ ...f, [k]: v }))

  const predict = async () => {
    setLoading(true)
    setResult(null)
    setShowAppt(false)
    try {
      const { data } = await api.post('/predict/cardio', form)
      setResult(data.result)
    } catch (err) {
      alert(err.response?.data?.detail || 'Prediction failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto fade-in">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-11 h-11 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center">
          <TrendingUp size={22} className="text-orange-500" />
        </div>
        <div>
          <h1 className="text-gray-800 font-bold text-2xl">Cardiovascular Disease Prediction</h1>
          <p className="text-gray-400 text-sm">Framingham-based 10-year cardiovascular risk assessment</p>
        </div>
      </div>

      <div className="glass-card p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <FormInput label="Gender" value={form.gender} onChange={set('gender')} options={['Male', 'Female']} />
          <FormInput label="Age" type="number" value={form.age} onChange={set('age')} min={20} max={100} />
          <FormInput label="Education Level" value={form.education} onChange={set('education')} options={['Less than High School', 'High School Diploma or Equivalent', 'College', "Bachelor's Degree or Higher"]} />
          <FormInput label="Current Smoker" value={form.currentSmoker} onChange={set('currentSmoker')} options={['No', 'Yes']} />
          <FormInput label="Cigarettes per Day" type="number" value={form.cigsPerDay} onChange={set('cigsPerDay')} min={0} max={70} />
          <FormInput label="Blood Pressure Medication" value={form.BPMeds} onChange={set('BPMeds')} options={['No', 'Yes']} />
          <FormInput label="Prevalent Stroke" value={form.prevalentStroke} onChange={set('prevalentStroke')} options={['No', 'Yes']} />
          <FormInput label="Prevalent Hypertension" value={form.prevalentHyp} onChange={set('prevalentHyp')} options={['No', 'Yes']} />
          <FormInput label="Diabetes" value={form.diabetes} onChange={set('diabetes')} options={['No', 'Yes']} />
          <FormInput label="Total Cholesterol (mg/dL)" type="number" value={form.totChol} onChange={set('totChol')} min={100} max={600} />
          <FormInput label="Systolic Blood Pressure (mm Hg)" type="number" value={form.sysBP} onChange={set('sysBP')} min={80} max={300} />
          <FormInput label="Diastolic Blood Pressure (mm Hg)" type="number" value={form.diaBP} onChange={set('diaBP')} min={40} max={200} />
          <FormInput label="BMI" type="number" value={form.BMI} onChange={set('BMI')} min={10} max={70} step={0.1} />
          <FormInput label="Heart Rate (bpm)" type="number" value={form.heartRate} onChange={set('heartRate')} min={30} max={200} />
          <FormInput label="Glucose" type="number" value={form.Glucose} onChange={set('Glucose')} min={30} max={200} />
        </div>
        <button className="btn-primary mt-6" onClick={predict} disabled={loading}>
          {loading ? 'Predicting...' : 'Run Cardiovascular Test'}
        </button>
      </div>

      {result !== null && (
        <div className="fade-in">
          <ResultCard positive={result === 1} disease="Cardiovascular Disease" />
          {result === 1 && (
            <button className="btn-primary mt-4" onClick={() => setShowAppt(a => !a)}>
              {showAppt ? 'Hide' : 'Book'} Appointment
            </button>
          )}
          {showAppt && <AppointmentForm disease="Heart disease" onClose={() => setShowAppt(false)} />}

          <AiRecommendations disease="Cardiovascular Disease" positive={result === 1} />

          <div className="divider" />
          <h2 className="section-title mb-4">{result === 1 ? 'Cardiovascular Disease Information' : 'Healthy Heart Tips'}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {INFO_CARDS.map(({ title, text, link, linkText }) => (
              <div key={title} className="info-card p-5">
                <h3 className="text-gray-800 font-semibold mb-2">{title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed mb-3">{text}</p>
                <a href={link} target="_blank" rel="noreferrer" className="text-blue-600 text-xs hover:text-blue-700">{linkText} →</a>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
