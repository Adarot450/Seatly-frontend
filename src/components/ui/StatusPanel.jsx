import Icon from './Icon.jsx'

function StatusPanel({ icon, title, children }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-outline-variant bg-surface px-6 py-12 text-center">
      <Icon name={icon} className="text-[32px] text-vermilion" />
      <p className="text-lg leading-[26px] font-semibold">{title}</p>
      {children}
    </div>
  )
}

export default StatusPanel
