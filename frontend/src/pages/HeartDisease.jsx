import { useState } from 'react'
import api from '../api'
import FormInput from '../components/FormInput'
import ResultCard from '../components/ResultCard'
import AppointmentForm from '../components/AppointmentForm'
import AiRecommendations from '../components/AiRecommendations'
import { Heart } from 'lucide-react'

const INFO_CARDS = [
  { title: 'More Information', text: 'Heart problems encompass conditions affecting the heart and blood vessels, including heart attacks, heart failure, arrhythmias, and heart valve problems.', link: 'https://www.who.int/health-topics/cardiovascular-diseases', linkText: 'WHO: Cardiovascular Diseases' },
  { title: 'Symptoms', text: 'Understanding symptoms and risk factors for heart problems is crucial. Early detection and lifestyle modifications can significantly reduce risk.', link: 'https://www.mayoclinic.org/diseases-conditions/heart-disease/symptoms-causes/syc-20353118', linkText: 'Mayo Clinic: Symptoms' },
  { title: 'Prevention', text: 'Prevention involves healthy lifestyle habits, managing risk factors, and regular communication with healthcare providers for personalized strategies.', link: 'https://www.cdc.gov/heartdisease/prevention.htm', linkText: 'CDC: Prevention' },
]

export default function HeartDisease() {
  const [form, setForm] = useState({
    age: 50, sex: 'Male', cp: 'Asymptomatic', trestbps: 120, chol: 200,
    fbs: 'No', restecg: 'Normal', thalach: 150, exang: 'No',
    oldpeak: 0.0, slope: 'Flat', ca: 0, thal: 'Normal'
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
      const { data } = await api.post('/predict/heart', form)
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
        <div className="w-11 h-11 rounded-xl bg-red-50 border border-red-100 flex items-center justify-center">
          <Heart size={22} className="text-red-500" />
        </div>
        <div>
          <h1 className="text-gray-800 font-bold text-2xl">Heart Disease Prediction</h1>
          <p className="text-gray-400 text-sm">Enter clinical values to assess heart disease risk</p>
        </div>
      </div>

      <div className="glass-card p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <FormInput label="Age" type="number" value={form.age} onChange={set('age')} min={0} max={150} />
          <FormInput label="Sex" value={form.sex} onChange={set('sex')} options={['Female', 'Male']} />
          <FormInput label="Chest Pain Type" value={form.cp} onChange={set('cp')} options={['Typical Angina', 'Atypical Angina', 'Non-anginal Pain', 'Asymptomatic']} />
          <FormInput label="Resting Blood Pressure (mm Hg)" type="number" value={form.trestbps} onChange={set('trestbps')} min={0} max={300} />
          <FormInput label="Serum Cholesterol (mg/dl)" type="number" value={form.chol} onChange={set('chol')} min={0} max={600} />
          <FormInput label="Fasting Blood Sugar > 120 mg/dl" value={form.fbs} onChange={set('fbs')} options={['No', 'Yes']} />
          <FormInput label="Resting ECG Results" value={form.restecg} onChange={set('restecg')} options={['Normal', 'Abnormality', 'Hypertrophy']} />
          <FormInput label="Max Heart Rate Achieved (bpm)" type="number" value={form.thalach} onChange={set('thalach')} min={0} max={300} />
          <FormInput label="Exercise Induced Angina" value={form.exang} onChange={set('exang')} options={['No', 'Yes']} />
          <FormInput label="ST Depression by Exercise" type="number" value={form.oldpeak} onChange={set('oldpeak')} min={0} max={10} step={0.1} />
          <FormInput label="Slope of Peak Exercise ST" value={form.slope} onChange={set('slope')} options={['Upsloping', 'Flat', 'Downsloping']} />
          <FormInput label="Major Vessels by Fluoroscopy" type="number" value={form.ca} onChange={set('ca')} min={0} max={4} />
          <FormInput label="Thalassemia" value={form.thal} onChange={set('thal')} options={['Normal', 'Fixed Defect', 'Reversible Defect']} />
        </div>
        <button className="btn-primary mt-6" onClick={predict} disabled={loading}>
          {loading ? 'Predicting...' : 'Run Heart Test'}
        </button>
      </div>

      {result !== null && (
        <div className="fade-in">
          <ResultCard positive={result === 1} disease="Heart Disease" />
          {result === 1 && (
            <button className="btn-primary mt-4" onClick={() => setShowAppt(a => !a)}>
              {showAppt ? 'Hide' : 'Book'} Appointment
            </button>
          )}
          {showAppt && <AppointmentForm disease="Heart disease" onClose={() => setShowAppt(false)} />}

          <AiRecommendations disease="Heart Disease" positive={result === 1} />

          <div className="divider" />
          <h2 className="section-title mb-4">{result === 1 ? 'Heart Disease Information' : 'Healthy Heart Tips'}</h2>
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
