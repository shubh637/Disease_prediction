import { useState } from 'react'
import api from '../api'
import FormInput from '../components/FormInput'
import ResultCard from '../components/ResultCard'
import AppointmentForm from '../components/AppointmentForm'
import AiRecommendations from '../components/AiRecommendations'
import { Droplets } from 'lucide-react'

const INFO_CARDS = [
  { title: 'More Information', text: 'Common symptoms include frequent urination, increased thirst, extreme hunger, unexplained weight loss, fatigue, and blurred vision.', link: 'https://www.who.int/news-room/fact-sheets/detail/diabetes', linkText: 'WHO: About Diabetes' },
  { title: 'Management', text: 'Managing diabetes involves healthy living, regular medical care, and monitoring. With proper management, people with diabetes can live healthy lives.', link: 'https://www.cdc.gov/diabetes/managing/index.html', linkText: 'CDC: Managing Diabetes' },
  { title: 'Prevention', text: 'Early detection and intervention are key to effective management and prevention of diabetes-related complications.', link: 'https://www.diabetes.org/diabetes-risk/prevention', linkText: 'ADA: Prevention' },
]

export default function Diabetes() {
  const [form, setForm] = useState({ Pregnancies: 0, Glucose: 0, BloodPressure: 0, SkinThickness: 0, Insulin: 0, BMI: 0.0, DiabetesPedigreeFunction: 0.0, Age: 0 })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [showAppt, setShowAppt] = useState(false)

  const set = k => v => setForm(f => ({ ...f, [k]: v }))

  const predict = async () => {
    setLoading(true)
    setResult(null)
    setShowAppt(false)
    try {
      const { data } = await api.post('/predict/diabetes', form)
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
        <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center">
          <Droplets size={22} className="text-blue-600" />
        </div>
        <div>
          <h1 className="text-gray-800 font-bold text-2xl">Diabetes Prediction</h1>
          <p className="text-gray-400 text-sm">Enter clinical values to assess diabetes risk</p>
        </div>
      </div>

      <div className="glass-card p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <FormInput label="Number of Pregnancies" type="number" value={form.Pregnancies} onChange={set('Pregnancies')} min={0} />
          <FormInput label="Glucose Level" type="number" value={form.Glucose} onChange={set('Glucose')} min={0} />
          <FormInput label="Blood Pressure (mm Hg)" type="number" value={form.BloodPressure} onChange={set('BloodPressure')} min={0} />
          <FormInput label="Skin Thickness Value" type="number" value={form.SkinThickness} onChange={set('SkinThickness')} min={0} />
          <FormInput label="Insulin Level" type="number" value={form.Insulin} onChange={set('Insulin')} min={0} />
          <FormInput label="BMI Value" type="number" value={form.BMI} onChange={set('BMI')} min={0} step={0.1} />
          <FormInput label="Diabetes Pedigree Function" type="number" value={form.DiabetesPedigreeFunction} onChange={set('DiabetesPedigreeFunction')} min={0} step={0.001} />
          <FormInput label="Age" type="number" value={form.Age} onChange={set('Age')} min={0} />
        </div>
        <button className="btn-primary mt-6" onClick={predict} disabled={loading}>
          {loading ? 'Predicting...' : 'Run Diabetes Test'}
        </button>
      </div>

      {result !== null && (
        <div className="fade-in">
          <ResultCard positive={result === 1} disease="Diabetes" />
          {result === 1 && (
            <button className="btn-primary mt-4" onClick={() => setShowAppt(a => !a)}>
              {showAppt ? 'Hide' : 'Book'} Appointment
            </button>
          )}
          {showAppt && <AppointmentForm disease="Diabetes" onClose={() => setShowAppt(false)} />}

          <AiRecommendations disease="Diabetes" positive={result === 1} />

          <div className="divider" />
          <h2 className="section-title mb-4">{result === 1 ? 'Diabetes Information' : 'Healthy Living Tips'}</h2>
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
