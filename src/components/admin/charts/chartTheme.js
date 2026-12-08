// Recharts takes colours as SVG attributes. They point at the site's theme variables,
// so the charts follow the light and dark themes without re-rendering.
export const CHART_COLORS = {
  lead: 'var(--color-vermilion)',
  second: 'var(--color-nile-teal)',
  grid: 'var(--color-outline-variant)',
  axis: 'var(--color-muted)',
  cursor: 'var(--color-surface-container-low)',
  surface: 'var(--color-surface)',
}

export const AXIS_TICK = { fontSize: 12, fill: CHART_COLORS.axis }
