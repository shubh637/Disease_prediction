import { Link } from 'react-router-dom'
import { Activity, Droplets, Heart, TrendingUp, Stethoscope, Shield, Brain, Clock } from 'lucide-react'

const features = [
  {
    icon: Stethoscope,
    title: 'Multi-Disease Predictor',
    desc: 'Predict from 40+ diseases based on your symptoms using our trained ML model.',
    iconColor: 'text-purple-600',
    iconBg: 'bg-purple-50',
    borderHover: 'hover:border-purple-200',
    link: '/disease'
  },
  {
    icon: Droplets,
    title: 'Diabetes Prediction',
    desc: 'Assess your diabetes risk using glucose levels, BMI, age, and other clinical parameters.',
    iconColor: 'text-blue-600',
    iconBg: 'bg-blue-50',
    borderHover: 'hover:border-blue-200',
    link: '/diabetes'
  },
  {
    icon: Heart,
    title: 'Heart Disease Prediction',
    desc: 'Evaluate heart disease risk with 13 clinical variables including ECG and cholesterol.',
    iconColor: 'text-red-500',
    iconBg: 'bg-red-50',
    borderHover: 'hover:border-red-200',
    link: '/heart'
  },
  {
    icon: TrendingUp,
    title: 'Cardiovascular Risk',
    desc: 'Framingham-based 10-year cardiovascular disease risk assessment.',
    iconColor: 'text-orange-500',
    iconBg: 'bg-orange-50',
    borderHover: 'hover:border-orange-200',
    link: '/cardio'
  }
]

const stats = [
  { label: 'Diseases Covered', value: '40+', icon: Stethoscope, color: 'text-purple-600', bg: 'bg-purple-50' },
  { label: 'ML Models', value: '4', icon: Brain, color: 'text-blue-600', bg: 'bg-blue-50' },
  { label: 'Accuracy', value: '90%+', icon: Shield, color: 'text-green-600', bg: 'bg-green-50' },
  { label: 'Instant Results', value: '<1s', icon: Clock, color: 'text-orange-500', bg: 'bg-orange-50' },
]

export default function Home() {
  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto fade-in">
      {/* Hero */}
      <div className="mb-12 text-center">
        <div className="inline-flex items-center gap-2 stat-badge mb-5">
          <Activity size={12} />
          <span>AI-Powered Health Predictions</span>
        </div>
        <h1 className="hero-title mb-4">
          Disease Prediction<br />
          <span>System using ML</span>
        </h1>
        <p className="text-muted max-w-xl mx-auto leading-relaxed text-base">
          Advanced machine learning models to help detect diseases early.
          Get instant predictions for diabetes, heart disease, cardiovascular risk, and more.
        </p>
        <div className="flex gap-3 justify-center mt-7">
          <Link to="/disease" className="btn-primary">Start Predicting</Link>
          <Link
            to="/history"
            className="px-5 py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:text-blue-600 hover:bg-blue-50 hover:border-blue-200 font-semibold text-sm transition-all"
          >
            View History
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="glass-card p-5 text-center">
            <div className={`w-9 h-9 rounded-xl ${bg} flex items-center justify-center mx-auto mb-2`}>
              <Icon size={18} className={color} />
            </div>
            <div className="text-gray-800 font-bold text-xl">{value}</div>
            <div className="text-gray-400 text-xs mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Features */}
      <div className="mb-12">
        <h2 className="section-title mb-1">Prediction Tools</h2>
        <p className="text-muted text-sm mb-6">Select a prediction model to get started</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {features.map(({ icon: Icon, title, desc, iconColor, iconBg, borderHover, link }) => (
            <Link
              key={title}
              to={link}
              className={`info-card p-6 flex gap-4 transition-all ${borderHover}`}
            >
              <div className={`w-12 h-12 rounded-xl ${iconBg} flex items-center justify-center flex-shrink-0`}>
                <Icon size={22} className={iconColor} />
              </div>
              <div>
                <h3 className="text-gray-800 font-semibold mb-1">{title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* About */}
      <div className="divider" />
      <div className="glass-card p-8">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div>
            <div className="stat-badge mb-4 inline-flex">Who Are We?</div>
            <h2 className="section-title mb-3">Precision Health Insights</h2>
            <p className="text-gray-500 leading-relaxed mb-5">
              We deliver highly accurate health information utilizing the latest advancements in
              medical research and machine learning technology. Our system enables early intervention
              and personalized guidance.
            </p>
            <ul className="space-y-2.5">
              {['Early disease detection', 'Personalized treatment guidance', 'Evidence-based prevention strategies', 'Complete health history tracking'].map(item => (
                <li key={item} className="flex items-center gap-2.5 text-gray-600 text-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { title: 'Early Intervention', desc: 'Detect diseases at their earliest stages for better outcomes.' },
              { title: 'Personalized Care', desc: 'Tailored insights based on your specific health data.' },
              { title: 'Latest Research', desc: 'Models trained on validated medical datasets.' },
              { title: 'Privacy First', desc: 'Your health data is stored securely and never shared.' },
            ].map(({ title, desc }) => (
              <div key={title} className="bg-blue-50 border border-blue-100 rounded-xl p-4">
                <div className="text-blue-700 font-semibold text-sm mb-1">{title}</div>
                <div className="text-gray-500 text-xs leading-relaxed">{desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
