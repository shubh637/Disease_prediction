export default function FormInput({ label, type = 'text', value, onChange, min, max, step, options, placeholder }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</label>
      {options ? (
        <select className="form-input" value={value} onChange={e => onChange(e.target.value)}>
          {options.map(o => (
            <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>
          ))}
        </select>
      ) : (
        <input
          type={type}
          className="form-input"
          value={value}
          onChange={e => onChange(type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value)}
          min={min}
          max={max}
          step={step}
          placeholder={placeholder}
        />
      )}
    </div>
  )
}
