export default function ResultCard({ positive, disease }) {
  if (positive === null) return null
  return (
    <div className={`mt-6 ${positive ? 'result-positive' : 'result-negative'}`}>
      <div className="flex items-center gap-3">
        <span className="text-2xl">{positive ? '⚠️' : '✅'}</span>
        <div>
          <div className="font-bold text-lg">
            {positive
              ? `The person is likely to have ${disease}.`
              : `The person is not likely to have ${disease}.`}
          </div>
          <div className="text-sm mt-1 opacity-80">
            {positive
              ? 'Please consult a doctor for further evaluation.'
              : 'Keep maintaining a healthy lifestyle!'}
          </div>
        </div>
      </div>
    </div>
  )
}
