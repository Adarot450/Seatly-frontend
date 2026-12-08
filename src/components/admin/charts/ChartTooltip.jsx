// Recharts passes `active`, `payload` and `label` to the tooltip it clones from this element.
function ChartTooltip({ active, payload, label, formatLabel = (value) => value, formatValue }) {
  if (!active || !payload?.length) return null
  const item = payload[0]
  return (
    <div className="rounded-lg border border-outline-variant bg-surface px-3 py-2 text-sm shadow-lg">
      <p className="text-xs text-muted">{formatLabel(label ?? item.name, item.payload)}</p>
      <p className="font-semibold text-espresso tabular-nums">{formatValue(item.value, item.payload)}</p>
    </div>
  )
}

export default ChartTooltip
