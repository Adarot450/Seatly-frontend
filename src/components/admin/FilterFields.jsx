import { fieldBase, labelText } from '../../lib/formStyles.js'
import Icon from '../ui/Icon.jsx'

export function SelectField({ label, name, defaultValue, className = 'lg:col-span-2', children }) {
  return (
    <label className={`flex flex-col gap-1 ${className}`}>
      <span className={labelText}>{label}</span>
      <span className="relative flex items-center">
        <select name={name} defaultValue={defaultValue} className={`${fieldBase} cursor-pointer appearance-none pr-10 pl-3`}>
          {children}
        </select>
        <Icon name="expand_more" className="pointer-events-none absolute right-3 text-[20px] text-muted" />
      </span>
    </label>
  )
}

export function DateField({ label, name, defaultValue, min, max, onChange, className = 'lg:col-span-2' }) {
  return (
    <label className={`flex flex-col gap-1 ${className}`}>
      <span className={labelText}>{label}</span>
      <input
        type="date"
        name={name}
        defaultValue={defaultValue}
        min={min}
        max={max}
        onChange={onChange}
        className={`${fieldBase} px-3`}
      />
    </label>
  )
}
